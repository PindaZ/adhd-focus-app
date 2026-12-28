import React, { useState, useEffect } from 'react';
import { Trophy, Zap, Plus, Trash2, CheckCircle2, Play, Pause, RotateCcw, Flame, Sparkles, Volume2 } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function App() {
  const [xp, setXp] = useState(120);
  const [level, setLevel] = useState(2);
  const [streak, setStreak] = useState(3);
  const [quests, setQuests] = useState([
    { id: 1, text: 'Open Ableton and drop 1 kick drum', xp: 25, completed: false },
    { id: 2, text: 'Write down 3 bullet points for the email', xp: 15, completed: false },
    { id: 3, text: 'Drink 1 large glass of water', xp: 10, completed: true }
  ]);
  const [newQuestText, setNewQuestText] = useState('');
  const [newQuestXp, setNewQuestXp] = useState(20);
  const [timeLeft, setTimeLeft] = useState(300);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    let interval = null;
    if (timerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerRunning) {
      setTimerRunning(false);
      try { confetti({ particleCount: 100, spread: 70 }); } catch(e){}
      alert('Micro-Quest Timer Complete! +50 XP 🚀');
    }
    return () => clearInterval(interval);
  }, [timerRunning, timeLeft]);

  const addXp = (amount) => {
    setXp(prev => prev + amount);
  };

  const toggleQuest = (id) => {
    setQuests(quests.map(q => {
      if (q.id === id) {
        const nextCompleted = !q.completed;
        if (nextCompleted) {
          addXp(q.xp);
          try { confetti({ particleCount: 60, spread: 60 }); } catch(e){}
        }
        return { ...q, completed: nextCompleted };
      }
      return q;
    }));
  };

  const addQuest = (e) => {
    e.preventDefault();
    if (!newQuestText.trim()) return;
    setQuests([{ id: Date.now(), text: newQuestText.trim(), xp: Number(newQuestXp), completed: false }, ...quests]);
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

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '400px', margin: '0 auto', background: '#090d16', color: '#f8fafc', minHeight: '100vh' }}>
      <header style={{ background: '#1e293b', padding: '15px', borderRadius: '12px', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '20px', margin: '0 0 10px 0', color: '#fbbf24' }}>🛡️ QuestForge (ADHD Focus)</h1>
        <p style={{ margin: 0, fontSize: '14px', color: '#94a3b8' }}>XP: {xp} | Streak: {streak} days</p>
      </header>

      <div style={{ background: '#1e293b', padding: '20px', borderRadius: '12px', textAlign: 'center', marginBottom: '20px' }}>
        <div style={{ fontSize: '48px', fontWeight: 'bold', fontFamily: 'monospace', marginBottom: '10px' }}>
          {formatTime(timeLeft)}
        </div>
        <button 
          onClick={() => setTimerRunning(!timerRunning)}
          style={{ background: timerRunning ? '#d97706' : '#4f46e5', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
        >
          {timerRunning ? 'Pause Sprint' : 'Start 5m Sprint'}
        </button>
      </div>

      <div style={{ background: '#1e293b', padding: '20px', borderRadius: '12px' }}>
        <h3 style={{ margin: '0 0 15px 0', fontSize: '16px' }}>⚡ Micro-Quests</h3>
        <form onSubmit={addQuest} style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
          <input 
            type="text" 
            placeholder="Add tiny step..." 
            value={newQuestText}
            onChange={(e) => setNewQuestText(e.target.value)}
            style={{ flex: 1, background: '#0f172a', border: '1px solid #334155', color: 'white', padding: '8px', borderRadius: '6px' }}
          />
          <button type="submit" style={{ background: '#059669', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer' }}>Add</button>
        </form>

        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {quests.map(q => (
            <li key={q.id} onClick={() => toggleQuest(q.id)} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', background: '#0f172a', marginBottom: '8px', borderRadius: '6px', cursor: 'pointer', textDecoration: q.completed ? 'line-through' : 'none', opacity: q.completed ? 0.5 : 1 }}>
              <span>{q.text}</span>
              <span style={{ color: '#fbbf24', fontSize: '12px' }}>+{q.xp} XP</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
