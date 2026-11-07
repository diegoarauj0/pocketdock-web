import { OutboxEventRepository } from "../repositories/outboxEvent.repository.js";
import { OutboxEventEntity, OutboxEventStatus } from "../entities/outboxEvent.entity.js";
import { OutboxEvent } from "../decorators/outboxEvent.decorator.js";
import { InterfaceOutboxEvent } from "../types/outboxEvent.type.js";
import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { DiscoveryService } from "@nestjs/core";

@Injectable()
export class OutboxEventService implements OnModuleInit {
  private readonly logger = new Logger(OutboxEventService.name);

  constructor(
    private readonly outboxEventRepository: OutboxEventRepository,
    private readonly discoveryService: DiscoveryService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  public onModuleInit(): void {
    const providers = this.discoveryService.getProviders({
      metadataKey: OutboxEvent.KEY,
    });

    this.logger.log(`Discovering outbox events... Found ${providers.length} providers.`);

    for (const provider of providers) {
      const instance = provider.instance as InterfaceOutboxEvent;
      const config = this.discoveryService.getMetadataByDecorator(OutboxEvent, provider);

      if (config === undefined) {
        this.logger.warn(`Skipping provider "${provider.name}": missing outbox event configuration.`);
        continue;
      }

      const { eventName, type, cronInMs, length, executeOnInit } = config;

      this.logger.debug(`Registering outbox event "${eventName}" (${provider.name}).`);

      this.eventEmitter.on(eventName, ({ outboxEventId }: { outboxEventId: string }) => {
        this.logger.debug(`Received event "${eventName}" with ID "${outboxEventId}".`);

        void this.claimById(outboxEventId, {
          execute: instance.execute,
          onFailed: instance.onFailed,
          onSuccess: instance.onSuccess,
        });
      });

      if (executeOnInit) {
        const executions = length || 1;

        this.logger.log(`Executing initial claims for "${eventName}". Concurrency: ${executions}.`);

        Array.from({ length: executions }).forEach(() => {
          void this.claimNext(type, {
            execute: instance.execute,
            onFailed: instance.onFailed,
            onSuccess: instance.onSuccess,
          });
        });
      }

      if (cronInMs) {
        const executions = length || 1;

        this.logger.log(`Scheduled outbox event "${eventName}". Interval: ${cronInMs}ms. Concurrency: ${executions}.`);

        setInterval(() => {
          this.logger.debug(`Running scheduled claims for "${eventName}".`);

          Array.from({ length: executions }).forEach(() => {
            void this.claimNext(type, {
              execute: instance.execute,
              onFailed: instance.onFailed,
              onSuccess: instance.onSuccess,
            });
          });
        }, cronInMs);
      }
    }

    this.logger.log(`Outbox event discovery completed. Registered ${providers.length} providers.`);
  }

  public create(props: Partial<OutboxEventEntity>): OutboxEventEntity {
    return this.outboxEventRepository.create(props);
  }

  public save(event: OutboxEventEntity): Promise<OutboxEventEntity> {
    return this.outboxEventRepository.save(event);
  }

  public async claimNext(type: string, callbacks: InterfaceOutboxEvent): Promise<void> {
    const outboxEvent = await this.outboxEventRepository.claimNext(type);

    if (outboxEvent === null) return;

    return this.handleClaim(outboxEvent, callbacks);
  }

  public async claimById(id: string, callbacks: InterfaceOutboxEvent): Promise<void> {
    const outboxEvent = await this.outboxEventRepository.claimById(id);

    if (outboxEvent === null) return;

    return this.handleClaim(outboxEvent, callbacks);
  }

  private async handleClaim(outboxEvent: OutboxEventEntity, callbacks: InterfaceOutboxEvent): Promise<void> {
    const { execute, onFailed, onSuccess } = callbacks;

    try {
      await execute(outboxEvent);
    } catch (error) {
      this.logger.error("Failed to outboxEvent.", { id: outboxEvent.id, type: outboxEvent.type });
      this.logger.error(error);

      const { status } = await this.outboxEventRepository.failed(outboxEvent.id, String(error));

      await onFailed(outboxEvent, status, error);

      if (status === OutboxEventStatus.FAILED) {
        this.claimById(outboxEvent.id, callbacks);
      }
    }

    await this.outboxEventRepository.complete(outboxEvent.id);

    return onSuccess(outboxEvent);
  }
}
