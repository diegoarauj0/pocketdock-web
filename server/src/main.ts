import { DockerProvisionerService } from "./infrastructure/docker/services/dockerProvisioner.service.js";
import { LogLevel } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import { setupSwagger } from "./config/swagger.js";
import cookieParser from "cookie-parser";
import { AppModule, ObserveInstrument } from "./app.module.js";
import { env } from "./config/env.js";
import helmet from "helmet";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: env.LOG_CONTEXTS as LogLevel[],
    instrument: ObserveInstrument,
  });

  app.enableShutdownHooks();

  await app.get(DockerProvisionerService).provision();

  configureApp(app);

  await app.listen(env.PORT);
}

function configureApp(app: NestExpressApplication) {
  if (env.TRUST_PROXY) {
    app.set("trust proxy", true);
  }

  app.use(helmet());

  app.enableCors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  });

  app.use(cookieParser());

  setupSwagger(app);
}

bootstrap().catch((error) => {
  console.error("Failed to start application:", error);
  process.exit(1);
});
