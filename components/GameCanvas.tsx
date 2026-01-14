
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  Player, Enemy, Projectile, WeaponType, GameStatus, 
  Weapon, Entity, Wall 
} from '../types';
import { 
  CANVAS_WIDTH, CANVAS_HEIGHT, WEAPONS, WAVE_CONFIG, ARENA_WALLS 
} from '../constants';

interface GameCanvasProps {
  status: GameStatus;
  wave: number;
  onWaveComplete: () => void;
  onGameOver: () => void;
  onVictory: () => void;
  onScoreUpdate: (points: number) => void;
  onEnergyUpdate: (energy: number) => void;
  currentWeapon: WeaponType;
  triggerUlt: boolean;
  setTriggerUlt: (val: boolean) => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ 
  status, wave, onWaveComplete, onGameOver, onVictory, onScoreUpdate, onEnergyUpdate, currentWeapon, triggerUlt, setTriggerUlt
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const requestRef = useRef<number>();
  const frameCountRef = useRef(0);
  
  const playerRef = useRef<Player>({
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT / 2 + 100,
    radius: 22,
    hp: 100,
    maxHp: 100,
    energy: 0,
    maxEnergy: 100,
    speed: 5,
    weapon: currentWeapon,
    lastShot: 0
  });
  
  const enemiesRef = useRef<Enemy[]>([]);
  const projectilesRef = useRef<Projectile[]>([]);
  const wallsRef = useRef<Wall[]>(ARENA_WALLS);
  const keysRef = useRef<Record<string, boolean>>({});
  const mousePosRef = useRef({ x: 0, y: 0 });
  const isMouseDownRef = useRef(false);
  const lastMuzzleFlashRef = useRef(0);

  // Sound Synthesis Helpers
  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  };

  const playShootSound = (type: WeaponType) => {
    if (!audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (type === WeaponType.PISTOL) {
      osc.type = 'square';
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } else if (type === WeaponType.SHOTGUN) {
      // Noise based sound for shotgun
      const bufferSize = ctx.sampleRate * 0.1;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1000, ctx.currentTime);
      const sGain = ctx.createGain();
      sGain.gain.setValueAtTime(0.2, ctx.currentTime);
      sGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      source.connect(filter);
      filter.connect(sGain);
      sGain.connect(ctx.destination);
      source.start();
    } else if (type === WeaponType.PLASMA) {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    }
  };

  const playDeathSound = (isBoss: boolean) => {
    if (!audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(isBoss ? 80 : 150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(20, ctx.currentTime + (isBoss ? 0.8 : 0.2));
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + (isBoss ? 0.8 : 0.2));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (isBoss ? 0.8 : 0.2));
  };

  const playWaveSound = () => {
    if (!audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.5);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  };

  // Ultimate Effect State
  const ultCircleRef = useRef<{ x: number, y: number, radius: number, active: boolean }>({ x: 0, y: 0, radius: 0, active: false });

  useEffect(() => {
    playerRef.current.weapon = currentWeapon;
  }, [currentWeapon]);

  useEffect(() => {
    if (triggerUlt) {
        handleUltimate();
        setTriggerUlt(false);
    }
  }, [triggerUlt]);

  useEffect(() => {
    if (status === 'PLAYING') {
      spawnWave(wave);
      playWaveSound(); // Trigger wave sound on wave start
      if (wave === 1) {
          playerRef.current.energy = 0;
          onEnergyUpdate(0);
      }
    }
  }, [status, wave]);

  const handleUltimate = () => {
    const p = playerRef.current;
    if (p.energy < 100) return;

    p.energy = 0;
    onEnergyUpdate(0);
    ultCircleRef.current = { x: p.x, y: p.y, radius: 10, active: true };
    // Play big plasma-like sound
    if (audioCtxRef.current) {
        const ctx = audioCtxRef.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(40, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 1);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.2);
    }
  };

  const spawnWave = (waveNum: number) => {
    const config = WAVE_CONFIG[waveNum - 1];
    const newEnemies: Enemy[] = [];
    
    if (config.boss) {
      newEnemies.push({
        id: 'boss',
        type: 'BOSS',
        x: CANVAS_WIDTH / 2,
        y: 100, 
        radius: 80,
        hp: 1500,
        maxHp: 1500,
        speed: 1.2,
        damage: 25,
        color: '#ff0000',
        lastHitTime: 0
      });
    } else {
      for (let i = 0; i < config.rats; i++) {
        newEnemies.push(createEnemy('MUTANT_RAT'));
      }
      for (let i = 0; i < config.tanks; i++) {
        newEnemies.push(createEnemy('TANK_RAT'));
      }
    }
    enemiesRef.current = newEnemies;
  };

  const createEnemy = (type: 'MUTANT_RAT' | 'TANK_RAT'): Enemy => {
    const side = Math.floor(Math.random() * 4);
    let x, y;
    if (side === 0) { x = Math.random() * CANVAS_WIDTH; y = -100; }
    else if (side === 1) { x = CANVAS_WIDTH + 100; y = Math.random() * CANVAS_HEIGHT; }
    else if (side === 2) { x = Math.random() * CANVAS_WIDTH; y = CANVAS_HEIGHT + 100; }
    else { x = -100; y = Math.random() * CANVAS_HEIGHT; }

    const baseSpeed = type === 'MUTANT_RAT' 
      ? (0.8 + (wave * 0.45)) 
      : (0.7 + (wave * 0.15));
    
    const randomVariation = Math.random() * 0.8;

    return {
      id: Math.random().toString(36).substr(2, 9),
      type,
      x, y,
      radius: type === 'MUTANT_RAT' ? 18 : 28,
      hp: type === 'MUTANT_RAT' ? 35 : 120,
      maxHp: type === 'MUTANT_RAT' ? 35 : 120,
      speed: baseSpeed + randomVariation,
      damage: type === 'MUTANT_RAT' ? 8 : 18,
      color: type === 'MUTANT_RAT' ? '#4ade80' : '#b91c1c',
      lastHitTime: 0
    };
  };

  const checkWallCollision = (x: number, y: number, radius: number): boolean => {
      for (const wall of wallsRef.current) {
          if (x + radius > wall.x && x - radius < wall.x + wall.width &&
              y + radius > wall.y && y - radius < wall.y + wall.height) {
              return true;
          }
      }
      return false;
  };

  const handleShoot = () => {
    const p = playerRef.current;
    const now = Date.now();
    const weapon = WEAPONS[p.weapon];
    if (now - p.lastShot < weapon.fireRate) return;
    
    p.lastShot = now;
    lastMuzzleFlashRef.current = 8;
    playShootSound(p.weapon); // TRIGGER SHOOT SOUND

    const angle = Math.atan2(mousePosRef.current.y - p.y, mousePosRef.current.x - p.x);
    
    const spawnX = p.x + Math.cos(angle) * 30;
    const spawnY = p.y + Math.sin(angle) * 30;

    if (checkWallCollision(spawnX, spawnY, 2)) return;

    if (weapon.type === WeaponType.SHOTGUN) {
      const spread = weapon.spread || 0.25;
      for (let i = -2; i <= 2; i++) {
        const shotAngle = angle + (i * spread * 0.4);
        projectilesRef.current.push({
          x: spawnX, y: spawnY, radius: 4,
          vx: Math.cos(shotAngle) * weapon.bulletSpeed,
          vy: Math.sin(shotAngle) * weapon.bulletSpeed,
          damage: weapon.damage,
          color: weapon.color,
          owner: 'PLAYER'
        });
      }
    } else {
      projectilesRef.current.push({
        x: spawnX, y: spawnY, radius: 6,
        vx: Math.cos(angle) * weapon.bulletSpeed,
        vy: Math.sin(angle) * weapon.bulletSpeed,
        damage: weapon.damage,
        color: weapon.color,
        owner: 'PLAYER'
      });
    }
  };

  const update = () => {
    if (status !== 'PLAYING') return;

    const p = playerRef.current;
    let nextX = p.x;
    let nextY = p.y;
    
    if (keysRef.current['w'] || keysRef.current['arrowup']) nextY -= p.speed;
    if (keysRef.current['s'] || keysRef.current['arrowdown']) nextY += p.speed;
    if (keysRef.current['a'] || keysRef.current['arrowleft']) nextX -= p.speed;
    if (keysRef.current['d'] || keysRef.current['arrowright']) nextX += p.speed;

    if (!checkWallCollision(nextX, p.y, p.radius)) p.x = nextX;
    if (!checkWallCollision(p.x, nextY, p.radius)) p.y = nextY;

    p.x = Math.max(p.radius, Math.min(CANVAS_WIDTH - p.radius, p.x));
    p.y = Math.max(p.radius, Math.min(CANVAS_HEIGHT - p.radius, p.y));

    if (isMouseDownRef.current) {
        initAudio(); // Initialize on user interaction
        handleShoot();
    }
    if (lastMuzzleFlashRef.current > 0) lastMuzzleFlashRef.current--;

    if (ultCircleRef.current.active) {
        ultCircleRef.current.radius += 25;
        enemiesRef.current.forEach(enemy => {
            const dist = Math.hypot(enemy.x - ultCircleRef.current.x, enemy.y - ultCircleRef.current.y);
            if (Math.abs(dist - ultCircleRef.current.radius) < 50) {
                enemy.hp -= 20;
                enemy.lastHitTime = Date.now();
            }
        });
        if (ultCircleRef.current.radius > CANVAS_WIDTH) {
            ultCircleRef.current.active = false;
        }
    }

    projectilesRef.current = projectilesRef.current.filter(proj => {
      proj.x += proj.vx;
      proj.y += proj.vy;
      if (checkWallCollision(proj.x, proj.y, proj.radius)) return false;

      if (proj.owner === 'PLAYER') {
        for (const enemy of enemiesRef.current) {
          const dist = Math.hypot(proj.x - enemy.x, proj.y - enemy.y);
          if (dist < proj.radius + enemy.radius) {
            enemy.hp -= proj.damage;
            enemy.lastHitTime = Date.now();
            return false;
          }
        }
      } else {
        const dist = Math.hypot(proj.x - p.x, proj.y - p.y);
        if (dist < proj.radius + p.radius) {
          p.hp -= proj.damage;
          return false;
        }
      }
      return proj.x > -100 && proj.x < CANVAS_WIDTH + 100 && proj.y > -100 && proj.y < CANVAS_HEIGHT + 100;
    });

    enemiesRef.current.forEach(enemy => {
      const angle = Math.atan2(p.y - enemy.y, p.x - enemy.x);
      const moveX = Math.cos(angle) * enemy.speed;
      const moveY = Math.sin(angle) * enemy.speed;
      
      let nextEX = enemy.x + moveX;
      let nextEY = enemy.y + moveY;

      if (!checkWallCollision(nextEX, enemy.y, enemy.radius)) {
          enemy.x = nextEX;
      } else {
          enemy.y += moveY * 0.5;
      }
      
      if (!checkWallCollision(enemy.x, nextEY, enemy.radius)) {
          enemy.y = nextEY;
      } else {
          enemy.x += moveX * 0.5;
      }

      const dist = Math.hypot(p.x - enemy.x, p.y - enemy.y);
      if (dist < p.radius + enemy.radius) {
        p.hp -= 0.4; 
      }

      if (enemy.type === 'BOSS' && Math.random() < 0.08) {
        const shootAngle = Math.random() * Math.PI * 2;
        projectilesRef.current.push({
          x: enemy.x, y: enemy.y, radius: 10,
          vx: Math.cos(shootAngle) * 6,
          vy: Math.sin(shootAngle) * 6,
          damage: 15,
          color: '#ef4444',
          owner: 'ENEMY'
        });
      }
    });

    const deadEnemies = enemiesRef.current.filter(e => e.hp <= 0);
    const killedCount = deadEnemies.length;
    if (killedCount > 0) {
        deadEnemies.forEach(e => playDeathSound(e.type === 'BOSS')); // TRIGGER DEATH SOUND
        onScoreUpdate(killedCount * 125);
        const energyGain = killedCount * 5;
        p.energy = Math.min(p.maxEnergy, p.energy + energyGain);
        onEnergyUpdate(p.energy);
        enemiesRef.current = enemiesRef.current.filter(e => e.hp > 0);
    }

    if (p.hp <= 0) onGameOver();
    if (enemiesRef.current.length === 0) {
      if (wave === 5) onVictory();
      else onWaveComplete();
    }

    frameCountRef.current++;
  };

  const drawPlayer = (ctx: CanvasRenderingContext2D, p: Player) => {
    ctx.save();
    ctx.translate(p.x, p.y);
    const angle = Math.atan2(mousePosRef.current.y - p.y, mousePosRef.current.x - p.x);
    ctx.rotate(angle);

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 5, p.radius, p.radius/2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.roundRect(-15, -15, 30, 30, 8);
    ctx.fill();
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(2, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#06b6d4';
    ctx.beginPath();
    ctx.arc(6, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    const w = WEAPONS[p.weapon];
    ctx.fillStyle = '#334155';
    if (p.weapon === WeaponType.PISTOL) ctx.fillRect(15, 5, 15, 6);
    else if (p.weapon === WeaponType.SHOTGUN) ctx.fillRect(15, 4, 25, 10);
    else if (p.weapon === WeaponType.PLASMA) {
        ctx.fillStyle = '#581c87';
        ctx.fillRect(15, 2, 28, 14);
        ctx.fillStyle = '#a855f7';
        ctx.fillRect(18, 5, 22, 8);
    }

    if (lastMuzzleFlashRef.current > 0) {
        ctx.fillStyle = 'rgba(255, 255, 200, 0.8)';
        ctx.beginPath();
        const barrelEnd = p.weapon === WeaponType.PISTOL ? 30 : p.weapon === WeaponType.SHOTGUN ? 40 : 43;
        ctx.arc(barrelEnd, 8, 8 + Math.random() * 5, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
  };

  const drawEnemyHealth = (ctx: CanvasRenderingContext2D, enemy: Enemy) => {
    if (enemy.hp >= enemy.maxHp) return;

    const barWidth = enemy.type === 'BOSS' ? 120 : 40;
    const barHeight = enemy.type === 'BOSS' ? 8 : 4;
    const yOffset = enemy.radius + (enemy.type === 'BOSS' ? 25 : 10);

    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(enemy.x - barWidth/2, enemy.y - yOffset, barWidth, barHeight);
    
    const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);
    ctx.fillStyle = enemy.type === 'BOSS' ? '#ef4444' : '#f87171';
    
    if (enemy.type === 'BOSS') {
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ef4444';
    }

    ctx.fillRect(enemy.x - barWidth/2, enemy.y - yOffset, barWidth * hpRatio, barHeight);
    
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(enemy.x - barWidth/2, enemy.y - yOffset, barWidth, barHeight);
    ctx.restore();
  };

  const drawWalls = (ctx: CanvasRenderingContext2D) => {
    wallsRef.current.forEach(wall => {
        ctx.fillStyle = '#334155';
        ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
        ctx.save();
        ctx.beginPath();
        ctx.rect(wall.x, wall.y, wall.width, 8);
        ctx.rect(wall.x, wall.y + wall.height - 8, wall.width, 8);
        ctx.clip();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 4;
        for (let i = -wall.height; i < wall.width + wall.height; i += 12) {
            ctx.beginPath();
            ctx.moveTo(wall.x + i, wall.y);
            ctx.lineTo(wall.x + i + 10, wall.y + wall.height);
            ctx.stroke();
        }
        ctx.restore();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.strokeRect(wall.x, wall.y, wall.width, wall.height);
    });
  };

  const draw = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.strokeStyle = 'rgba(30, 41, 59, 0.5)';
    ctx.lineWidth = 1;
    for (let i = 0; i < CANVAS_WIDTH; i += 80) {
      for (let j = 0; j < CANVAS_HEIGHT; j += 80) {
        ctx.strokeRect(i, j, 80, 80);
      }
    }

    drawWalls(ctx);

    const p = playerRef.current;
    
    if (ultCircleRef.current.active) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(ultCircleRef.current.x, ultCircleRef.current.y, ultCircleRef.current.radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.8)';
        ctx.lineWidth = 30;
        ctx.shadowBlur = 40;
        ctx.shadowColor = '#06b6d4';
        ctx.stroke();
        ctx.restore();
    }

    drawPlayer(ctx, p);

    const barW = 50;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(p.x - barW/2, p.y - 45, barW, 6);
    ctx.fillStyle = p.hp < 30 ? '#ef4444' : '#3b82f6';
    ctx.fillRect(p.x - barW/2, p.y - 45, (p.hp / p.maxHp) * barW, 6);

    enemiesRef.current.forEach(enemy => {
      ctx.save();
      ctx.translate(enemy.x, enemy.y);
      const angle = Math.atan2(p.y - enemy.y, p.x - enemy.x);
      ctx.rotate(angle);
      ctx.fillStyle = enemy.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, enemy.radius, enemy.radius * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(enemy.radius * 0.6, -5, 3, 0, Math.PI * 2);
      ctx.arc(enemy.radius * 0.6, 5, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawEnemyHealth(ctx, enemy);
    });

    projectilesRef.current.forEach(proj => {
      ctx.fillStyle = proj.color;
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [wave]);

  const loop = useCallback(() => {
    update();
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) draw(ctx);
    }
    requestRef.current = requestAnimationFrame(loop);
  }, [draw]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [loop]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        initAudio(); // Ensure audio context is ready on first key press
        keysRef.current[e.key.toLowerCase()] = true;
    }
    const handleKeyUp = (e: KeyboardEvent) => keysRef.current[e.key.toLowerCase()] = false;
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        mousePosRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', () => {
        initAudio(); // Ensure audio context is ready on first click
        isMouseDownRef.current = true;
    });
    window.addEventListener('mouseup', () => isMouseDownRef.current = false);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-black">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="border-4 border-slate-800 shadow-2xl rounded-lg cursor-crosshair bg-[#0a0a0f]"
      />
    </div>
  );
};

export default GameCanvas;
