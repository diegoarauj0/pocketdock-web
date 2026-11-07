import { Injectable, Logger } from "@nestjs/common";
import { rm } from "node:fs/promises";
import { env } from "@/config/env.js";
import path from "node:path";

@Injectable()
export class InstanceStorageService {
  private readonly logger = new Logger(InstanceStorageService.name);

  public getDataPath(containerName: string): string {
    const dataPath = path.join(process.cwd(), "..", env.INSTANCE_DATA_DIR, containerName);

    return dataPath;
  }

  public async removeData(containerName: string): Promise<void> {
    const dataPath = this.getDataPath(containerName);

    try {
      await rm(dataPath, { recursive: true, force: true });

      this.logger.log(`Instance data directory successfully removed: ${dataPath}`);
    } catch (error) {
      this.logger.error(
        `Failed to remove instance data directory: ${dataPath}`,
        error instanceof Error ? error.stack : String(error),
      );

      throw error;
    }
  }
}
