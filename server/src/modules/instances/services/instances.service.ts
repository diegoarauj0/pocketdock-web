import { InterfaceContainerCpuUsage, InterfaceContainerMemoryUsage } from "@/infrastructure/docker/docker.type.js";
import { ContainerErrorReason, InstanceContainerException } from "../exceptions/instanceContainer.exception.js";
import { OutboxEventEntity, OutboxEventStatus } from "@/infrastructure/outbox/entities/outboxEvent.entity.js";
import { DockerContainerService } from "@/infrastructure/docker/services/dockerContainer.service.js";
import { InstanceLimitExceededException } from "../exceptions/instanceLimitExceeded.exception.js";
import { InstanceNotFoundException } from "../exceptions/instanceNotFoundException.exception.js";
import { OutboxEventService } from "@/infrastructure/outbox/services/outboxEvent.service.js";
import { LockService } from "@/infrastructure/lock/services/lock.service.js";
import { InstanceRepository } from "../repositories/instance.repository.js";
import { InstanceEntity, InstanceStatus } from "../instance.entity.js";
import { CryptoService } from "@/common/services/crypto.service.js";
import { UserEntity } from "@/modules/users/user.entity.js";
import { INSTANCE_CONSTANT } from "../instance.constant.js";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { Injectable, Logger } from "@nestjs/common";
import { env } from "@/config/env.js";
import { DataSource } from "typeorm";

interface InterfaceCalculateUsage {
  percent: number;
  limit: number;
  used: number;
}

interface InterfaceState {
  memory: InterfaceCalculateUsage;
  cpu: InterfaceCalculateUsage;
  status: "running" | "stopped";
}

@Injectable()
export class InstancesService {
  private readonly logger = new Logger(InstancesService.name);

  constructor(
    private readonly dockerContainerService: DockerContainerService,
    private readonly instanceRepository: InstanceRepository,
    private readonly outboxEventService: OutboxEventService,
    private readonly cryptoService: CryptoService,
    private readonly eventEmitter: EventEmitter2,
    private readonly dataSource: DataSource,
    private readonly lockService: LockService,
  ) {}

  public async create(user: UserEntity): Promise<InstanceEntity> {
    const resourceId = `${INSTANCE_CONSTANT.LOCK.USER_CREATION_RESOURCE_PREFIX}:${user.id}`;
    const lock = await this.lockService.acquire(resourceId, INSTANCE_CONSTANT.LOCK.TIMEOUT_MS);

    if (!lock.acquired) {
      throw new InstanceContainerException(ContainerErrorReason.CREATE_IN_PROGRESS);
    }

    try {
      await this.assertInstanceLimit(user.id);

      return await this.enqueueCreation(user);
    } finally {
      try {
        await this.lockService.release(resourceId);
      } catch (error) {
        this.logger.error(`Failed to release instance creation lock for resource "${resourceId}".`, error);
      }
    }
  }

  private async assertInstanceLimit(userId: string): Promise<void> {
    const instanceCount = await this.instanceRepository.countByUserId(userId);

    if (instanceCount >= env.MAX_INSTANCES_PER_USER) {
      throw new InstanceLimitExceededException(env.MAX_INSTANCES_PER_USER);
    }
  }

  private async enqueueCreation(user: UserEntity): Promise<InstanceEntity> {
    const id = this.cryptoService.randomUUID();
    const containerName = `${INSTANCE_CONSTANT.CONTAINER_NAME_PREFIX}-${id}`;
    const defaultPassword = this.cryptoService.randomHash();

    const instance = this.instanceRepository.create({
      id,
      userId: user.id,
      containerName,
      defaultPassword,
    });

    const outboxEvent = this.outboxEventService.create({
      id: this.cryptoService.randomUUID(),
      status: OutboxEventStatus.PENDING,
      type: INSTANCE_CONSTANT.OUTBOX.CREATION.TYPE,
      attempts: 0,
      maxAttempts: INSTANCE_CONSTANT.OUTBOX.CREATION.MAX_ATTEMPTS,
      payload: {
        instanceId: id,
        containerName,
        defaultPassword,
        user: {
          id: user.id,
          email: user.email,
        },
      },
    });

    try {
      const { savedOutboxEvent, savedInstance } = await this.dataSource.transaction(async (manager) => {
        const savedInstance = await manager.save(InstanceEntity, instance);
        const savedOutboxEvent = await manager.save(OutboxEventEntity, outboxEvent);
        return { savedInstance, savedOutboxEvent };
      });

      this.eventEmitter.emit(INSTANCE_CONSTANT.OUTBOX.CREATION.EVENT, { outboxEventId: savedOutboxEvent.id });

      return savedInstance;
    } catch (error) {
      this.logger.error("Failed to enqueue instance creation outbox event.", { userId: user.id, containerName });
      this.logger.error(error);
      throw new InstanceContainerException(ContainerErrorReason.CREATE_FAILED);
    }
  }

  public async findAllByUserId(userId: string): Promise<InstanceEntity[]> {
    return this.instanceRepository.findByUserId(userId);
  }

  public findAll(limit: number, offset: number, userId?: string): Promise<[InstanceEntity[], number]> {
    return this.instanceRepository.findAll(limit, offset, userId);
  }

  public async updateStatus(id: string, status: InstanceStatus): Promise<void> {
    await this.instanceRepository.updateStatus(id, status);
  }

  public async findOwnedById(id: string, userId: string): Promise<InstanceEntity> {
    const instance = await this.instanceRepository.findByIdAndUserId(id, userId);

    if (instance === null) {
      throw new InstanceNotFoundException();
    }

    return instance;
  }

  public async findById(id: string): Promise<InstanceEntity> {
    const instance = await this.instanceRepository.findById(id);

    if (instance === null) {
      throw new InstanceNotFoundException();
    }

    return instance;
  }

  private assertContainerReady(instance: InstanceEntity): void {
    if (instance.status !== InstanceStatus.COMPLETED) {
      throw new InstanceContainerException(ContainerErrorReason.NOT_READY);
    }
  }

  private async withInstanceLock<T>(
    id: string,
    userId: string,
    operation: (instance: InstanceEntity) => Promise<T>,
  ): Promise<T> {
    await this.findOwnedById(id, userId);

    const resourceId = `${INSTANCE_CONSTANT.LOCK.RESOURCE_PREFIX}:${id}`;
    const lock = await this.lockService.acquire(resourceId, INSTANCE_CONSTANT.LOCK.TIMEOUT_MS);

    if (!lock.acquired) {
      throw new InstanceContainerException(ContainerErrorReason.OPERATION_IN_PROGRESS);
    }

    try {
      const instance = await this.findOwnedById(id, userId);

      return await operation(instance);
    } finally {
      try {
        await this.lockService.release(resourceId);
      } catch (error) {
        this.logger.error(`Failed to release instance lock for resource "${resourceId}".`, error);
      }
    }
  }

  public async stop(name: string, userId: string): Promise<InstanceEntity> {
    return this.withInstanceLock(name, userId, async (instance) => {
      this.assertContainerReady(instance);

      const { running, status } = await this.dockerContainerService.getContainerStatus(instance.containerName);

      if (running === false || status === "exited") {
        throw new InstanceContainerException(ContainerErrorReason.ALREADY_STOPPED);
      }

      try {
        await this.dockerContainerService.stopContainer(instance.containerName);

        return instance;
      } catch (error) {
        this.logger.error("Failed to stop instance container.", { id: name });
        this.logger.error(error);

        throw new InstanceContainerException(ContainerErrorReason.STOP_FAILED);
      }
    });
  }

  public async start(name: string, userId: string): Promise<InstanceEntity> {
    return this.withInstanceLock(name, userId, async (instance) => {
      this.assertContainerReady(instance);

      const { running } = await this.dockerContainerService.getContainerStatus(instance.containerName);

      if (running === true) {
        throw new InstanceContainerException(ContainerErrorReason.ALREADY_RUNNING);
      }

      try {
        await this.dockerContainerService.startContainer(instance.containerName);

        return instance;
      } catch (error) {
        this.logger.error("Failed to start instance container.", { id: name });
        this.logger.error(error);

        throw new InstanceContainerException(ContainerErrorReason.START_FAILED);
      }
    });
  }

  public async remove(id: string, userId: string): Promise<InstanceEntity> {
    return this.withInstanceLock(id, userId, async (instance) => {
      if (instance.status === InstanceStatus.PENDING) {
        throw new InstanceContainerException(ContainerErrorReason.NOT_READY);
      }

      try {
        const { outboxEvent } = await this.dataSource.transaction(async (manager) => {
          await manager.delete(InstanceEntity, { id: instance.id });
          const outboxEvent = await manager.save(OutboxEventEntity, this.createRemovalEvent(instance));

          return { outboxEvent };
        });

        this.eventEmitter.emit(INSTANCE_CONSTANT.OUTBOX.REMOVAL.EVENT, { outboxEventId: outboxEvent.id });

        return instance;
      } catch (error) {
        this.logger.error("Failed to enqueue instance removal outbox event.", { id });
        this.logger.error(error);

        throw error;
      }
    });
  }

  private calculateMemoryUsage(usage: InterfaceContainerMemoryUsage): InterfaceCalculateUsage {
    const { usedBytes, limitBytes } = usage;

    return {
      percent: limitBytes > 0 ? (usedBytes / limitBytes) * 100 : 0,
      limit: limitBytes / 1024 / 1024,
      used: usedBytes / 1024 / 1024,
    };
  }

  private calculateCpuUsage(usage: InterfaceContainerCpuUsage): InterfaceCalculateUsage {
    const { totalUsage, previousTotalUsage, systemUsage, previousSystemUsage, onlineCpus } = usage;

    const systemDelta = Math.max(systemUsage - previousSystemUsage, 0);
    const cpuDelta = Math.max(totalUsage - previousTotalUsage, 0);
    const cpuLimit = env.MAX_NANO_CPUS / 1_000_000_000;

    const usedCpus = systemDelta > 0 ? (cpuDelta / systemDelta) * onlineCpus : 0;
    const usagePercent = cpuLimit > 0 ? (usedCpus / cpuLimit) * 100 : 0;

    return {
      percent: usagePercent,
      limit: cpuLimit,
      used: usedCpus,
    };
  }

  public async stats(id: string, userId: string): Promise<InterfaceState> {
    const instance = await this.findOwnedById(id, userId);
    const status = await this.dockerContainerService.getContainerStatus(instance.containerName);

    if (status.running === false || status.paused === true) {
      return {
        cpu: { percent: 0, limit: 0, used: 0 },
        memory: { percent: 0, limit: 0, used: 0 },
        status: "stopped",
      };
    }

    const [memoryUsage, cpuUsage] = await Promise.all([
      this.dockerContainerService.getContainerMemoryUsage(instance.containerName),
      this.dockerContainerService.getContainerCpuUsage(instance.containerName),
    ]);

    const cpu = this.calculateCpuUsage(cpuUsage);
    const memory = this.calculateMemoryUsage(memoryUsage);

    return { cpu, memory, status: "running" };
  }

  public async removeAllContainersByUserId(userId: string): Promise<void> {
    const instances = await this.instanceRepository.findByUserId(userId);

    if (instances.length === 0) return;

    try {
      await this.dataSource.transaction(async (manager) => {
        await manager.delete(InstanceEntity, { userId: userId });
        await manager.save(
          OutboxEventEntity,
          instances.map((instance) => this.createRemovalEvent(instance)),
        );
      });
    } catch (error) {
      this.logger.error("Failed to enqueue instance removal outbox events.", { userId });
      this.logger.error(error);

      throw error;
    }
  }

  private createRemovalEvent(instance: InstanceEntity): OutboxEventEntity {
    return this.outboxEventService.create({
      id: this.cryptoService.randomUUID(),
      status: OutboxEventStatus.PENDING,
      type: INSTANCE_CONSTANT.OUTBOX.REMOVAL.TYPE,
      attempts: 0,
      maxAttempts: INSTANCE_CONSTANT.OUTBOX.REMOVAL.MAX_ATTEMPTS,
      payload: {
        instanceId: instance.id,
        containerName: instance.containerName,
      },
    });
  }
}
