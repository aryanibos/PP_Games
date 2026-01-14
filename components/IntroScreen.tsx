
import React from 'react';
import { Swords, Ghost, Zap } from 'lucide-react';

interface IntroScreenProps {
  onStart: () => void;
}

const IntroScreen: React.FC<IntroScreenProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-950 overflow-hidden relative">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-slate-950 to-black"></div>
      
      {/* Animated Scanline Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%]"></div>

      <div className="relative z-10 text-center space-y-8 animate-in fade-in zoom-in duration-1000">
        <div className="space-y-2">
          <h3 className="text-cyan-500 font-orbitron tracking-[0.5em] text-sm uppercase font-bold animate-pulse">System Online</h3>
          <h1 className="text-7xl md:text-9xl font-orbitron font-black text-white tracking-tighter italic">
            PEST <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-600">PURGE</span>
          </h1>
          <p className="text-slate-400 font-medium tracking-widest uppercase text-xs">Industrial Extermination Protocol v3.1</p>
        </div>

        <div className="flex gap-12 justify-center py-12">
            <div className="flex flex-col items-center gap-2 group">
                <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center group-hover:border-blue-500 transition-colors">
                    <Swords className="text-blue-400" />
                </div>
                <span className="text-[10px] text-slate-500 uppercase font-bold">Combat</span>
            </div>
            <div className="flex flex-col items-center gap-2 group">
                <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center group-hover:border-green-500 transition-colors">
                    <Ghost className="text-green-400" />
                </div>
                <span className="text-[10px] text-slate-500 uppercase font-bold">Mutants</span>
            </div>
            <div className="flex flex-col items-center gap-2 group">
                <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center group-hover:border-yellow-500 transition-colors">
                    <Zap className="text-yellow-400" />
                </div>
                <span className="text-[10px] text-slate-500 uppercase font-bold">Weapons</span>
            </div>
        </div>

        <button 
          onClick={onStart}
          className="px-12 py-4 bg-blue-600 hover:bg-blue-500 text-white font-orbitron font-bold text-xl rounded-sm border-b-4 border-blue-800 active:translate-y-1 active:border-b-0 transition-all uppercase tracking-widest shadow-lg shadow-blue-500/50"
        >
          Initiate Cleanse
        </button>

        <div className="text-slate-600 text-[10px] font-mono mt-8 uppercase tracking-widest">
            WASD to Move | Mouse to Aim | Click to Fire | 1-3 to Switch
        </div>
      </div>
    </div>
  );
};

export default IntroScreen;
