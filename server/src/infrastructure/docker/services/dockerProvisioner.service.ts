import { INSTANCE_CONSTANT } from "@/modules/instances/instance.constant.js";
import { DockerNetworkService } from "./dockerNetwork.service.js";
import { DockerImageService } from "./dockerImage.service.js";
import { Injectable, Logger } from "@nestjs/common";
import { DockerService } from "./docker.service.js";
import path from "node:path";

@Injectable()
export class DockerProvisionerService {
  private readonly logger = new Logger(DockerProvisionerService.name);

  constructor(
    private readonly dockerService: DockerService,
    private readonly dockerImageService: DockerImageService,
    private readonly dockerNetworkService: DockerNetworkService,
  ) {}

  public async provision(): Promise<void> {
    this.logger.log("Starting Docker provisioning...");

    await this.ensureDockerAvailable();
    await this.ensureRequiredImages();
    await this.ensureRequiredNetworks();

    this.logger.log("Docker provisioning completed.");
  }

  private async ensureDockerAvailable(): Promise<void> {
    this.logger.debug("Checking Docker connection...");

    await this.dockerService.ping();

    this.logger.debug("Docker connection is available.");
  }

  private async ensureRequiredImages(): Promise<void> {
    await this.ensurePocketBaseImage();
  }

  private async ensureRequiredNetworks(): Promise<void> {
    await this.ensureInstanceNetwork();
  }

  private async ensureInstanceNetwork(): Promise<void> {
    const network = INSTANCE_CONSTANT.NETWORK;

    this.logger.debug(`Checking network "${network}"...`);

    const created = await this.dockerNetworkService.ensureNetwork(network);

    if (created) {
      this.logger.log(`Network "${network}" successfully created.`);
      return;
    }

    this.logger.debug(`Network "${network}" already exists.`);
  }

  private async ensurePocketBaseImage(): Promise<void> {
    const image = `${INSTANCE_CONSTANT.REPOSITORY}:${INSTANCE_CONSTANT.VERSION}`;

    this.logger.debug(`Checking image "${image}"...`);

    const exists = await this.dockerImageService.imageExists(image);

    if (exists) {
      this.logger.debug(`Image "${image}" already exists.`);
      return;
    }

    this.logger.log(`Image "${image}" does not exist. Building...`);

    await this.dockerImageService.buildImage({
      context: path.join(import.meta.dirname, ".."),
      dockerfile: INSTANCE_CONSTANT.DOCKERFILE,
      tag: image,
      labels: {
        [INSTANCE_CONSTANT.LABEL_MANAGED]: "true",
        [INSTANCE_CONSTANT.LABEL_TYPE]: INSTANCE_CONSTANT.TYPE,
        [INSTANCE_CONSTANT.LABEL_VERSION]: INSTANCE_CONSTANT.VERSION,
      },
      buildArgs: {
        VERSION: INSTANCE_CONSTANT.VERSION,
        PORT: INSTANCE_CONSTANT.PORT.toString(),
      },
    });

    this.logger.log(`Image "${image}" successfully built.`);
  }
}
