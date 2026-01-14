
import React from 'react';
import { RefreshCw, Trophy } from 'lucide-react';

interface GameOverScreenProps {
  type: 'GAME_OVER' | 'VICTORY';
  score: number;
  onRestart: () => void;
}

const GameOverScreen: React.FC<GameOverScreenProps> = ({ type, score, onRestart }) => {
  const isVictory = type === 'VICTORY';
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl animate-in fade-in duration-500">
      <div className="text-center space-y-8 p-12 bg-slate-900/50 border border-slate-800 rounded-2xl shadow-2xl max-w-lg w-full">
        {isVictory ? (
          <div className="space-y-4">
            <div className="inline-block p-6 rounded-full bg-yellow-500/20 text-yellow-500 mb-4 animate-bounce">
              <Trophy size={64} />
            </div>
            <h1 className="text-6xl font-orbitron font-black text-white italic">VICTORY</h1>
            <p className="text-yellow-500 font-bold tracking-widest uppercase">The Hive has been purged.</p>
          </div>
        ) : (
          <div className="space-y-4">
             <h1 className="text-6xl font-orbitron font-black text-red-600 italic">SYSTEM FAILURE</h1>
             <p className="text-slate-400 font-bold tracking-widest uppercase">The mutants have overrun the facility.</p>
          </div>
        )}

        <div className="bg-black/40 p-6 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-500 uppercase font-bold tracking-[0.3em]">Final Purge Score</span>
          <div className="text-5xl font-orbitron font-bold text-white mt-2">{score.toLocaleString()}</div>
        </div>

        <button 
          onClick={onRestart}
          className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-slate-200 hover:bg-white text-black font-orbitron font-bold text-xl rounded transition-all active:scale-95"
        >
          <RefreshCw size={24} />
          {isVictory ? 'REDEPLOY' : 'RETRY MISSION'}
        </button>
      </div>
    </div>
  );
};

export default GameOverScreen;
