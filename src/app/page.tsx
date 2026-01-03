"use client";
import React, { useState, useEffect, useRef } from 'react';

// ============== RESEARCH-BASED CONSTANTS ==============
const LEVELS = [
  { name: 'Omega', min: 0, max: 15, color: '#6b7280', emoji: '🥚', desc: 'Belief trẻ con' },
  { name: 'Beta', min: 16, max: 30, color: '#3b82f6', emoji: '🐺', desc: 'Đang vỡ dần' },
  { name: 'Sigma', min: 31, max: 50, color: '#8b5cf6', emoji: '🦅', desc: 'Tự chủ' },
  { name: 'Alpha', min: 51, max: 70, color: '#f59e0b', emoji: '🦁', desc: 'Belief sạch' },
  { name: 'Elder', min: 71, max: 100, color: '#dc2626', emoji: '🐉', desc: 'Trí tuệ bậc thầy' }
];

const CATEGORIES = [
  { id: 'environment', name: 'Environment', baseExp: 1, icon: '🌍', difficulty: 1 },
  { id: 'behavior', name: 'Behavior', baseExp: 2, icon: '🔄', difficulty: 2 },
  { id: 'capabilities', name: 'Capabilities', baseExp: 3, icon: '⚡', difficulty: 3 },
  { id: 'beliefs', name: 'Beliefs/Values', baseExp: 5, icon: '💎', difficulty: 5 },
  { id: 'identity', name: 'Identity', baseExp: 8, icon: '👤', difficulty: 8 },
  { id: 'purpose', name: 'Purpose', baseExp: 13, icon: '🎯', difficulty: 13 }
];

const ACHIEVEMENTS = [
  { id: 'first_crack', name: 'Vỡ mộng', desc: 'Crack belief đầu tiên', icon: '💥', xp: 10 },
  { id: 'streak_7', name: 'Tuần lễ tỉnh thức', desc: 'Streak 7 ngày', icon: '🔥', xp: 20 },
  { id: 'streak_30', name: 'Tháng giác ngộ', desc: 'Streak 30 ngày', icon: '⚡', xp: 50 },
  { id: 'streak_66', name: 'Habit Master', desc: 'Streak 66 ngày', icon: '🧠', xp: 100 },
  { id: 'deep_crack', name: 'Đào sâu', desc: 'Crack Identity/Purpose', icon: '💎', xp: 40 },
];

const BYRON_KATIE = [
  "Điều đó có thật không?",
  "Mày có thể biết CHẮC CHẮN 100% điều đó đúng không?",
  "Mày phản ứng thế nào khi tin vào suy nghĩ đó?",
  "Mày sẽ là ai nếu KHÔNG CÓ suy nghĩ đó?"
];

const SOCRATIC = [
  "Bằng chứng nào support belief này?",
  "Bằng chứng nào contradict belief này?",
  "Belief này đến từ đâu?",
  "Nếu bạn thân có belief này, mày nói gì?",
  "Có cách nhìn khác không?"
];

const INITIAL_BELIEFS = [
  { id: 1, name: 'Purpose 50 năm empire', category: 'purpose', type: 'logic', age: 55, cracked: true, tags: ['vision'] },
  { id: 2, name: 'Shadow đã đối diện', category: 'identity', type: 'emotional', age: 45, cracked: true, tags: ['shadow'] },
  { id: 3, name: 'Growth mindset', category: 'capabilities', type: 'logic', age: 45, cracked: true, tags: ['growth'] },
  { id: 10, name: 'Cần validation', category: 'identity', type: 'emotional', age: 22, cracked: false, tags: ['validation'] },
  { id: 11, name: 'Chưa sẵn sàng', category: 'beliefs', type: 'emotional', age: 20, cracked: false, tags: ['perfectionism'] },
  { id: 12, name: 'Perfectionism', category: 'behavior', type: 'logic', age: 16, cracked: false, tags: ['perfectionism'] },
];

interface Belief {
  id: number;
  name: string;
  category: string;
  type: string;
  age: number;
  cracked: boolean;
  tags: string[];
}

interface Message {
  role: string;
  content: string;
}

interface Achievement {
  id: string;
  name: string;
  desc: string;
  icon: string;
  xp: number;
}

interface Reward {
  type: string;
  belief?: string;
  newAge?: number;
  xp?: number;
  bonus?: boolean;
  achievement?: Achievement;
  text?: string;
}

export default function BeliefGame() {
  const [realAge] = useState(20);
  const [beliefs, setBeliefs] = useState<Belief[]>(INITIAL_BELIEFS);
  const [view, setView] = useState('home');
  const [selectedBelief, setSelectedBelief] = useState<Belief | null>(null);
  
  const [streak, setStreak] = useState(0);
  const [lastActive, setLastActive] = useState<string | null>(null);
  const [streakFreezes, setStreakFreezes] = useState(2);
  const [totalXP, setTotalXP] = useState(0);
  const [achievements, setAchievements] = useState<string[]>([]);
  const [showReward, setShowReward] = useState<Reward | null>(null);
  
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Yo! Tao là mentor belief. Kể tao nghe chuyện gì đang xảy ra - tao sẽ giúp discover belief ẩn. 🧠' }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [crackStep, setCrackStep] = useState(0);
  const [crackAnswers, setCrackAnswers] = useState<string[]>([]);
  const [crackInput, setCrackInput] = useState('');

  // Load/Save localStorage
  useEffect(() => {
    const saved = localStorage.getItem('belief-game-v3');
    if (saved) {
      const data = JSON.parse(saved);
      if (data.beliefs) setBeliefs(data.beliefs);
      if (data.messages) setMessages(data.messages);
      if (data.streak) setStreak(data.streak);
      if (data.lastActive) setLastActive(data.lastActive);
      if (data.streakFreezes !== undefined) setStreakFreezes(data.streakFreezes);
      if (data.totalXP) setTotalXP(data.totalXP);
      if (data.achievements) setAchievements(data.achievements);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('belief-game-v3', JSON.stringify({
      beliefs, messages, streak, lastActive, streakFreezes, totalXP, achievements
    }));
  }, [beliefs, messages, streak, lastActive, streakFreezes, totalXP, achievements]);

  const updateStreak = () => {
    const today = new Date().toDateString();
    if (lastActive !== today) {
      setStreak(s => s + 1);
      setLastActive(today);
    }
  };

  const unlockAchievement = (achId: string) => {
    const ach = ACHIEVEMENTS.find(a => a.id === achId);
    if (ach && !achievements.includes(achId)) {
      setAchievements(prev => [...prev, achId]);
      setTotalXP(xp => xp + ach.xp);
      setShowReward({ type: 'achievement', achievement: ach });
      setTimeout(() => setShowReward(null), 3000);
    }
  };

  const getSimilarCount = (belief: Belief) => {
    return beliefs.filter(b => 
      b.id !== belief.id && b.cracked && 
      b.tags?.some(tag => belief.tags?.includes(tag))
    ).length;
  };

  const getEffectiveAge = (belief: Belief) => {
    if (!belief.cracked) return 20;
    const similar = getSimilarCount(belief);
    const multiplier = Math.max(0.5, 1 - (similar * 0.1));
    return Math.round(belief.age * multiplier);
  };

  const calculateBeliefAge = () => {
    const total = 100;
    const knownSum = beliefs.reduce((sum, b) => sum + getEffectiveAge(b), 0);
    const unknownSum = (total - beliefs.length) * 20;
    return (knownSum + unknownSum) / total;
  };

  const beliefAge = calculateBeliefAge();
  const beliefYears = Math.floor(beliefAge);
  const beliefMonths = Math.round((beliefAge - beliefYears) * 12);
  const currentLevel = LEVELS.find(l => beliefAge >= l.min && beliefAge <= l.max) || LEVELS[0];
  const nextLevel = LEVELS.find(l => l.min > beliefAge);
  const progressInLevel = ((beliefAge - currentLevel.min) / (currentLevel.max - currentLevel.min)) * 100;

  // Chat
  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;
    updateStreak();
    
    const userMsg = { role: 'user', content: inputMessage };
    const newMsgs = [...messages, userMsg];
    setMessages(newMsgs);
    setInputMessage('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMsgs.slice(-10),
          context: { beliefAge: beliefAge.toFixed(1), level: currentLevel.name, streak }
        })
      });

      const data = await res.json();
      let content = data.content || 'Lỗi, thử lại.';
      
      const match = content.match(/\{"action"\s*:\s*"add_belief"[^}]*\}/);
      if (match) {
        try {
          const parsed = JSON.parse(match[0]);
          if (parsed.belief) {
            const cat = CATEGORIES.find(c => c.id === parsed.belief.category);
            const newB: Belief = {
              id: Date.now(),
              name: parsed.belief.name,
              category: parsed.belief.category || 'beliefs',
              type: parsed.belief.type || 'logic',
              age: 20,
              cracked: false,
              tags: parsed.belief.tags || []
            };
            setBeliefs(prev => [...prev, newB]);
            content = content.replace(match[0], `\n\n✅ Belief mới: "${newB.name}" (${cat?.icon} ${cat?.name})`);
          }
        } catch {}
      }

      setMessages([...newMsgs, { role: 'assistant', content }]);
    } catch {
      setMessages([...newMsgs, { role: 'assistant', content: 'Lỗi kết nối.' }]);
    }
    setIsLoading(false);
  };

  const startCrack = (belief: Belief) => {
    setSelectedBelief(belief);
    setCrackStep(0);
    setCrackAnswers([]);
    setCrackInput('');
    setView('crack');
  };

  const answerCrackQuestion = () => {
    if (!crackInput.trim()) return;
    const newAnswers = [...crackAnswers, crackInput];
    setCrackAnswers(newAnswers);
    setCrackInput('');
    
    const questions = selectedBelief?.type === 'emotional' ? BYRON_KATIE : SOCRATIC;
    
    if (crackStep < questions.length - 1) {
      setCrackStep(s => s + 1);
    } else {
      const cat = CATEGORIES.find(c => c.id === selectedBelief?.category);
      const baseAge = 30 + (cat?.difficulty || 5) * 5;
      const answerDepth = newAnswers.reduce((sum, a) => sum + Math.min(a.length / 50, 1), 0) / newAnswers.length;
      const newAge = Math.round(baseAge + answerDepth * 20);
      finishCrack(newAge);
    }
  };

  const finishCrack = (newAge: number) => {
    if (!selectedBelief) return;
    updateStreak();
    
    setBeliefs(beliefs.map(b => 
      b.id === selectedBelief.id ? { ...b, cracked: true, age: newAge } : b
    ));

    const cat = CATEGORIES.find(c => c.id === selectedBelief.category);
    const baseXP = (cat?.baseExp || 5) * 3;
    const bonusXP = Math.random() > 0.5 ? Math.floor(Math.random() * 10) + 5 : 0;
    setTotalXP(xp => xp + baseXP + bonusXP);

    if (!achievements.includes('first_crack')) unlockAchievement('first_crack');
    if (['identity', 'purpose'].includes(selectedBelief.category) && !achievements.includes('deep_crack')) {
      unlockAchievement('deep_crack');
    }

    setShowReward({ type: 'crack', belief: selectedBelief.name, newAge, xp: baseXP + bonusXP, bonus: bonusXP > 0 });
    setView('home');
    setSelectedBelief(null);
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const cardStyle = "bg-gradient-to-br from-gray-900/95 to-gray-950 rounded-2xl p-5 border border-white/10 mb-4";

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-gray-100 p-4 max-w-md mx-auto">
      
      {/* Reward Popup */}
      {showReward && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/70">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl p-8 border-2 text-center min-w-[280px]" style={{borderColor: currentLevel.color}}>
            {showReward.type === 'crack' && (
              <>
                <div className="text-6xl mb-4">🔥</div>
                <h2 className="text-xl font-bold mb-2">Belief Cracked!</h2>
                <p className="opacity-70 mb-4">{showReward.belief}</p>
                <div className="text-3xl font-bold text-green-500 mb-2">+{showReward.newAge} tuổi</div>
                <div className="text-lg" style={{color: currentLevel.color}}>+{showReward.xp} XP {showReward.bonus && '🎁'}</div>
              </>
            )}
            {showReward.type === 'achievement' && showReward.achievement && (
              <>
                <div className="text-6xl mb-4">{showReward.achievement.icon}</div>
                <h2 className="text-xl font-bold mb-2">Achievement!</h2>
                <p className="font-semibold">{showReward.achievement.name}</p>
                <p className="opacity-70">{showReward.achievement.desc}</p>
                <div className="text-lg mt-4" style={{color: currentLevel.color}}>+{showReward.achievement.xp} XP</div>
              </>
            )}
            <button onClick={() => setShowReward(null)} className="mt-5 px-8 py-3 rounded-xl font-semibold text-white" style={{background: currentLevel.color}}>OK</button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className={cardStyle}>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <span className="text-3xl">{currentLevel.emoji}</span>
            <div>
              <div className="text-xs opacity-50 tracking-wider">BELIEF LEVEL</div>
              <div className="text-xl font-bold" style={{color: currentLevel.color}}>{currentLevel.name}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 justify-end">
              <span className="text-xl">🔥</span>
              <span className="text-lg font-bold">{streak}</span>
            </div>
            <div className="text-xs opacity-50">streak</div>
          </div>
        </div>

        <div className="flex justify-center gap-8 mb-4">
          <div className="text-center">
            <div className="text-xs opacity-40 tracking-wider">BELIEF AGE</div>
            <div className="text-4xl font-bold" style={{color: currentLevel.color}}>
              {beliefYears}<span className="text-lg opacity-60">.{beliefMonths}</span>
            </div>
          </div>
          <div className="w-px bg-white/10"/>
          <div className="text-center">
            <div className="text-xs opacity-40 tracking-wider">REAL AGE</div>
            <div className="text-4xl font-bold text-gray-500">{realAge}</div>
          </div>
        </div>

        <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full w-full justify-center mb-3 ${beliefAge > realAge ? 'bg-green-500/15 border-green-500/30' : 'bg-red-500/15 border-red-500/30'} border`}>
          <span className={`font-semibold ${beliefAge > realAge ? 'text-green-500' : 'text-red-500'}`}>
            {beliefAge > realAge ? '↑' : '↓'} {Math.abs(beliefAge - realAge).toFixed(1)} năm
          </span>
        </div>

        <div className="bg-white/5 rounded-lg h-2 overflow-hidden">
          <div className="h-full rounded-lg transition-all duration-500" style={{width: `${progressInLevel}%`, background: currentLevel.color}}/>
        </div>
        {nextLevel && (
          <div className="text-xs opacity-50 mt-1.5 text-center">
            {(nextLevel.min - beliefAge).toFixed(1)} năm → {nextLevel.emoji} {nextLevel.name}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex gap-1.5 mb-4 bg-white/5 p-1.5 rounded-xl">
        {[
          { id: 'home', icon: '🏠', name: 'Home' },
          { id: 'chat', icon: '🧠', name: 'AI' },
          { id: 'beliefs', icon: '📋', name: 'Beliefs' },
          { id: 'stats', icon: '📊', name: 'Stats' }
        ].map(v => (
          <button key={v.id} onClick={() => setView(v.id)} 
            className={`flex-1 py-2.5 rounded-lg text-xs font-medium transition ${view === v.id ? 'text-white' : 'text-white/50'}`}
            style={{background: view === v.id ? `${currentLevel.color}30` : 'transparent', border: view === v.id ? `1px solid ${currentLevel.color}50` : '1px solid transparent'}}>
            {v.icon} {v.name}
          </button>
        ))}
      </div>

      {/* HOME */}
      {view === 'home' && (
        <div>
          <div className="grid grid-cols-3 gap-2.5 mb-4">
            <div className={`${cardStyle} !mb-0 !p-3.5 text-center`}>
              <div className="text-xl font-bold">{beliefs.length}</div>
              <div className="text-xs opacity-50">Discovered</div>
            </div>
            <div className={`${cardStyle} !mb-0 !p-3.5 text-center bg-green-500/10`}>
              <div className="text-xl font-bold text-green-500">{beliefs.filter(b => b.cracked).length}</div>
              <div className="text-xs opacity-50">Cracked</div>
            </div>
            <div className={`${cardStyle} !mb-0 !p-3.5 text-center`}>
              <div className="text-xl font-bold" style={{color: currentLevel.color}}>{totalXP}</div>
              <div className="text-xs opacity-50">XP</div>
            </div>
          </div>

          <div className={cardStyle}>
            <div className="font-semibold mb-3">🔒 Chờ crack ({beliefs.filter(b => !b.cracked).length})</div>
            <div className="space-y-2">
              {beliefs.filter(b => !b.cracked).slice(0, 3).map(b => {
                const cat = CATEGORIES.find(c => c.id === b.category);
                return (
                  <div key={b.id} onClick={() => startCrack(b)} 
                    className="flex justify-between items-center p-3 bg-red-500/10 border border-red-500/20 rounded-xl cursor-pointer hover:bg-red-500/20 transition">
                    <div className="flex items-center gap-2">
                      <span>{cat?.icon}</span>
                      <span className="text-sm">{b.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs opacity-50">{b.type === 'emotional' ? '❤️' : '🧠'}</span>
                      <span className="text-lg font-bold text-red-500">{getEffectiveAge(b)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={`${cardStyle} border-l-4`} style={{borderLeftColor: currentLevel.color, background: `${currentLevel.color}10`}}>
            <div className="font-semibold mb-2">💡 Research</div>
            <p className="text-sm opacity-80">
              Streak {streak}/66 ngày. {streak >= 66 ? '🎉 Vượt mốc habit!' : `Còn ${66 - streak} ngày để tạo habit.`}
            </p>
          </div>
        </div>
      )}

      {/* CHAT */}
      {view === 'chat' && (
        <div className="flex flex-col" style={{height: 'calc(100vh - 280px)'}}>
          <div className={`${cardStyle} flex-1 overflow-y-auto !mb-3`}>
            {messages.map((msg, i) => (
              <div key={i} className={`mb-3 flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-4 py-2.5 text-sm leading-relaxed ${msg.role === 'user' ? 'rounded-2xl rounded-br-sm' : 'rounded-2xl rounded-bl-sm bg-white/10'}`}
                  style={{background: msg.role === 'user' ? currentLevel.color : undefined}}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && <div className="flex"><div className="px-4 py-2.5 rounded-2xl bg-white/10 animate-pulse">Đang nghĩ...</div></div>}
            <div ref={chatEndRef}/>
          </div>
          <div className="flex gap-2">
            <input value={inputMessage} onChange={e => setInputMessage(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()}
              placeholder="Kể về belief..." className="flex-1 px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white"/>
            <button onClick={sendMessage} disabled={isLoading} className="px-5 py-3.5 rounded-xl font-semibold text-white disabled:opacity-50" style={{background: currentLevel.color}}>→</button>
          </div>
        </div>
      )}

      {/* BELIEFS */}
      {view === 'beliefs' && (
        <div>
          {CATEGORIES.map(cat => {
            const catBeliefs = beliefs.filter(b => b.category === cat.id);
            if (catBeliefs.length === 0) return null;
            return (
              <div key={cat.id} className={cardStyle}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">{cat.icon}</span>
                  <span className="font-semibold">{cat.name}</span>
                  <span className="text-xs opacity-50 ml-auto">+{cat.baseExp} XP</span>
                </div>
                {catBeliefs.map(b => (
                  <div key={b.id} onClick={() => !b.cracked && startCrack(b)}
                    className={`flex justify-between items-center p-3 rounded-xl mb-2 border ${b.cracked ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20 cursor-pointer hover:bg-red-500/20'}`}>
                    <div>
                      <div className="text-sm font-medium">{b.cracked ? '✓' : '🔒'} {b.name}</div>
                      <div className="text-xs opacity-50 flex gap-2 mt-0.5">
                        <span>{b.type === 'emotional' ? '❤️ Emotional' : '🧠 Logic'}</span>
                        {getSimilarCount(b) > 0 && <span className="text-yellow-500">-{getSimilarCount(b) * 10}%</span>}
                      </div>
                    </div>
                    <div className={`text-lg font-bold ${b.cracked ? 'text-green-500' : 'text-red-500'}`}>{getEffectiveAge(b)}</div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* STATS */}
      {view === 'stats' && (
        <div>
          <div className={cardStyle}>
            <div className="font-semibold mb-3">📊 Category Ages</div>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map(cat => {
                const catBeliefs = beliefs.filter(b => b.category === cat.id);
                const avg = catBeliefs.length > 0 ? Math.round(catBeliefs.reduce((s, b) => s + getEffectiveAge(b), 0) / catBeliefs.length) : 20;
                return (
                  <div key={cat.id} className="bg-white/5 p-3 rounded-xl text-center">
                    <div className="text-2xl mb-1">{cat.icon}</div>
                    <div className="text-xs opacity-60">{cat.name}</div>
                    <div className={`text-xl font-bold ${avg > 35 ? 'text-green-500' : avg > 25 ? 'text-yellow-500' : 'text-red-500'}`}>{avg}</div>
                    <div className="text-xs opacity-40">{catBeliefs.length} beliefs</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={cardStyle}>
            <div className="font-semibold mb-3">🏆 Levels</div>
            {LEVELS.map((lvl, i) => {
              const isActive = beliefAge >= lvl.min && beliefAge <= lvl.max;
              const passed = beliefAge > lvl.max;
              return (
                <div key={lvl.name} className={`flex items-center gap-3 py-2.5 ${i < LEVELS.length - 1 ? 'border-b border-white/5' : ''}`} style={{opacity: passed || isActive ? 1 : 0.3}}>
                  <span className="text-2xl">{lvl.emoji}</span>
                  <div className="flex-1">
                    <div className="font-semibold">{lvl.name}</div>
                    <div className="text-xs opacity-60">{lvl.desc}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs opacity-50">{lvl.min}-{lvl.max}</div>
                    {isActive && <span className="text-xs px-2 py-0.5 rounded" style={{background: lvl.color}}>NOW</span>}
                    {passed && <span className="text-green-500">✓</span>}
                  </div>
                </div>
              );
            })}
          </div>

          <div className={cardStyle}>
            <div className="font-semibold mb-3">🎖 Achievements</div>
            <div className="grid grid-cols-2 gap-2">
              {ACHIEVEMENTS.map(ach => (
                <div key={ach.id} className={`p-3 rounded-xl text-center ${achievements.includes(ach.id) ? 'bg-green-500/10' : 'bg-white/5 opacity-40'}`}>
                  <div className="text-2xl mb-1">{ach.icon}</div>
                  <div className="text-xs font-semibold">{ach.name}</div>
                  <div className="text-xs opacity-60">{ach.desc}</div>
                  <div className="text-xs mt-1" style={{color: currentLevel.color}}>+{ach.xp} XP</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CRACK */}
      {view === 'crack' && selectedBelief && (
        <div>
          <div className={cardStyle}>
            <div className="text-center mb-5">
              <div className="text-5xl mb-2">🔓</div>
              <h2 className="text-lg font-bold mb-1">Crack: {selectedBelief.name}</h2>
              <div className="opacity-60 text-sm">
                {CATEGORIES.find(c => c.id === selectedBelief.category)?.icon} {selectedBelief.category} • 
                {selectedBelief.type === 'emotional' ? ' ❤️ Byron Katie' : ' 🧠 Socratic'}
              </div>
            </div>

            <div className="flex gap-1 mb-5">
              {(selectedBelief.type === 'emotional' ? BYRON_KATIE : SOCRATIC).map((_, i) => (
                <div key={i} className="flex-1 h-1 rounded" style={{background: i <= crackStep ? currentLevel.color : 'rgba(255,255,255,0.1)'}}/>
              ))}
            </div>

            <div className="bg-white/5 rounded-2xl p-5 mb-4">
              <div className="text-xs opacity-50 mb-2">Câu {crackStep + 1}/{(selectedBelief.type === 'emotional' ? BYRON_KATIE : SOCRATIC).length}</div>
              <p className="text-base font-medium leading-relaxed">
                {(selectedBelief.type === 'emotional' ? BYRON_KATIE : SOCRATIC)[crackStep]}
              </p>
            </div>

            <textarea value={crackInput} onChange={e => setCrackInput(e.target.value)}
              placeholder="Trả lời thật lòng..."
              className="w-full min-h-[120px] p-4 bg-white/5 border border-white/10 rounded-xl text-white resize-none mb-4"/>

            <div className="flex gap-2.5">
              <button onClick={() => { setView('home'); setSelectedBelief(null); }} className="flex-1 py-3.5 bg-white/5 rounded-xl">Hủy</button>
              <button onClick={answerCrackQuestion} className="flex-[2] py-3.5 rounded-xl font-semibold text-white" style={{background: currentLevel.color}}>
                {crackStep < (selectedBelief.type === 'emotional' ? BYRON_KATIE : SOCRATIC).length - 1 ? 'Tiếp →' : 'Crack! 🔥'}
              </button>
            </div>
          </div>

          {crackAnswers.length > 0 && (
            <div className={cardStyle}>
              <div className="text-sm font-semibold opacity-70 mb-3">Câu trả lời trước</div>
              {crackAnswers.map((ans, i) => (
                <div key={i} className="p-3 bg-white/5 rounded-xl mb-2 text-sm">
                  <div className="opacity-50 mb-1 text-xs">Q{i + 1}</div>
                  <div>{ans}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
