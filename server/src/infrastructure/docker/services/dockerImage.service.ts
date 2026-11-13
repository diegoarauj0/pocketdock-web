import {
  InterfaceBuildImageOptions,
  InterfaceBuildImageProgressEvent,
  InterfaceFollowProgressClient,
} from "../docker.type.js";
import { isNotFoundError } from "../docker.util.js";
import { DockerService } from "./docker.service.js";
import { Injectable, Logger } from "@nestjs/common";
import type Docker from "dockerode";
import tar from "tar-fs";

@Injectable()
export class DockerImageService {
  private readonly logger = new Logger(DockerImageService.name);

  constructor(private readonly dockerService: DockerService) {}

  public async imageExists(name: string): Promise<boolean> {
    const dockerClient = this.dockerService.getClient();

    try {
      const image = dockerClient.getImage(name);

      await image.inspect();

      return true;
    } catch (error) {
      if (isNotFoundError(error)) {
        return false;
      }

      throw error;
    }
  }

  public async inspectImage(name: string): Promise<Docker.ImageInspectInfo> {
    const dockerClient = this.dockerService.getClient();

    const image = dockerClient.getImage(name);

    return image.inspect();
  }

  public async buildImage(options: InterfaceBuildImageOptions): Promise<Docker.ImageInspectInfo> {
    const dockerClient = this.dockerService.getClient();

    const { context, dockerfile = "Dockerfile", tag, labels, buildArgs } = options;

    const contextStream = tar.pack(context) as unknown;

    this.logger.log(`Building image "${tag}" using dockerfile "${dockerfile}"...`);

    const stream = await dockerClient.buildImage(contextStream as string, {
      buildargs: buildArgs,
      version: "2",
      dockerfile,
      t: tag,
      labels,
    });

    await this.awaitCompleteBuildImage(stream);

    this.logger.log(`Image "${tag}" built successfully.`);

    return this.inspectImage(tag);
  }

  private awaitCompleteBuildImage(stream: NodeJS.ReadableStream): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      const dockerClient = this.dockerService.getClient();

      const followProgress = (dockerClient as unknown as InterfaceFollowProgressClient).followProgress.bind(
        dockerClient,
      );

      const handleFinished = (error: Error | null): void => {
        if (error) {
          this.logger.error(`Image build failed: ${error.message}`, error.stack);

          reject(error);
          return;
        }

        resolve();
      };

      const handleProgress = (event: InterfaceBuildImageProgressEvent): void => {
        const errorMessage = event.errorDetail?.message ?? event.error;

        if (errorMessage) {
          this.logger.error(errorMessage.trim());

          reject(new Error(errorMessage.trim()));
          return;
        }

        if (event.stream) {
          for (const line of event.stream.split("\n")) {
            const message = line.trim();

            if (message) {
              this.logger.log(message);
            }
          }

          return;
        }

        if (event.status) {
          const id = event.id ? `${event.id}: ` : "";
          const progress = event.progress ? ` ${event.progress}` : "";

          this.logger.log(`${id}${event.status}${progress}`.trim());
        }
      };

      followProgress(stream, handleFinished, handleProgress);
    });
  }

  public async removeImage(name: string): Promise<void> {
    const dockerClient = this.dockerService.getClient();

    try {
      const image = dockerClient.getImage(name);

      await image.remove();
    } catch (error) {
      if (isNotFoundError(error)) {
        return;
      }

      throw error;
    }
  }
}
