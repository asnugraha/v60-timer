import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Plus, Minus, Coffee, Droplets, Info, Volume2, VolumeX } from 'lucide-react';

// --- Web Audio API Setup for precise, asset-free beeps ---
let audioCtx = null;

const initAudio = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
};

const playBeep = (frequency, duration, type = 'sine', volume = 0.5) => {
  if (!audioCtx) return;
  
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);
  
  gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  
  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  
  oscillator.start();
  oscillator.stop(audioCtx.currentTime + duration);
};

const RECIPES = [
  {
    id: 'kasuya',
    name: 'Tetsu Kasuya 4:6',
    ratio: 15,
    desc: '5 equal pours of 20% total water, every 45 seconds.',
    getPhases: (coffee, total) => {
      const p = Math.round(total / 5);
      return [
        { time: 0, target: p, title: "Pour 1: Bloom", desc: "Pour in circles to wet all grounds. This sets the acidity." },
        { time: 45, target: p * 2, title: "Pour 2", desc: "Pour in circles. This balances sweetness." },
        { time: 90, target: p * 3, title: "Pour 3", desc: "First strength pour. Pour straight in the center." },
        { time: 135, target: p * 4, title: "Pour 4", desc: "Second strength pour. Pour straight in the center." },
        { time: 180, target: p * 5, title: "Pour 5", desc: "Final strength pour. Pour straight in the center." },
        { time: 225, target: total, title: "Brew Complete", desc: "Enjoy your perfectly brewed coffee!" }
      ];
    }
  },
  {
    id: 'hoffmann',
    name: 'James Hoffmann Ultimate',
    ratio: 16.6,
    desc: '60% total weight by 1:15, 100% by 1:30. Give it a stir and a swirl.',
    getPhases: (coffee, total) => {
      const bloom = Math.round(coffee * 2);
      const p60 = Math.round(total * 0.6);
      return [
        { time: 0, target: bloom, title: "Bloom", desc: "Pour quickly, swirl to wet all grounds evenly." },
        { time: 45, target: p60, title: "First Pour (to 60%)", desc: "Pour aggressively in circles." },
        { time: 75, target: total, title: "Second Pour (to 100%)", desc: "Pour gently in circles to fill." },
        { time: 90, target: total, title: "Stir & Swirl", desc: "Stir 1x each direction. Wait a bit, then swirl." },
        { time: 180, target: total, title: "Brew Complete", desc: "Enjoy your perfectly brewed coffee!" }
      ];
    }
  },
  {
    id: 'rao',
    name: 'Scott Rao',
    ratio: 16.6,
    desc: 'One continuous pour after a heavily excavated bloom. Features the "Rao Spin".',
    getPhases: (coffee, total) => {
      const bloom = Math.round(coffee * 3);
      return [
        { time: 0, target: bloom, title: "Bloom & Excavate", desc: "Pour and dig/stir aggressively to wet everything." },
        { time: 45, target: total, title: "Main Pour", desc: "Pour in concentric circles, finishing around 1:15." },
        { time: 105, target: total, title: "The Rao Spin", desc: "Once water drops a bit, give the brewer a gentle swirl." },
        { time: 180, target: total, title: "Brew Complete", desc: "Enjoy your perfectly brewed coffee!" }
      ];
    }
  }
];

export default function App() {
  const [view, setView] = useState('setup');
  const [recipeId, setRecipeId] = useState('kasuya');
  const [coffeeWeight, setCoffeeWeight] = useState(20);
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  const [elapsedMs, setElapsedMs] = useState(0);
  const [countdown, setCountdown] = useState(3);
  
  const startTimeRef = useRef(null);
  const animationFrameRef = useRef(null);
  const lastBeepedSecRef = useRef(-1);

  const activeRecipe = RECIPES.find(r => r.id === recipeId) || RECIPES[0];
  const ratio = activeRecipe.ratio;
  const totalWater = Math.round(coffeeWeight * ratio);

  const phases = activeRecipe.getPhases(coffeeWeight, totalWater);
  const totalBrewTime = phases[phases.length - 1].time; 

  const handleStartCountdown = () => {
    initAudio();
    setView('countdown');
    setCountdown(3);
    if (soundEnabled) playBeep(880, 0.1);
  };

  const stopBrewing = () => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    setView('setup');
    setElapsedMs(0);
    lastBeepedSecRef.current = -1;
  };

  useEffect(() => {
    if (view === 'countdown') {
      if (countdown > 0) {
        const timer = setTimeout(() => {
          setCountdown(c => c - 1);
          if (soundEnabled && countdown > 1) playBeep(880, 0.1);
        }, 1000);
        return () => clearTimeout(timer);
      } else {
        if (soundEnabled) playBeep(1046.50, 0.5, 'sine', 0.8);
        setView('brewing');
        startTimeRef.current = Date.now();
      }
    }
  }, [view, countdown, soundEnabled]);

  useEffect(() => {
    if (view === 'brewing') {
      const updateTimer = () => {
        const now = Date.now();
        const elapsed = now - startTimeRef.current;
        setElapsedMs(elapsed);
        
        const currentSec = Math.floor(elapsed / 1000);

        if (soundEnabled && currentSec !== lastBeepedSecRef.current) {
          lastBeepedSecRef.current = currentSec;
          
          const nextPhase = phases.find(p => p.time > currentSec);
          if (nextPhase && currentSec < totalBrewTime) {
            const timeToNext = nextPhase.time - currentSec;
            if (timeToNext === 3) playBeep(880, 0.1);
            if (timeToNext === 2) playBeep(880, 0.1);
            if (timeToNext === 1) playBeep(880, 0.1);
          }
          
          if (currentSec > 0 && phases.some(p => p.time === currentSec && p.time < totalBrewTime)) {
            playBeep(1046.50, 0.4, 'sine', 0.8);
          }
        }

        if (currentSec >= totalBrewTime) {
           setView('done');
           setElapsedMs(totalBrewTime * 1000);
           if (soundEnabled) playBeep(440, 1.0, 'sine', 0.5);
           return;
        }

        animationFrameRef.current = requestAnimationFrame(updateTimer);
      };

      animationFrameRef.current = requestAnimationFrame(updateTimer);
      return () => cancelAnimationFrame(animationFrameRef.current);
    }
  }, [view, soundEnabled, phases, totalBrewTime]);

  const formatTime = (totalMs) => {
    const totalSeconds = Math.floor(totalMs / 1000);
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const currentSec = Math.floor(elapsedMs / 1000);
  
  let currentPhaseIndex;
  if (view === 'done' || currentSec >= totalBrewTime) {
    currentPhaseIndex = phases.length - 1;
  } else {
    currentPhaseIndex = phases.findIndex(p => p.time > currentSec) - 1;
    if (currentPhaseIndex < 0) currentPhaseIndex = 0;
  }
  
  const currentPhase = phases[currentPhaseIndex] || phases[0];
  const nextPhase = phases[currentPhaseIndex + 1];

  let phaseProgress = 0;
  if (nextPhase) {
    const phaseElapsed = currentSec - currentPhase.time;
    const currentPhaseDuration = nextPhase.time - currentPhase.time;
    phaseProgress = (phaseElapsed / currentPhaseDuration) * 100;
  } else {
    phaseProgress = 100;
  }

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans flex flex-col items-center p-4">
      <header className="w-full max-w-md flex justify-between items-center py-6 border-b border-stone-800">
        <h1 className="text-xl font-bold tracking-wider text-amber-500 flex items-center gap-2">
          <Coffee size={24} />
          POUR MASTER
        </h1>
        <button 
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="text-stone-400 hover:text-stone-200 transition-colors"
        >
          {soundEnabled ? <Volume2 size={24} /> : <VolumeX size={24} />}
        </button>
      </header>

      <main className="flex-grow w-full max-w-md flex flex-col justify-center relative">
        {view === 'setup' && (
          <div className="space-y-8 animate-in fade-in zoom-in duration-300">
            <div className="bg-stone-900 rounded-3xl p-6 border border-stone-800 shadow-xl">
              <div className="mb-2 text-stone-400 text-sm font-medium uppercase tracking-widest">Recipe</div>
              <select 
                value={recipeId}
                onChange={(e) => setRecipeId(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-xl p-4 text-lg font-medium text-stone-200 appearance-none focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
              >
                {RECIPES.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
              <p className="text-xs text-stone-500 mt-3 flex items-start gap-1">
                <Info size={14} className="mt-0.5 flex-shrink-0" />
                <span>{activeRecipe.desc}</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-stone-900 rounded-3xl p-6 border border-stone-800 shadow-xl flex flex-col items-center justify-center gap-4">
                <div className="text-stone-400 text-sm font-medium uppercase tracking-widest flex items-center gap-2">
                  <Coffee size={16}/> Coffee
                </div>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setCoffeeWeight(Math.max(10, coffeeWeight - 1))}
                    className="w-10 h-10 rounded-full bg-stone-800 flex items-center justify-center text-stone-300 hover:bg-stone-700 active:scale-95"
                  >
                    <Minus size={20} />
                  </button>
                  <div className="text-4xl font-bold w-16 text-center tabular-nums">{coffeeWeight}g</div>
                  <button 
                    onClick={() => setCoffeeWeight(Math.min(50, coffeeWeight + 1))}
                    className="w-10 h-10 rounded-full bg-stone-800 flex items-center justify-center text-stone-300 hover:bg-stone-700 active:scale-95"
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>

              <div className="bg-stone-900 rounded-3xl p-6 border border-stone-800 shadow-xl flex flex-col items-center justify-center gap-4">
                 <div className="text-amber-500/80 text-sm font-medium uppercase tracking-widest flex items-center gap-2">
                  <Droplets size={16}/> Water
                </div>
                <div className="text-4xl font-bold text-amber-500 tabular-nums">{totalWater}g</div>
                <div className="text-sm text-stone-500 font-medium">1:{ratio} Ratio</div>
              </div>
            </div>

            <button 
              onClick={handleStartCountdown}
              className="w-full bg-amber-600 hover:bg-amber-500 text-stone-950 font-black text-xl py-6 rounded-3xl shadow-[0_4px_20px_rgba(217,119,6,0.3)] active:scale-95 transition-all flex items-center justify-center gap-3"
            >
              <Play fill="currentColor" size={24} />
              START BREWING
            </button>
          </div>
        )}

        {view === 'countdown' && (
          <div className="flex flex-col items-center justify-center h-64 animate-in zoom-in duration-300">
            <h2 className="text-2xl text-stone-400 mb-8 font-medium tracking-widest uppercase">Get Ready</h2>
            <div className="text-[150px] font-bold leading-none tabular-nums text-amber-500 animate-pulse">
              {countdown}
            </div>
          </div>
        )}

        {(view === 'brewing' || view === 'done') && (
          <div className="flex flex-col h-full justify-between py-6 animate-in slide-in-from-bottom-8 duration-500">
            <div className="flex justify-between items-center mb-8 px-2">
               <div className="flex flex-col">
                  <span className="text-stone-500 text-sm font-bold tracking-widest uppercase">Total Time</span>
                  <span className="text-5xl font-light tabular-nums tracking-tight">{formatTime(elapsedMs)}</span>
               </div>
               <div className="flex flex-col text-right">
                  <span className="text-amber-500/80 text-sm font-bold tracking-widest uppercase">Target Weight</span>
                  <span className="text-5xl font-bold tabular-nums tracking-tight text-amber-500">{currentPhase.target}g</span>
               </div>
            </div>

            <div className="flex-grow flex flex-col items-center justify-center bg-stone-900 rounded-[40px] p-8 border border-stone-800 shadow-2xl relative overflow-hidden my-4">
              <div 
                className="absolute bottom-0 left-0 w-full bg-amber-900/20 transition-all duration-1000 ease-linear"
                style={{ height: `${phaseProgress}%` }}
              />

              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="inline-block px-4 py-1.5 rounded-full bg-stone-950 border border-stone-800 text-amber-500 text-sm font-bold tracking-widest uppercase mb-6 shadow-sm">
                  {view === 'done' ? 'Finished' : (currentPhaseIndex < phases.length - 2 ? `Step ${currentPhaseIndex + 1} of ${phases.length - 1}` : 'Final Step')}
                </div>
                
                <h2 className="text-4xl md:text-5xl font-bold mb-6 text-stone-100">
                  {currentPhase.title}
                </h2>
                
                <p className="text-lg md:text-xl text-stone-400 max-w-[280px] leading-relaxed">
                  {currentPhase.desc}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {view === 'done' ? (
                <div className="bg-stone-900/50 rounded-2xl p-4 border border-stone-800/50 flex justify-between items-center text-stone-600">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold tracking-widest uppercase mb-1">Up Next</span>
                    <span className="font-medium">---</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold tracking-widest uppercase mb-1">Target</span>
                    <div className="font-bold">---</div>
                  </div>
                </div>
              ) : nextPhase ? (
                <div className="bg-stone-900/50 rounded-2xl p-4 border border-stone-800/50 flex justify-between items-center text-stone-400">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold tracking-widest uppercase mb-1">Up Next</span>
                    <span className="font-medium">{nextPhase.title}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold tracking-widest uppercase mb-1">Target</span>
                    <div className="font-bold text-stone-300">{nextPhase.target}g</div>
                  </div>
                </div>
              ) : (
                <div className="bg-amber-900/20 rounded-2xl p-4 border border-amber-900/30 text-center text-amber-500 font-medium">
                  Waiting for final drawdown...
                </div>
              )}

              {view === 'done' ? (
                <button 
                  onClick={stopBrewing}
                  className="w-full bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold py-5 rounded-2xl active:scale-95 transition-all flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(217,119,6,0.3)]"
                >
                  <Coffee size={20} /> BREW ANOTHER
                </button>
              ) : (
                <button 
                  onClick={stopBrewing}
                  className="w-full bg-stone-800 hover:bg-red-900/80 hover:text-red-200 text-stone-300 font-bold py-5 rounded-2xl active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Square fill="currentColor" size={18} /> STOP BREW
                </button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
