import { OAuthEmailConflictException, OAuthEmailConflictReason } from "../exceptions/OAuthEmailConflict.exception.js";
import { InvalidOAuthStateException, InvalidOAuthStateReason } from "../exceptions/invalidOAuthState.exception.js";
import { AccountsService } from "@/modules/accounts/services/accounts.service.js";
import { UsersService } from "@/modules/users/services/users.service.js";
import { AccountProvider } from "@/modules/accounts/account.entity.js";
import { CryptoService } from "@/common/services/crypto.service.js";
import { OAuthStrategyRegistry } from "../OAuthStrategy.registry.js";
import { OAuthStrategyID } from "../strategies/base.strategy.js";
import { UserEntity } from "@/modules/users/user.entity.js";
import { Injectable } from "@nestjs/common";

@Injectable()
export class OAuthService {
  private readonly OAuthStrategyIDToAccountTypeMap: Record<OAuthStrategyID, AccountProvider> = {
    [OAuthStrategyID.GOOGLE]: AccountProvider.GOOGLE,
  };

  constructor(
    private readonly cryptoService: CryptoService,
    private readonly OAuthStrategyRegistry: OAuthStrategyRegistry,
    private readonly accountsService: AccountsService,
    private readonly usersService: UsersService,
  ) {}

  public async callback(OAuthStrategyID: OAuthStrategyID, code: string): Promise<UserEntity> {
    const { username, id, email } = await this.OAuthStrategyRegistry.strategies[OAuthStrategyID].callback(code);

    const type = this.OAuthStrategyIDToAccountTypeMap[OAuthStrategyID];

    const existingAccount = await this.accountsService.findByTypeAndAccountID({
      relations: { user: true },
      providerAccountID: id,
      type: type,
    });

    if (existingAccount !== null) {
      return existingAccount.user;
    }

    const existingUser = await this.usersService.findByEmail(email);

    if (existingUser !== null) {
      if (existingUser.emailVerified === false) {
        throw new OAuthEmailConflictException(OAuthEmailConflictReason.EXISTING_ACCOUNT_EMAIL_NOT_VERIFIED);
      }

      await this.accountsService.create(id, type, existingUser.id);

      return existingUser;
    }

    const user = await this.usersService.create(email, username);
    await this.usersService.verifyEmailById(user.id);

    await this.accountsService.create(id, type, user.id);

    return user;
  }

  public createAuthorizeURL(OAuthStrategyID: OAuthStrategyID): { authorizeURL: string; state: string } {
    const state = this.cryptoService.randomHash();

    const authorizeURL = this.OAuthStrategyRegistry.strategies[OAuthStrategyID].createAuthorizeURL(state);

    return { authorizeURL, state };
  }

  public validateState(state: string, stateCookie: string | undefined): void {
    if (!stateCookie) {
      throw new InvalidOAuthStateException(InvalidOAuthStateReason.MISSING_STATE_COOKIE);
    }

    if (this.cryptoService.timingSafeEqual(state, stateCookie) === false) {
      throw new InvalidOAuthStateException(InvalidOAuthStateReason.STATE_MISMATCH);
    }
  }
}
