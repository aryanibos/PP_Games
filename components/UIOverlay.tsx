
import React from 'react';
import { WeaponType, Weapon } from '../types';
import { WEAPONS } from '../constants';
import { Shield, Zap, Target, Swords, Flame } from 'lucide-react';

interface UIOverlayProps {
  score: number;
  wave: number;
  intel: string;
  energy: number;
  currentWeapon: WeaponType;
  onWeaponChange: (type: WeaponType) => void;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ 
  score, wave, intel, energy, currentWeapon, onWeaponChange 
}) => {
  const isUltReady = energy >= 100;

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
      {/* Top Header */}
      <div className="flex justify-between items-start">
        <div className="bg-black/60 backdrop-blur-md border-l-4 border-blue-500 p-4 rounded-r-lg">
          <h2 className="text-blue-400 font-orbitron text-[10px] tracking-widest uppercase">Mission Phase</h2>
          <div className="flex items-end gap-2">
            <span className="text-4xl font-bold text-white leading-none">{wave}</span>
            <span className="text-sm text-slate-400 mb-1">/ 5</span>
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-orbitron font-black text-white italic tracking-tighter">PEST PURGE</h1>
          <div className="h-1 w-full bg-gradient-to-r from-transparent via-blue-500 to-transparent"></div>
        </div>

        <div className="bg-black/60 backdrop-blur-md border-r-4 border-yellow-500 p-4 rounded-l-lg text-right">
          <h2 className="text-yellow-400 font-orbitron text-[10px] tracking-widest uppercase">Score</h2>
          <div className="text-2xl font-bold text-white">{score.toLocaleString()}</div>
        </div>
      </div>

      {/* Energy Bar Sidebar */}
      <div className="absolute left-6 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2">
          <div className="h-48 w-4 bg-slate-900 border border-slate-700 rounded-full overflow-hidden flex flex-col justify-end">
              <div 
                className={`w-full transition-all duration-300 ${isUltReady ? 'bg-cyan-400 animate-pulse shadow-[0_0_10px_#22d3ee]' : 'bg-cyan-600'}`}
                style={{ height: `${energy}%` }}
              />
          </div>
          <span className={`text-[10px] font-bold rotate-90 mt-8 uppercase tracking-widest ${isUltReady ? 'text-cyan-400 animate-bounce' : 'text-slate-500'}`}>
              Energy
          </span>
      </div>

      {/* Middle Intel */}
      <div className="flex justify-center">
        <div className="max-w-md bg-slate-900/80 border border-slate-700 p-3 rounded text-center animate-pulse">
          <p className="text-cyan-400 text-sm font-mono tracking-tight">{intel}</p>
        </div>
      </div>

      {/* Bottom Footer (Weapon Selection) */}
      <div className="flex justify-center items-end gap-4 pointer-events-auto pb-4">
        {(Object.keys(WEAPONS) as WeaponType[]).map((wType, idx) => {
          const w = WEAPONS[wType];
          const isActive = currentWeapon === wType;
          return (
            <button
              key={wType}
              onClick={() => onWeaponChange(wType)}
              className={`
                group relative flex flex-col items-center p-3 rounded-lg border-2 transition-all duration-200
                ${isActive ? 'bg-blue-600/20 border-blue-500 scale-110' : 'bg-slate-900/40 border-slate-800 hover:border-slate-600'}
              `}
            >
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-slate-800 text-[8px] px-2 rounded-full border border-slate-600">
                Key {idx + 1}
              </div>
              <div className={`mb-1 ${isActive ? 'text-white' : 'text-slate-500'}`}>
                {wType === WeaponType.PISTOL && <Target size={20} />}
                {wType === WeaponType.SHOTGUN && <Shield size={20} />}
                {wType === WeaponType.PLASMA && <Zap size={20} />}
              </div>
              <span className={`text-[9px] font-bold uppercase tracking-widest ${isActive ? 'text-blue-400' : 'text-slate-600'}`}>
                {w.name}
              </span>
            </button>
          );
        })}

        {/* Ultimate Ability Slot */}
        <div className={`
            relative flex flex-col items-center p-3 rounded-lg border-2 transition-all duration-300
            ${isUltReady ? 'bg-cyan-500/20 border-cyan-400 scale-125 shadow-[0_0_20px_rgba(34,211,238,0.4)] animate-pulse' : 'bg-slate-900/20 border-slate-800 opacity-50'}
        `}>
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-slate-800 text-[8px] px-2 rounded-full border border-slate-600">
                Key 4
            </div>
            <Flame size={20} className={isUltReady ? 'text-cyan-400' : 'text-slate-500'} />
            <span className={`text-[9px] font-bold uppercase tracking-widest ${isUltReady ? 'text-cyan-400' : 'text-slate-600'}`}>
                SUPER NOVA
            </span>
        </div>
      </div>
    </div>
  );
};

export default UIOverlay;
