import { Injectable } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { MonetizationDb } from '../monetization/monetization.types';

const EMPTY_DB: MonetizationDb = {
  players: {},
  orders: {},
};

@Injectable()
export class JsonStoreService {
  private readonly filePath: string;
  private cache: MonetizationDb | null = null;

  constructor() {
    const dataDir = process.env.FARM_DATA_DIR || path.resolve(process.cwd(), 'data');
    fs.mkdirSync(dataDir, { recursive: true });
    this.filePath = path.join(dataDir, 'monetization.json');
  }

  read(): MonetizationDb {
    if (this.cache) return this.cache;
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw) as Partial<MonetizationDb>;
        this.cache = {
          players: parsed.players && typeof parsed.players === 'object' ? parsed.players : {},
          orders: parsed.orders && typeof parsed.orders === 'object' ? parsed.orders : {},
        };
        return this.cache;
      }
    } catch {
      // ignore corrupted file and reinitialize
    }
    this.cache = { players: {}, orders: {} };
    this.write(this.cache);
    return this.cache;
  }

  write(db: MonetizationDb): void {
    this.cache = db;
    const tmp = this.filePath + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmp, this.filePath);
  }
}
