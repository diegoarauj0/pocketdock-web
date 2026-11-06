import { AccountsRepository } from "./repositories/accounts.repository.js";
import { AccountsService } from "./services/accounts.service.js";
import { AccountEntity } from "./account.entity.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [TypeOrmModule.forFeature([AccountEntity])],
  providers: [AccountsRepository, AccountsService],
  exports: [AccountsService],
})
export class AccountsModule {}
