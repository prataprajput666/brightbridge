import React, { useState } from 'react';
import {
  BookOpen,
  Hash,
  Palette,
  Shapes,
  PawPrint,
  Apple,
  HeartHandshake,
  Gamepad2,
  Sparkles,
  Trophy,
  Volume2,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { AVATAR_OPTIONS } from '../utils/storage';
import {
  MODULE_TOTALS,
  getModuleCompletionPercent,
  getOverallCompletionPercent,
  getSuggestedPracticeTopics,
} from '../utils/adaptive';

const DASHBOARD_CARDS = [
  { id: 'alphabet', category: 'core', title: 'Alphabet Learning', desc: 'Letters A to Z with pictures and audio', icon: BookOpen, color: '#215ea0', bg: 'var(--bg-soft-blue)', trackId: 'alphabet' },
  { id: 'numbers', category: 'core', title: 'Number Learning', desc: 'Count 1 to 20, add, and subtract', icon: Hash, color: '#a13a27', bg: 'var(--bg-soft-peach)', trackId: 'numbers' },
  { id: 'colours', category: 'core', title: 'Colours', desc: '6 colours with pattern & symbol cues', icon: Palette, color: '#4e398a', bg: 'var(--bg-soft-purple)', trackId: 'colours' },
  { id: 'shapes', category: 'core', title: 'Shapes', desc: 'Circle, Square, Triangle, Rectangle, Star', icon: Shapes, color: '#156268', bg: 'var(--bg-soft-teal)', trackId: 'shapes' },
  { id: 'animals', category: 'core', title: 'Animals', desc: 'Friendly animals, sounds, and habitats', icon: PawPrint, color: '#7d5200', bg: 'var(--bg-soft-yellow)', trackId: 'animals' },
  { id: 'fruits', category: 'core', title: 'Fruits and Vegetables', desc: 'Healthy foods with pictures and quizzes', icon: Apple, color: '#176b4c', bg: 'var(--bg-soft-green)', trackId: 'fruits' },
  { id: 'daily-skills', category: 'skills', title: 'Daily Life Skills', desc: 'Step-by-step everyday routines', icon: HeartHandshake, color: '#9e3a63', bg: 'var(--bg-soft-pink)', trackId: 'daily-skills' },
  { id: 'games', category: 'skills', title: 'Memory Games', desc: '6 fun matching and sequence games', icon: Gamepad2, color: '#215ea0', bg: 'var(--bg-soft-blue)', trackId: 'games' },
  { id: 'practice', category: 'progress', title: 'Practice Activities', desc: 'Helpful topics picked just for you', icon: Sparkles, color: '#7d5200', bg: 'var(--bg-soft-yellow)', trackId: null },
  { id: 'progress', category: 'progress', title: 'My Progress', desc: 'See your stars, badges, and lessons', icon: Trophy, color: '#176b4c', bg: 'var(--bg-soft-green)', trackId: null },
];

export default function StudentDashboard({
  students,
  activeStudent,
  onSelectStudent,
  onNavigate,
  speech,
}) {
  const [filter, setFilter] = useState('all');
  const overall = getOverallCompletionPercent(activeStudent);
  const suggestions = getSuggestedPracticeTopics(activeStudent);
  const topSuggestion = suggestions[0];
  const assignedSet = new Set(activeStudent?.assignedModules || []);

  const visibleCards = DASHBOARD_CARDS.filter((card) => {
    const allowedByTeacher = !card.trackId || assignedSet.size === 0 || assignedSet.has(card.trackId);
    const allowedByFilter = filter === 'all' || card.category === filter;
    return allowedByTeacher && allowedByFilter;
  });

  const avatarInfo = AVATAR_OPTIONS.find((a) => a.id === activeStudent?.avatar) || AVATAR_OPTIONS[0];
  const recentHistory = (activeStudent?.history || []).slice(0, 3);

  return (
    <div>
      {/* Refined Learner Hero Header */}
      <div className="dashboard-hero">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: '20px',
                background: 'var(--bg-surface)',
                border: '2px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-sm)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2.1rem',
              }}
              aria-hidden="true"
            >
              {avatarInfo.emoji}
            </div>
            <div>
              <span className="badge badge-blue" style={{ marginBottom: '0.25rem' }}>
                {activeStudent?.group}
              </span>
              <h1 style={{ margin: 0, fontSize: 'clamp(1.45rem, 2.5vw, 1.95rem)' }}>
                Hello, {activeStudent?.name}!
              </h1>
              <p style={{ margin: '0.15rem 0 0 0', fontWeight: 600, fontSize: '0.95rem' }}>
                Overall Progress: <strong>{overall}%</strong> • ⭐ <strong>{activeStudent?.totalStars || 0}</strong> Stars Earned
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            {students.length > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <label htmlFor="student-switcher" style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                  Learner:
                </label>
                <select
                  id="student-switcher"
                  className="form-select"
                  style={{ width: 'auto', minHeight: 42 }}
                  value={activeStudent?.id || ''}
                  onChange={(e) => onSelectStudent(e.target.value)}
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.group})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() =>
                speech.speak(
                  `Hello ${activeStudent?.name}. You have completed ${overall} percent overall. Pick any module card below to keep learning.`
                )
              }
            >
              <Volume2 size={17} aria-hidden="true" />
              <span>Read Menu</span>
            </button>
          </div>
        </div>

        <div className="progress-track" style={{ marginTop: '1rem', height: 12 }} role="progressbar" aria-valuenow={overall} aria-valuemin="0" aria-valuemax="100" aria-label="Overall learning progress">
          <div className="progress-fill" style={{ width: `${overall}%` }} />
        </div>
      </div>

      {/* Adaptive suggestion strip */}
      {topSuggestion && (
        <div
          className="card card-soft-yellow decorative-only"
          style={{
            marginBottom: '1.3rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.9rem',
            padding: '1rem 1.3rem',
          }}
        >
          <div>
            <span className="badge badge-amber" style={{ marginBottom: '0.3rem' }}>
              <Sparkles size={13} aria-hidden="true" />
              Recommended Next
            </span>
            <p style={{ margin: 0, fontWeight: 700, color: 'var(--text-primary)' }}>
              {topSuggestion.label} — <span style={{ fontWeight: 500 }}>{topSuggestion.reason}</span>
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onNavigate(topSuggestion.moduleId)}
          >
            <span>Open {topSuggestion.label}</span>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Filter Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.32rem' }}>Learning Modules</h2>
        <div className="tab-row decorative-only" style={{ marginBottom: 0 }} role="group" aria-label="Filter modules by category">
          {[
            { id: 'all', label: 'All (10)' },
            { id: 'core', label: 'Core Learning' },
            { id: 'skills', label: 'Life Skills & Games' },
            { id: 'progress', label: 'Practice & Progress' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`btn btn-sm ${filter === tab.id ? 'btn-active' : 'btn-secondary'}`}
              onClick={() => setFilter(tab.id)}
              aria-pressed={filter === tab.id}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Module Cards Grid */}
      <div className="module-grid">
        {visibleCards.map((card) => {
          const Icon = card.icon;
          const pct = card.trackId
            ? getModuleCompletionPercent(card.trackId, activeStudent?.modules?.[card.trackId])
            : null;
          const doneCount = card.trackId ? (activeStudent?.modules?.[card.trackId]?.completedItems?.length || 0) : 0;
          const totalCount = card.trackId ? (MODULE_TOTALS[card.trackId] || 0) : 0;

          return (
            <button
              key={card.id}
              type="button"
              className="module-card"
              style={{ '--card-accent': card.color }}
              onClick={() => onNavigate(card.id)}
              aria-label={`${card.title}. ${card.desc}${pct !== null ? `. ${pct}% completed.` : ''}`}
            >
              <div className="module-card-top">
                <div className="module-icon-wrap" style={{ background: card.bg }}>
                  <Icon size={28} color={card.color} aria-hidden="true" />
                </div>
                {pct !== null && (
                  <span className={`badge ${pct === 100 ? 'badge-green' : pct > 0 ? 'badge-blue' : 'badge-amber'}`}>
                    {pct}%
                  </span>
                )}
              </div>

              <div style={{ width: '100%' }}>
                <span className="module-card-title">{card.title}</span>
                <p className="module-card-desc decorative-only">{card.desc}</p>
              </div>

              {pct !== null ? (
                <div style={{ width: '100%', marginTop: '0.2rem' }}>
                  <div className="progress-track" style={{ height: 8 }}>
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <span style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                    {Math.min(doneCount, totalCount)} of {totalCount} completed
                  </span>
                </div>
              ) : (
                <span style={{ fontSize: '0.84rem', fontWeight: 700, color: card.color, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  Open <ArrowRight size={15} aria-hidden="true" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Compact recent activity strip */}
      {recentHistory.length > 0 && (
        <section className="card decorative-only" style={{ marginTop: '1.5rem' }} aria-labelledby="recent-strip-title">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
            <h3 id="recent-strip-title" style={{ margin: 0, fontSize: '1.08rem', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <Clock size={18} color="var(--brand-primary)" aria-hidden="true" />
              Recent Activity
            </h3>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => onNavigate('progress')}>
              View All Progress
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
            {recentHistory.map((item) => (
              <div
                key={item.id}
                style={{
                  padding: '0.75rem 0.9rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-page)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <strong style={{ display: 'block', fontSize: '0.92rem' }}>{item.activity}</strong>
                <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{item.details}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
