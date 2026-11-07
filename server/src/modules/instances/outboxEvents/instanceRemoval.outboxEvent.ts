import { DockerContainerService } from "@/infrastructure/docker/services/dockerContainer.service.js";
import { OutboxEventEntity, OutboxEventStatus } from "@/infrastructure/outbox/entities/outboxEvent.entity.js";
import { OutboxEvent } from "@/infrastructure/outbox/decorators/outboxEvent.decorator.js";
import { InterfaceOutboxEvent } from "@/infrastructure/outbox/types/outboxEvent.type.js";
import { InstanceStorageService } from "../services/instanceStorage.service.js";
import { INSTANCE_CONSTANT } from "../instance.constant.js";
import { Injectable, Logger } from "@nestjs/common";

interface InterfacePayload {
  instanceId: string;
  containerName: string;
}

@Injectable()
@OutboxEvent({
  eventName: INSTANCE_CONSTANT.OUTBOX.REMOVAL.EVENT,
  type: INSTANCE_CONSTANT.OUTBOX.REMOVAL.TYPE,
  cronInMs: 10 * 60 * 1000,
  executeOnInit: true,
  length: 10,
})
export class InstanceRemovalOutboxEvent implements InterfaceOutboxEvent {
  private readonly logger = new Logger(InstanceRemovalOutboxEvent.name);

  constructor(
    private readonly dockerContainerService: DockerContainerService,
    private readonly instanceStorageService: InstanceStorageService,
  ) {}

  public execute = async (outboxEvent: OutboxEventEntity): Promise<void> => {
    const { instanceId, containerName } = outboxEvent.payload as unknown as InterfacePayload;

    await this.dockerContainerService.deleteContainer(containerName, true);

    await this.instanceStorageService.removeData(containerName);

    this.logger.log(`Container and data successfully removed for instance ${instanceId}`);
  };

  public onFailed = (
    outboxEvent: OutboxEventEntity,
    status: OutboxEventStatus.FAILED | OutboxEventStatus.CANCELED,
    error: unknown,
  ): void => {
    const { instanceId, containerName } = outboxEvent.payload as unknown as InterfacePayload;

    if (status === OutboxEventStatus.FAILED) {
      this.logger.warn(
        `Instance removal failed for event ${outboxEvent.id}. Instance ${instanceId} remains pending for retry.`,
        error instanceof Error ? error.stack : String(error),
      );

      return;
    }

    this.logger.error(
      `Instance removal permanently failed for event ${outboxEvent.id}. Instance: ${instanceId}. Container or data of ${containerName} may remain.`,
      error instanceof Error ? error.stack : String(error),
    );
  };

  public onSuccess = (outboxEvent: OutboxEventEntity): void => {
    this.logger.log(`Event ${outboxEvent.id} successfully processed.`);
  };
}
