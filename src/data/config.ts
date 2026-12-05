export type GameId = 'wild-west';

export interface GameItem {
  id: GameId;
  name: string;
  image: string;
}

export const SITE_LOGO = '/src/assets/images/site_logo_1796508080319.jpg';
export const HERO_BACKGROUND = '/src/assets/images/hero_background_1796508081089.jpg';
export const SITE_NAME = 'الاسكربت الذكي';

export const PROMO_CODE = 'MM33';
export const DEPOSIT_EGP = 300;
export const DEPOSIT_USD = 4;

export const GAMES: GameItem[] = [
  {
    id: 'wild-west',
    name: 'Wild West Gold',
    image: '/src/assets/images/game_wildwest_1796508080071.jpg',
  },
];
