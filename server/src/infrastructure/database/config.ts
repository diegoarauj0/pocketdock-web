//Não utilizar @ para evitar incompatibilidade com o typeorm cli
import { env } from "../../config/env.js";
import { DataSourceOptions } from "typeorm";

export default {
  type: "postgres",
  host: env.POSTGRES_HOST,
  port: env.POSTGRES_PORT,
  username: env.POSTGRES_USER,
  password: env.POSTGRES_PASSWORD,
  database: env.POSTGRES_DB,
  logging: ["error", "warn", "migration"],
  synchronize: false,
  entities: ["dist/**/*.entity.{js,ts}"],
  migrations: ["dist/infrastructure/database/migrations/*.js"],
} as DataSourceOptions;
