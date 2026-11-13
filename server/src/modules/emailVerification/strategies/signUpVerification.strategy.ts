import { EmailVerificationType } from "../emailVerification.entity.js";
import { UsersService } from "@/modules/users/services/users.service.js";
import { InterfaceBaseVerificationStrategy } from "./base.strategy.js";
import { Injectable } from "@nestjs/common";

@Injectable()
export class SignUpVerificationStrategy implements InterfaceBaseVerificationStrategy {
  public readonly emailVerificationType = EmailVerificationType.SIGN_UP;

  constructor(private readonly usersService: UsersService) {}

  public async execute(_: any, userId: string): Promise<void> {
    await this.usersService.verifyEmailById(userId);
  }
}
