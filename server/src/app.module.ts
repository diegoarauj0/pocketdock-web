import { ValidationException } from "./common/exceptions/validation.exception.js";
import { ResponseInterceptor } from "./common/interceptors/response.interceptor.js";
import { GlobalExceptionFilter } from "./common/filters/globalException.filter.js";
import { CustomThrottlerGuard } from "./common/guards/customThrottler.guard.js";
import { THROTTLER_CONSTANT } from "./common/throttler.constant.js";
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from "@nestjs/core";
import { ThrottlerModule } from "@nestjs/throttler";
import { ScheduleModule } from "@nestjs/schedule";
import { DockerModule } from "./infrastructure/docker/docker.module.js";
import { DatabaseModule } from "./infrastructure/database/database.module.js";
import { OutboxModule } from "./infrastructure/outbox/outbox.module.js";
import { LockModule } from "./infrastructure/lock/lock.module.js";
import { InstanceModule } from "./modules/instances/instance.module.js";
import { AdminModule } from "./modules/admin/admin.module.js";
import { UsersModule } from "./modules/users/users.module.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { Module, ValidationPipe } from "@nestjs/common";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { createObserveModule } from "@nestjs/observe";

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_PIPE,
      useFactory: () => {
        return new ValidationPipe({
          exceptionFactory: (errors) => new ValidationException(errors),
          whitelist: true,
          transform: true,
        });
      },
    },
    {
      provide: APP_GUARD,
      useClass: CustomThrottlerGuard,
    },
  ],
  imports: [
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY,
      appSecret: process.env.OBSERVE_APP_SECRET,
      serviceId: "server",
    }),
    ThrottlerModule.forRoot([
      {
        name: "default",
        ttl: THROTTLER_CONSTANT.GLOBAL_TTL_MS,
        limit: THROTTLER_CONSTANT.GLOBAL_LIMIT,
        blockDuration: THROTTLER_CONSTANT.GLOBAL_BLOCK_DURATION_MS,
      },
    ]),
    EventEmitterModule.forRoot(),
    ScheduleModule.forRoot(),
    DatabaseModule,
    LockModule,
    OutboxModule,
    AuthModule,
    UsersModule,
    InstanceModule,
    AdminModule,
    DockerModule,
  ],
})
export class AppModule {}
