import type { CardData, NoServerCardData } from './card-data.types';
export declare class CardDataService {
    buildCardData(_openId?: string, _delegateToken?: string): Promise<CardData | NoServerCardData>;
    buildDyCardResponse(openId?: string, delegateToken?: string): Promise<{
        success: boolean;
        data: string;
    }>;
}
