import { UsersService } from "@/modules/users/services/users.service.js";
import { EmailVerificationType } from "../emailVerification.entity.js";
import { InterfaceBaseVerificationStrategy } from "./base.strategy.js";
import { Injectable } from "@nestjs/common";

@Injectable()
export class ForgotPasswordVerificationStrategy implements InterfaceBaseVerificationStrategy<{ hash: string }> {
  public readonly emailVerificationType = EmailVerificationType.FORGOT_PASSWORD;

  constructor(private readonly usersService: UsersService) {}

  public async execute(_: any, userId: string, payload: { hash: string }): Promise<void> {
    await this.usersService.updateHash(userId, payload.hash);
  }
}
