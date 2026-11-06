import { DockerProvisionerService } from "./services/dockerProvisioner.service.js";
import { DockerContainerService } from "./services/dockerContainer.service.js";
import { DockerNetworkService } from "./services/dockerNetwork.service.js";
import { DockerImageService } from "./services/dockerImage.service.js";
import { DockerService } from "./services/docker.service.js";
import { Module } from "@nestjs/common";

@Module({
  providers: [
    DockerService,
    DockerContainerService,
    DockerImageService,
    DockerNetworkService,
    DockerProvisionerService,
  ],
  exports: [DockerContainerService],
})
export class DockerModule {}
