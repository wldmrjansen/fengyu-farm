import type { MonetizationDb } from '../monetization/monetization.types';
export declare class JsonStoreService {
    private readonly filePath;
    private cache;
    constructor();
    read(): MonetizationDb;
    write(db: MonetizationDb): void;
}
