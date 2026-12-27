import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Trophy, Star, CheckCircle2, Sparkles } from 'lucide-react';
import ModuleHeader from '../components/ModuleHeader';
import {
  MODULE_LABELS,
  MODULE_TOTALS,
  getAccuracy,
  getModuleCompletionPercent,
  getOverallCompletionPercent,
} from '../utils/adaptive';

export default function ProgressPage({ activeStudent, onBack, onNavigate, speech }) {
  const overall = getOverallCompletionPercent(activeStudent);
  const chartData = Object.keys(MODULE_TOTALS).map((modId) => {
    const p = activeStudent.modules?.[modId];
    return {
      name: MODULE_LABELS[modId].replace(' Learning', '').replace(' & Vegetables', '').replace(' Skills', ''),
      completion: getModuleCompletionPercent(modId, p),
      accuracy: getAccuracy(p),
    };
  });

  const totalAttempts = Object.values(activeStudent.modules || {}).reduce((sum, p) => sum + (p?.attempts || 0), 0);
  const totalCorrect = Object.values(activeStudent.modules || {}).reduce((sum, p) => sum + (p?.correct || 0), 0);
  const totalLessonsDone = Object.values(activeStudent.modules || {}).reduce(
    (sum, p) => sum + (p?.completedItems?.length || 0),
    0
  );

  const badges = [
    { id: 'starter', title: 'First Steps', desc: 'Started learning on BrightBridge', earned: totalLessonsDone >= 1 || totalAttempts >= 1, emoji: '🌱' },
    { id: 'five-stars', title: 'Bright Star', desc: 'Earned 5 or more stars', earned: (activeStudent.totalStars || 0) >= 5, emoji: '⭐' },
    { id: 'ten-lessons', title: 'Curious Explorer', desc: 'Completed 10 or more lessons', earned: totalLessonsDone >= 10, emoji: '🧭' },
    { id: 'super-learner', title: 'Super Learner', desc: 'Earned 15 or more stars', earned: (activeStudent.totalStars || 0) >= 15, emoji: '🏆' },
  ];

  return (
    <div>
      <ModuleHeader
        title="My Progress"
        subtitle={`Celebrating ${activeStudent.name}'s learning journey`}
        onBack={onBack}
        showDifficulty={false}
        onReadInstructions={() =>
          speech.speak(
            `${activeStudent.name}, you have earned ${activeStudent.totalStars} stars and completed ${overall} percent of all modules. Keep up the wonderful work!`
          )
        }
      />

      <div className="stats-grid">
        <div className="stat-card card-soft-yellow">
          <span className="stat-label"><Star size={16} aria-hidden="true" /> Stars Earned</span>
          <span className="stat-value">{activeStudent.totalStars || 0}</span>
        </div>
        <div className="stat-card card-soft-green">
          <span className="stat-label"><CheckCircle2 size={16} aria-hidden="true" /> Lessons Completed</span>
          <span className="stat-value">{totalLessonsDone}</span>
        </div>
        <div className="stat-card card-soft-blue">
          <span className="stat-label"><Trophy size={16} aria-hidden="true" /> Overall Completion</span>
          <span className="stat-value">{overall}%</span>
        </div>
        <div className="stat-card card-soft-purple">
          <span className="stat-label"><Sparkles size={16} aria-hidden="true" /> Quiz Answers Right</span>
          <span className="stat-value">
            {totalCorrect}/{totalAttempts}
          </span>
        </div>
      </div>

      <div className="two-col" style={{ marginBottom: '1.25rem' }}>
        <section className="card" aria-labelledby="progress-chart-title">
          <h2 id="progress-chart-title" style={{ fontSize: '1.2rem' }}>Module Progress Chart</h2>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d3e0ec" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-18} textAnchor="end" height={56} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} unit="%" />
                <Tooltip />
                <Bar dataKey="completion" name="Completion %" fill="#2667a8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card" aria-labelledby="badges-title">
          <h2 id="badges-title" style={{ fontSize: '1.2rem' }}>My Achievement Badges</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.75rem' }}>
            {badges.map((b) => (
              <div
                key={b.id}
                className={`card ${b.earned ? 'card-soft-green' : ''}`}
                style={{
                  padding: '0.9rem',
                  textAlign: 'center',
                  opacity: b.earned ? 1 : 0.6,
                }}
              >
                <div style={{ fontSize: '2rem' }} aria-hidden="true">{b.emoji}</div>
                <strong style={{ display: 'block', marginTop: '0.25rem' }}>{b.title}</strong>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{b.desc}</span>
                <div style={{ marginTop: '0.35rem' }}>
                  <span className={`badge ${b.earned ? 'badge-green' : 'badge-blue'}`}>
                    {b.earned ? 'Earned!' : 'Keep going'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="card" aria-labelledby="history-title">
        <h2 id="history-title" style={{ fontSize: '1.2rem' }}>Recent Learning Activities</h2>
        {(!activeStudent.history || activeStudent.history.length === 0) ? (
          <div style={{ textAlign: 'center', padding: '1.5rem' }}>
            <p>No activities yet — pick a lesson or game to earn your first star!</p>
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('alphabet')}>
              Start Alphabet Learning
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {activeStudent.history.slice(0, 10).map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.7rem 0.9rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-page)',
                  border: '1.5px solid var(--border-subtle)',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <strong>{item.activity}</strong>
                  <span style={{ display: 'block', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    {item.details}
                  </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className={`badge ${item.result === 'correct' || item.result === 'completed' ? 'badge-green' : 'badge-amber'}`}>
                    {item.result === 'correct' ? 'Great job' : item.result === 'completed' ? 'Completed' : 'Practised'}
                  </span>
                  <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    {new Date(item.timestamp).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
