import { DiscoveryService } from "@nestjs/core";

export const OutboxEvent = DiscoveryService.createDecorator<{
  executeOnInit?: boolean;
  eventName: string;
  cronInMs?: number;
  length?: number;
  type: string;
}>();
