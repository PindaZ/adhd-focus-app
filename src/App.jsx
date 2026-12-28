import React, { useState, useEffect } from 'react';
import { Trophy, Zap, Plus, Trash2, CheckCircle2, Play, Pause, RotateCcw, Flame, Sparkles, BrainCircuit, Volume2 } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function App() {
  const [xp, setXp] = useState(() => parseInt(localStorage.getItem('quest_xp')) || 120);
  const [level, setLevel] = useState(() => parseInt(localStorage.getItem('quest_level')) || 2);
  const [streak, setStreak] = useState(() => parseInt(localStorage.getItem('quest_streak')) || 3);
  
  const [quests, setQuests] = useState(() => {
    const saved = localStorage.getItem('quest_items');
    return saved ? JSON.parse(saved) : [
      { id: 1, text: 'Open Ableton and drop 1 kick drum', xp: 25, completed: false },
      { id: 2, text: 'Write down 3 bullet points for the email', xp: 15, completed: false },
      { id: 3, text: 'Drink 1 large glass of water', xp: 10, completed: true }
    ];
  });
  
  const [newQuestText, setNewQuestText] = useState('');
  const [newQuestXp, setNewQuestXp] = useState(20);

  // Timer state (Pomodoro / Micro-sprint)
  const [timeLeft, setTimeLeft] = useState(300); // 5 mins default
  const [timerRunning, setTimerRunning] = useState(false);
  const [activeSound, setActiveSound] = useState(null);

  useEffect(() => {
    localStorage.setItem('quest_xp', xp);
    localStorage.setItem('quest_level', level);
    localStorage.setItem('quest_streak', streak);
    localStorage.setItem('quest_items', JSON.stringify(quests));
  }, [xp, level, streak, quests]);

  // Simple Web Audio API Ambient Generator (Brown Noise / Focus hum)
  useEffect(() => {
    let audioCtx = null;
    let node = null;
    if (activeSound === 'brown') {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const bufferSize = 2 * audioCtx.sampleRate;
        const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + (0.02 * white)) / 1.02;
          lastOut = output[i];
          output[i] *= 3.5; // volume boost
        }
        node = audioCtx.createBufferSource();
        node.buffer = noiseBuffer;
        node.loop = true;
        const gain = audioCtx.createGain();
        gain.gain.value = 0.15;
        node.connect(gain);
        gain.connect(audioCtx.destination);
        node.start(0);
      } catch (e) {
        console.error(e);
      }
    }
    return () => {
      if (audioCtx && audioCtx.state !== 'closed') {
        audioCtx.close();
      }
    };
  }, [activeSound]);

  useEffect(() => {
    let interval = null;
    if (timerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerRunning) {
      setTimerRunning(false);
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      addXp(50);
      alert('Micro-Quest Timer Complete! +50 XP 🚀');
    }
    return () => clearInterval(interval);
  }, [timerRunning, timeLeft]);

  const addXp = (amount) => {
    const nextXp = xp + amount;
    const xpNeeded = level * 100;
    if (nextXp >= xpNeeded) {
      setLevel(prev => prev + 1);
      setXp(nextXp - xpNeeded);
      confetti({ particleCount: 200, spread: 100, origin: { y: 0.4 } });
    } else {
      setXp(nextXp);
    }
  };

  const toggleQuest = (id) => {
    setQuests(quests.map(q => {
      if (q.id === id) {
        const nextCompleted = !q.completed;
        if (nextCompleted) {
          addXp(q.xp);
          confetti({ particleCount: 60, spread: 60 });
        } else {
          setXp(prev => Math.max(0, prev - q.xp));
        }
        return { ...q, completed: nextCompleted };
      }
      return q;
    }));
  };

  const addQuest = (e) => {
    e.preventDefault();
    if (!newQuestText.trim()) return;
    const newItem = {
      id: Date.now(),
      text: newQuestText.trim(),
      xp: Number(newQuestXp),
      completed: false
    };
    setQuests([newItem, ...quests]);
    setNewQuestText('');
  };

  const deleteQuest = (id) => {
    setQuests(quests.filter(q => q.id !== id));
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const xpToNextLevel = level * 100;
  const progressPercent = Math.min(100, (xp / xpToNextLevel) * 100);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center p-4 sm:p-6 font-sans">
      {/* Header / Stats Bar */}
      <header className="w-full max-w-md bg-slate-900/80 backdrop-blur border border-slate-800 rounded-2xl p-4 shadow-xl mb-6">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-2">
            <div className="bg-amber-500/20 p-2 rounded-xl border border-amber-500/30">
              <Trophy className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Rank</span>
              <h2 className="text-lg font-bold text-amber-300">Level {level} Focus Adept</h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 bg-orange-500/20 px-3 py-1.5 rounded-xl border border-orange-500/30 text-orange-400 font-bold text-sm">
              <Flame className="w-4 h-4 fill-orange-400 animate-bounce" />
              <span>{streak}d Streak</span>
            </div>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div>
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>XP: {xp} / {xpToNextLevel}</span>
            <span>{Math.round(progressPercent)}% to Level {level + 1}</span>
          </div>
          <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden p-0.5 border border-slate-700">
            <div 
              className="bg-gradient-to-r from-amber-500 to-emerald-400 h-full rounded-full transition-all duration-500 shadow-lg shadow-emerald-500/20"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="w-full max-w-md space-y-6">
        
        {/* Micro-Timer Widget */}
        <section className="bg-gradient-to-br from-indigo-950/60 to-slate-900 border border-indigo-500/30 rounded-2xl p-5 shadow-2xl relative overflow-hidden">
          <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl"></div>
          
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <h3 className="font-bold text-sm text-indigo-200 tracking-wide uppercase">Dopamine Micro-Timer</h3>
            </div>
            <div className="flex gap-1 bg-slate-900/80 p-1 rounded-lg border border-slate-800">
              <button 
                onClick={() => { setTimerRunning(false); setTimeLeft(300); }}
                className={`text-xs px-2.5 py-1 rounded-md transition ${timeLeft === 300 ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'}`}
              >
                5m
              </button>
              <button 
                onClick={() => { setTimerRunning(false); setTimeLeft(900); }}
                className={`text-xs px-2.5 py-1 rounded-md transition ${timeLeft === 900 ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'}`}
              >
                15m
              </button>
            </div>
          </div>

          <div className="text-center my-4">
            <div className="text-5xl font-black tracking-wider text-white font-mono drop-shadow-[0_0_15px_rgba(99,102,241,0.4)]">
              {formatTime(timeLeft)}
            </div>
            <p className="text-xs text-indigo-300 mt-1">Just 5 minutes. Beat the paralysis!</p>
          </div>

          <div className="flex gap-2 justify-center">
            <button 
              onClick={() => setTimerRunning(!timerRunning)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg transition active:scale-95 ${timerRunning ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-900/30' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/30'}`}
            >
              {timerRunning ? <><Pause className="w-4 h-4" /> Pause</> : <><Play className="w-4 h-4" /> Start Sprint</>}
            </button>
            <button 
              onClick={() => { setTimerRunning(false); setTimeLeft(300); }}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition active:scale-95 border border-slate-700"
              title="Reset Timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Focus Sound Generator (Brown Noise) */}
        <section className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500/20 p-2 rounded-xl border border-emerald-500/30">
              <Volume2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-200">Focus Brown Noise</h4>
              <p className="text-xs text-slate-400">Block distractions instantly</p>
            </div>
          </div>
          <button 
            onClick={() => setActiveSound(activeSound === 'brown' ? null : 'brown')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${activeSound === 'brown' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30 animate-pulse' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'}`}
          >
            {activeSound === 'brown' ? 'Stop Sound' : 'Play Noise'}
          </button>
        </section>

        {/* Quests / Micro-Tasks Section */}
        <section className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-sm text-slate-200 tracking-wide uppercase flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-400" />
              Micro-Quests ({quests.filter(q => q.completed).length}/{quests.length})
            </h3>
            <span className="text-xs text-slate-400">Break it down</span>
          </div>

          {/* Add Quest Form */}
          <form onSubmit={addQuest} className="flex gap-2 mb-4">
            <input 
              type="text" 
              placeholder="Add a tiny, ridiculous micro-step..." 
              value={newQuestText}
              onChange={(e) => setNewQuestText(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
            <select 
              value={newQuestXp} 
              onChange={(e) => setNewQuestXp(Number(e.target.value))}
              className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl px-2.5 py-2 focus:outline-none focus:border-indigo-500"
            >
              <option value="10">10 XP</option>
              <option value="25">25 XP</option>
              <option value="50">50 XP</option>
            </select>
            <button 
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white p-2.5 rounded-xl transition shadow-lg shadow-emerald-900/20 active:scale-95"
            >
              <Plus className="w-5 h-5" />
            </button>
          </form>

          {/* Quests List */}
          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
            {quests.length === 0 ? (
              <div className="text-center py-6 text-slate-500 text-sm">
                No active quests. Add a micro-step to start earning XP!
              </div>
            ) : (
              quests.map(quest => (
                <div 
                  key={quest.id}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-200 ${quest.completed ? 'bg-slate-950/40 border-emerald-500/20 opacity-60' : 'bg-slate-950 border-slate-800/80 hover:border-slate-700'}`}
                >
                  <div className="flex items-center gap-3 flex-1 cursor-pointer" onClick={() => toggleQuest(quest.id)}>
                    <div className={`w-5 h-5 rounded-lg flex items-center justify-center transition ${quest.completed ? 'bg-emerald-500 text-slate-950' : 'border-2 border-slate-600 bg-slate-900'}`}>
                      {quest.completed && <CheckCircle2 className="w-4 h-4 stroke-[3]" />}
                    </div>
                    <span className={`text-sm font-medium ${quest.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                      {quest.text}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 ml-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      +{quest.xp} XP
                    </span>
                    <button 
                      onClick={() => deleteQuest(quest.id)}
                      className="text-slate-600 hover:text-rose-400 transition p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

      </main>

      {/* Footer Encouragement */}
      <footer className="mt-8 text-center text-xs text-slate-500 max-w-xs">
        Built for ADHD flow state. Break the task down until it's impossible to fail. 🚀
      </footer>
    </div>
  );
}
