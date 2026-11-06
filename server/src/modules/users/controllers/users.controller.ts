import { ApiInvalidSessionResponse } from "@/common/decorators/swagger/invalidSession.decorator.js";
import { ApiRateLimitExceededResponse } from "@/common/decorators/swagger/rateLimitExceeded.decorator.js";
import { ApiInvalidTokenResponse } from "@/common/decorators/swagger/invalidToken.decorator.js";
import { ApiBearerAuth, ApiOkResponse, ApiOperation } from "@nestjs/swagger";
import { Controller, Delete, HttpCode, HttpStatus } from "@nestjs/common";
import { SuccessResponseDto } from "@/common/dtos/successResponse.dto.js";
import { Session } from "@/modules/auth/decorators/session.decorator.js";
import { UsersService } from "../services/users.service.js";
import { UserMapper } from "../user.mapper.js";
import { UserEntity } from "../user.entity.js";
import { USER_CONSTANT } from "../user.constant.js";
import { Throttle } from "@nestjs/throttler";
import * as DTOs from "../dtos/user.dto.js";

@Controller("api/users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({
    summary: "Excluir conta",
    description: "Exclui a conta do usuário autenticado e retorna seus dados públicos.",
  })
  @ApiOkResponse({ description: "Conta excluída com sucesso.", type: SuccessResponseDto(DTOs.PublicUserResponseDto) })
  @Delete()
  @Throttle({ default: USER_CONSTANT.THROTTLE.DELETE_ACCOUNT })
  @ApiRateLimitExceededResponse()
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth("access-token")
  @ApiInvalidTokenResponse()
  @ApiInvalidSessionResponse()
  public async delete(@Session() { user }: { user: UserEntity }) {
    const result = await this.usersService.remove(user);

    return UserMapper.toPublic(result);
  }
}
