import { UserNotFoundException } from "@/modules/users/exceptions/userNotFoundException.exception.js";
import { SessionService } from "@/modules/sessions/services/session.service.js";
import { InstancesService } from "@/modules/instances/services/instances.service.js";
import { InstanceEntity } from "@/modules/instances/instance.entity.js";
import { UsersService } from "@/modules/users/services/users.service.js";
import { SessionEntity, SessionRevokeType } from "@/modules/sessions/session.entity.js";
import { UserEntity } from "@/modules/users/user.entity.js";
import { Injectable } from "@nestjs/common";

@Injectable()
export class AdminService {
  constructor(
    private readonly usersService: UsersService,
    private readonly instancesService: InstancesService,
    private readonly sessionService: SessionService,
  ) {}

  public findAllUsers(limit: number, offset: number): Promise<[UserEntity[], number]> {
    return this.usersService.findAll(limit, offset);
  }

  public async findUserById(id: string): Promise<UserEntity> {
    const user = await this.usersService.findById(id);

    if (user === null) throw new UserNotFoundException();

    return user;
  }

  public findAllInstances(limit: number, offset: number, userId?: string): Promise<[InstanceEntity[], number]> {
    return this.instancesService.findAll(limit, offset, userId);
  }

  public findAllSessions(limit: number, offset: number, userId?: string): Promise<[SessionEntity[], number]> {
    return this.sessionService.findAll(limit, offset, userId);
  }

  public async deleteUser(id: string): Promise<UserEntity> {
    const user = await this.findUserById(id);

    return this.usersService.remove(user);
  }

  public async deleteInstance(id: string): Promise<InstanceEntity> {
    const instance = await this.instancesService.findById(id);

    await this.instancesService.remove(instance.id, instance.userId);

    return instance;
  }

  public revokeSession(id: string): Promise<void> {
    return this.sessionService.revoke(id, SessionRevokeType.ADMIN);
  }

  public revokeAllUserSessions(userId: string): Promise<void> {
    return this.sessionService.revokeAll(userId, SessionRevokeType.ADMIN);
  }

  public promoteUser(id: string): Promise<UserEntity> {
    return this.usersService.promoteUser(id);
  }

  public demoteUser(id: string): Promise<UserEntity> {
    return this.usersService.demoteUser(id);
  }
}
