import { OutboxEventEntity, OutboxEventStatus } from "../entities/outboxEvent.entity.js";

export interface InterfaceOutboxEvent {
  onSuccess: (outboxEvent: OutboxEventEntity) => void | Promise<void>;
  onFailed: (
    outboxEvent: OutboxEventEntity,
    status: OutboxEventStatus.FAILED | OutboxEventStatus.CANCELED,
    error: unknown,
  ) => void | Promise<void>;
  execute: (outboxEvent: OutboxEventEntity) => void | Promise<void>;
}
