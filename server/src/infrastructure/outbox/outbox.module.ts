import { OutboxEventRepository } from "./repositories/outboxEvent.repository.js";
import { OutboxEventService } from "./services/outboxEvent.service.js";
import { OutboxEventEntity } from "./outboxEvent.entity.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [TypeOrmModule.forFeature([OutboxEventEntity])],
  providers: [OutboxEventRepository, OutboxEventService],
  exports: [OutboxEventService],
})
export class OutboxModule {}
