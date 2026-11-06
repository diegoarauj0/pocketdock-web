import { env } from "@/config/env.js";
import { InstancePrivateDto } from "./dtos/instance.dto.js";
import { InstanceEntity } from "./instance.entity.js";

export class InstanceMapper {
  public static toPrivate(instance: InstanceEntity): InstancePrivateDto {
    return {
      id: instance.id,
      status: instance.status,
      containerName: instance.containerName,
      defaultPassword: instance.defaultPassword,
      url: `${env.INSTANCE_PROTOCOL}://${instance.id}.${env.INSTANCE_DOMAIN}`,
      createdAt: instance.createdAt,
      updatedAt: instance.updatedAt,
    };
  }
}
