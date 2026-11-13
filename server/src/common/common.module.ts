import { CryptoService } from "./services/crypto.service.js";
import { PasswordService } from "./services/password.service.js";
import { Module } from "@nestjs/common";

@Module({
  providers: [CryptoService, PasswordService],
  exports: [CryptoService, PasswordService],
})
export class CommonModule {}
