import { Injectable } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { SocialDb } from '../social/social.types';

/** 社交数据文件持久化（与 monetization.json 同目录，文件为 social.json） */
@Injectable()
export class SocialStoreService {
  private readonly filePath: string;
  private cache: SocialDb | null = null;

  constructor() {
    const dataDir = process.env.FARM_DATA_DIR || path.resolve(process.cwd(), 'data');
    fs.mkdirSync(dataDir, { recursive: true });
    this.filePath = path.join(dataDir, 'social.json');
  }

  read(): SocialDb {
    if (this.cache) return this.cache;
    try {
      if (fs.existsSync(this.filePath)) {
        const parsed = JSON.parse(fs.readFileSync(this.filePath, 'utf8')) as Partial<SocialDb>;
        this.cache = {
          players: parsed.players && typeof parsed.players === 'object' ? parsed.players : {},
          invites: Array.isArray(parsed.invites) ? parsed.invites : [],
          inviteAccounts: parsed.inviteAccounts && typeof parsed.inviteAccounts === 'object' ? parsed.inviteAccounts : {},
          activities: parsed.activities && typeof parsed.activities === 'object' ? parsed.activities : {},
        };
        return this.cache;
      }
    } catch {
      // ignore corrupted file and reinitialize
    }
    this.cache = { players: {}, invites: [], inviteAccounts: {}, activities: {} };
    return this.cache;
  }

  write(db: SocialDb): void {
    this.cache = db;
    const tmp = this.filePath + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmp, this.filePath);
  }
}
