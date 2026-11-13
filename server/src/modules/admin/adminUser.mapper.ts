import { AdminUserResponseDto } from "./dtos/adminUser.dto.js";
import { maskEmail } from "./helpers/maskEmail.helper.js";
import { UserEntity } from "@/modules/users/user.entity.js";

export class AdminUserMapper {
  public static toResponse(user: UserEntity): AdminUserResponseDto {
    return {
      id: user.id,
      username: user.username,
      email: maskEmail(user.email),
      emailVerified: user.emailVerified,
      isAdmin: user.isAdmin,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
