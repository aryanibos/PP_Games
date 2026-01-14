
import { Weapon, WeaponType, Wall } from './types';

export const CANVAS_WIDTH = 1200;
export const CANVAS_HEIGHT = 800;

export const WEAPONS: Record<WeaponType, Weapon> = {
  [WeaponType.PISTOL]: {
    type: WeaponType.PISTOL,
    name: 'Standard Issue P-10',
    damage: 15,
    fireRate: 300,
    bulletSpeed: 10,
    color: '#38bdf8' // Cyan
  },
  [WeaponType.SHOTGUN]: {
    type: WeaponType.SHOTGUN,
    name: 'Breacher-X Spread',
    damage: 10,
    fireRate: 800,
    bulletSpeed: 8,
    color: '#fbbf24', // Amber
    spread: 0.3
  },
  [WeaponType.PLASMA]: {
    type: WeaponType.PLASMA,
    name: 'Tesla Coil V3',
    damage: 40,
    fireRate: 1200,
    bulletSpeed: 15,
    color: '#a855f7' // Purple
  }
};

// Reduced counts for faster presentation to reach the Boss
export const WAVE_CONFIG = [
  { rats: 3, tanks: 0, intel: "Intel: Minor rodent activity detected in Sector A." },
  { rats: 4, tanks: 1, intel: "Intel: Bio-signals increasing. Heavy mutants inbound." },
  { rats: 5, tanks: 2, intel: "Intel: Massive swarm approaching. Use barriers for cover." },
  { rats: 6, tanks: 3, intel: "Intel: Radioactive spike! Defend the perimeter at all costs." },
  { rats: 0, tanks: 0, boss: true, intel: "CRITICAL: The Alpha Nest Mother has emerged. Hide behind walls when she fires!" }
];

// Define static walls for the industrial arena
export const ARENA_WALLS: Wall[] = [
    // Top Left Corner Defense
    { x: 200, y: 200, width: 150, height: 40 },
    { x: 200, y: 200, width: 40, height: 150 },
    
    // Top Right Corner Defense
    { x: 850, y: 200, width: 150, height: 40 },
    { x: 960, y: 200, width: 40, height: 150 },
    
    // Bottom Left Corner Defense
    { x: 200, y: 560, width: 40, height: 150 },
    { x: 200, y: 670, width: 150, height: 40 },
    
    // Bottom Right Corner Defense
    { x: 960, y: 560, width: 40, height: 150 },
    { x: 850, y: 670, width: 150, height: 40 },

    // Central Pillar Blocks
    { x: 550, y: 350, width: 100, height: 100 },
];
