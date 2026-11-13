import { DockerContainerService } from "@/infrastructure/docker/services/dockerContainer.service.js";
import { OutboxEventEntity, OutboxEventStatus } from "@/infrastructure/outbox/entities/outboxEvent.entity.js";
import { OutboxEvent } from "@/infrastructure/outbox/decorators/outboxEvent.decorator.js";
import { InterfaceOutboxEvent } from "@/infrastructure/outbox/types/outboxEvent.type.js";
import { InstanceStorageService } from "../services/instanceStorage.service.js";
import { InstancesService } from "../services/instances.service.js";
import { INSTANCE_CONSTANT } from "../instance.constant.js";
import { InstanceStatus } from "../instance.entity.js";
import { Injectable, Logger } from "@nestjs/common";
import { setTimeout } from "node:timers/promises";
import { env } from "@/config/env.js";
import fs from "node:fs/promises";

interface InterfacePayload {
  instanceId: string;
  containerName: string;
  defaultPassword: string;
  user: { id: string; email: string };
}

@Injectable()
@OutboxEvent({
  eventName: INSTANCE_CONSTANT.OUTBOX.CREATION.EVENT,
  type: INSTANCE_CONSTANT.OUTBOX.CREATION.TYPE,
  cronInMs: 10 * 60 * 1000,
  executeOnInit: true,
  length: 10,
})
export class InstanceCreationOutboxEvent implements InterfaceOutboxEvent {
  private readonly logger = new Logger(InstanceCreationOutboxEvent.name);

  constructor(
    private readonly dockerContainerService: DockerContainerService,
    private readonly instancesService: InstancesService,
    private readonly instanceStorageService: InstanceStorageService,
  ) {}

  public execute = async (outboxEvent: OutboxEventEntity): Promise<void> => {
    const payload = outboxEvent.payload as unknown as InterfacePayload;

    const { instanceId, containerName, defaultPassword, user } = payload;

    const image = `${INSTANCE_CONSTANT.REPOSITORY}:${INSTANCE_CONSTANT.VERSION}`;

    const labels = {
      [INSTANCE_CONSTANT.LABEL_VERSION]: INSTANCE_CONSTANT.VERSION,
      [INSTANCE_CONSTANT.LABEL_TYPE]: INSTANCE_CONSTANT.TYPE,
      [INSTANCE_CONSTANT.LABEL_INSTANCE_ID]: instanceId,
      [INSTANCE_CONSTANT.LABEL_MANAGED]: "true",

      "traefik.enable": "true",
      [`traefik.http.routers.${containerName}.rule`]: `Host(\`${instanceId}.${env.INSTANCE_DOMAIN}\`)`,
      [`traefik.http.routers.${containerName}.entrypoints`]: "web",
      [`traefik.http.services.${containerName}.loadbalancer.server.port`]: `${INSTANCE_CONSTANT.PORT}`,
    };

    const hostConfig = {
      Memory: env.MAX_MEMORY_IN_MB * 1024 * 1024,
      NanoCpus: env.MAX_NANO_CPUS,
      CapDrop: ["ALL"],
      SecurityOpt: ["no-new-privileges:true"],
      PidsLimit: 256,
      Binds: [`${this.instanceStorageService.getDataPath(containerName)}:/pb/pb_data`],
    };

    const networkingConfig = {
      EndpointsConfig: {
        [INSTANCE_CONSTANT.NETWORK]: {
          Aliases: [containerName],
        },
      },
    };

    const exists = await this.dockerContainerService.containerExists(containerName);

    if (exists === false) {
      await fs.mkdir(this.instanceStorageService.getDataPath(containerName), { recursive: true });

      await this.dockerContainerService.createContainer({
        name: containerName,
        image: image,
        hostConfig,
        networkingConfig,
        labels,
      });
    }

    await this.dockerContainerService.startContainer(containerName);

    await this.createSuperuser(containerName, user.email, defaultPassword);

    await this.instancesService.updateStatus(instanceId, InstanceStatus.COMPLETED);

    this.logger.log(`Container successfully provisioned for instance ${instanceId}`);
  };

  public onFailed = async (
    outboxEvent: OutboxEventEntity,
    status: OutboxEventStatus.FAILED | OutboxEventStatus.CANCELED,
    error: unknown,
  ): Promise<void> => {
    const payload = outboxEvent.payload as unknown as InterfacePayload;

    const { instanceId, containerName } = payload;

    if (status === OutboxEventStatus.FAILED) {
      this.logger.warn(
        `Instance creation failed for event ${outboxEvent.id}. Instance ${instanceId} remains pending for retry.`,
        error instanceof Error ? error.stack : String(error),
      );

      return;
    }

    this.logger.error(
      `Instance creation permanently failed for event ${outboxEvent.id}. Instance: ${instanceId}.`,
      error instanceof Error ? error.stack : String(error),
    );

    await this.instancesService.updateStatus(instanceId, InstanceStatus.FAILED);

    await this.dockerContainerService.deleteContainer(containerName, true);
  };

  public onSuccess = (outboxEvent: OutboxEventEntity) => {
    this.logger.log(`Event ${outboxEvent.id} successfully processed.`);
  };

  private async createSuperuser(containerName: string, email: string, password: string): Promise<void> {
    const cmd = ["/pb/pocketbase", "superuser", "upsert", email, password];

    let lastError: Error | undefined = undefined;

    for (let attempt = 1; attempt <= INSTANCE_CONSTANT.SUPERUSER_CREATE_ATTEMPTS; attempt++) {
      await setTimeout(INSTANCE_CONSTANT.SUPERUSER_CREATE_RETRY_DELAY_MS);

      try {
        const { running } = await this.dockerContainerService.getContainerStatus(containerName);

        if (!running) {
          lastError = new Error("Container is not running.");

          this.logger.debug(
            `Container is not running. Attempt ${attempt}/${INSTANCE_CONSTANT.SUPERUSER_CREATE_ATTEMPTS}.`,
          );

          continue;
        }

        const { exitCode, stdout, stderr } = await this.dockerContainerService.execContainer(containerName, cmd);

        if (exitCode === 0) {
          this.logger.log(`Superuser successfully created for container ${containerName}.`);

          return;
        }

        lastError = new Error(`Command exited with code ${exitCode}. stdout: ${stdout}; stderr: ${stderr}`);

        this.logger.debug(
          `Superuser creation failed. Attempt ${attempt}/${INSTANCE_CONSTANT.SUPERUSER_CREATE_ATTEMPTS}. ${lastError.message}`,
        );
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        this.logger.debug(
          `Superuser creation attempt ${attempt}/${INSTANCE_CONSTANT.SUPERUSER_CREATE_ATTEMPTS} failed.`,
          error instanceof Error ? error.stack : String(error),
        );
      }
    }

    throw new Error("Failed to create instance superuser.", {
      cause: lastError,
    });
  }
}
