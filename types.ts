
export type GameStatus = 'INTRO' | 'PLAYING' | 'WAVE_COMPLETE' | 'GAME_OVER' | 'VICTORY';

export enum WeaponType {
  PISTOL = 'PISTOL',
  SHOTGUN = 'SHOTGUN',
  PLASMA = 'PLASMA'
}

export interface Weapon {
  type: WeaponType;
  name: string;
  damage: number;
  fireRate: number; // ms
  bulletSpeed: number;
  color: string;
  spread?: number;
}

export interface Entity {
  x: number;
  y: number;
  radius: number;
}

export interface Wall {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Player extends Entity {
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  speed: number;
  weapon: WeaponType;
  lastShot: number;
}

export interface Enemy extends Entity {
  id: string;
  type: 'MUTANT_RAT' | 'TANK_RAT' | 'BOSS';
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  color: string;
  lastHitTime?: number;
}

export interface Projectile extends Entity {
  vx: number;
  vy: number;
  damage: number;
  color: string;
  owner: 'PLAYER' | 'ENEMY';
}

export interface GameState {
  status: GameStatus;
  wave: number;
  score: number;
  intel: string;
}
