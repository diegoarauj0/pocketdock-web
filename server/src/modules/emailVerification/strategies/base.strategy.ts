import { EmailVerificationType } from "../emailVerification.entity.js";

export interface InterfaceBaseVerificationStrategy<Payload = any> {
  emailVerificationType: EmailVerificationType;

  execute(email: string, userId: string, payload?: Payload): Promise<void>;
}
