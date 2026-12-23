import { CardDataService } from './card-data.service';
export declare class CardDataController {
    private readonly cardDataService;
    constructor(cardDataService: CardDataService);
    getDyCardData(openId?: string, delegateToken?: string): Promise<{
        success: boolean;
        data: string;
    }>;
}
