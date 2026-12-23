"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.INVITE_CROPS = exports.INVITE_MILESTONES = exports.INVITEE_GIFT = exports.INVITE_PER_REWARD = exports.INVITE_PER_REWARD_CAP = exports.INVITE_QUALIFY_HARVESTS = void 0;
exports.INVITE_QUALIFY_HARVESTS = 2;
exports.INVITE_PER_REWARD_CAP = 20;
exports.INVITE_PER_REWARD = { coins: 30, dew: 2 };
exports.INVITEE_GIFT = { coins: 50, dew: 3 };
exports.INVITE_MILESTONES = [
    { need: 1, reward: { coins: 50, dew: 3 } },
    { need: 3, reward: { coins: 100, seedRarities: ['rare', 'epic', 'legend'] } },
    { need: 5, reward: { coins: 150, shield: 1, dew: 5 } },
    { need: 10, reward: { coins: 300, seedRarities: ['legend'] } },
];
exports.INVITE_CROPS = [
    'wheat', 'rice', 'carrot', 'potato', 'onion',
    'cabbage', 'pea', 'tomato', 'chili', 'eggplant',
    'strawberry', 'corn', 'sunflower', 'pumpkin', 'blueberry',
    'mushroom', 'grape', 'apple', 'watermelon', 'pineapple',
];
//# sourceMappingURL=invite-rules.js.map