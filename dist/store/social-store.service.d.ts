import type { SocialDb } from '../social/social.types';
export declare class SocialStoreService {
    private readonly filePath;
    private cache;
    constructor();
    read(): SocialDb;
    write(db: SocialDb): void;
}
