
import React, { useState, useEffect, useCallback } from 'react';
import IntroScreen from './components/IntroScreen';
import GameCanvas from './components/GameCanvas';
import UIOverlay from './components/UIOverlay';
import GameOverScreen from './components/GameOverScreen';
import { GameStatus, WeaponType } from './types';
import { getMissionIntel } from './services/geminiService';

const App: React.FC = () => {
  const [status, setStatus] = useState<GameStatus>('INTRO');
  const [wave, setWave] = useState(1);
  const [score, setScore] = useState(0);
  const [energy, setEnergy] = useState(0);
  const [intel, setIntel] = useState("Awaiting command intel...");
  const [weapon, setWeapon] = useState<WeaponType>(WeaponType.PISTOL);
  const [triggerUlt, setTriggerUlt] = useState(false);

  const fetchIntel = useCallback(async (currentWave: number) => {
    const isBoss = currentWave === 5;
    const text = await getMissionIntel(currentWave, isBoss);
    setIntel(text);
  }, []);

  const startGame = () => {
    setStatus('PLAYING');
    setWave(1);
    setScore(0);
    setEnergy(0);
    fetchIntel(1);
  };

  const handleWaveComplete = () => {
    if (wave < 5) {
      const nextWave = wave + 1;
      setWave(nextWave);
      fetchIntel(nextWave);
    }
  };

  const handleGameOver = () => setStatus('GAME_OVER');
  const handleVictory = () => setStatus('VICTORY');
  const handleScoreUpdate = (points: number) => setScore(prev => prev + points);
  const handleEnergyUpdate = (val: number) => setEnergy(val);

  // Keyboard controls
  useEffect(() => {
    const handleKeys = (e: KeyboardEvent) => {
      const key = e.key;
      if (key === '1') setWeapon(WeaponType.PISTOL);
      if (key === '2') setWeapon(WeaponType.SHOTGUN);
      if (key === '3') setWeapon(WeaponType.PLASMA);
      if (key === '4') {
          if (energy >= 100) setTriggerUlt(true);
      }
    };
    window.addEventListener('keydown', handleKeys);
    return () => window.removeEventListener('keydown', handleKeys);
  }, [energy]);

  return (
    <main className="w-full h-screen bg-black select-none overflow-hidden font-rajdhani">
      {status === 'INTRO' && <IntroScreen onStart={startGame} />}
      
      {(status === 'PLAYING' || status === 'WAVE_COMPLETE') && (
        <>
          <GameCanvas 
            status={status}
            wave={wave}
            onWaveComplete={handleWaveComplete}
            onGameOver={handleGameOver}
            onVictory={handleVictory}
            onScoreUpdate={handleScoreUpdate}
            onEnergyUpdate={handleEnergyUpdate}
            currentWeapon={weapon}
            triggerUlt={triggerUlt}
            setTriggerUlt={setTriggerUlt}
          />
          <UIOverlay 
            score={score}
            wave={wave}
            energy={energy}
            intel={intel}
            currentWeapon={weapon}
            onWeaponChange={setWeapon}
          />
        </>
      )}

      {(status === 'GAME_OVER' || status === 'VICTORY') && (
        <GameOverScreen 
          type={status}
          score={score}
          onRestart={startGame}
        />
      )}
    </main>
  );
};

export default App;
