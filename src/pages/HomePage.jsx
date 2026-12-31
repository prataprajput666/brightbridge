import React from 'react';
import {
  GraduationCap,
  Users,
  Settings,
  Volume2,
  Play,
  Heart,
  WifiOff,
  Sparkles,
  BookOpen,
  Gamepad2,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { BrightBridgeLogo } from '../components/ShapeSvg';
import { MODULE_LABELS } from '../utils/adaptive';

export default function HomePage({
  activeStudent,
  onNavigate,
  onOpenSettings,
  speech,
}) {
  const continueModule = activeStudent?.lastModule || 'alphabet';
  const continueLabel = MODULE_LABELS[continueModule] || 'Alphabet Learning';

  const welcomeMessage =
    'Welcome to BrightBridge, an inclusive learning platform where every learner deserves a brighter future. Choose Student Mode to explore lessons and games, or Teacher Mode to manage student profiles and progress.';

  return (
    <div>
      <section className="hero-card" aria-labelledby="home-heading">
        <div>
          <span className="hero-eyebrow">
            <ShieldCheck size={15} aria-hidden="true" />
            Offline-Ready • Accessible • Teacher-Guided
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.35rem' }}>
            <BrightBridgeLogo size={54} />
            <h1 id="home-heading" className="hero-title" style={{ margin: 0 }}>
              BrightBridge
            </h1>
          </div>

          <p className="hero-tagline">
            “Every learner deserves a brighter future.”
          </p>

          <p style={{ fontSize: '1.03rem', maxWidth: '50ch', lineHeight: 1.62 }}>
            Welcome{activeStudent ? `, ${activeStudent.name}` : ''}! An inclusive, self-paced learning environment with calm pastel visuals, optional read-aloud audio, step-by-step life skills, and encouraging games.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => onNavigate('student')}
            >
              <GraduationCap size={22} aria-hidden="true" />
              <span>Student Mode</span>
            </button>

            <button
              type="button"
              className="btn btn-success btn-lg"
              onClick={() => onNavigate(continueModule)}
            >
              <Play size={20} aria-hidden="true" />
              <span>Continue Learning</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => onNavigate('teacher')}
            >
              <Users size={20} aria-hidden="true" />
              <span>Teacher Mode</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.95rem' }}>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => speech.speak(welcomeMessage)}
            >
              <Volume2 size={18} aria-hidden="true" />
              <span>Read Aloud</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onOpenSettings}
            >
              <Settings size={18} aria-hidden="true" />
              <span>Accessibility Settings</span>
            </button>
          </div>

          {activeStudent && (
            <p style={{ marginTop: '0.9rem', marginBottom: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Up next for <strong>{activeStudent.name}</strong>: {continueLabel} • ⭐ {activeStudent.totalStars || 0} stars
            </p>
          )}
        </div>

        <div className="hero-illustration-frame decorative-only">
          <img
            src={`${import.meta.env.BASE_URL}images/welcome-bridge.svg`}
            alt="Colourful illustration of a bridge under a warm sun with letter A, number 3, and a golden star"
          />
        </div>
      </section>

      {/* At-a-glance metrics strip */}
      <section className="metrics-bar decorative-only" aria-label="Platform overview">
        <div className="metric-chip">
          <div className="metric-icon" style={{ background: 'var(--bg-soft-blue)', color: 'var(--brand-primary)' }}>
            <BookOpen size={24} aria-hidden="true" />
          </div>
          <div>
            <strong style={{ display: 'block', fontSize: '1.18rem', lineHeight: 1.15 }}>10 Modules</strong>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>A–Z, 1–20 & life skills</span>
          </div>
        </div>

        <div className="metric-chip">
          <div className="metric-icon" style={{ background: 'var(--bg-soft-purple)', color: 'var(--accent-purple)' }}>
            <Gamepad2 size={24} aria-hidden="true" />
          </div>
          <div>
            <strong style={{ display: 'block', fontSize: '1.18rem', lineHeight: 1.15 }}>6 Calm Games</strong>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>No timers or penalties</span>
          </div>
        </div>

        <div className="metric-chip">
          <div className="metric-icon" style={{ background: 'var(--bg-soft-green)', color: 'var(--accent-green)' }}>
            <Heart size={24} aria-hidden="true" />
          </div>
          <div>
            <strong style={{ display: 'block', fontSize: '1.18rem', lineHeight: 1.15 }}>WCAG-Mindful</strong>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>High contrast & audio</span>
          </div>
        </div>

        <div className="metric-chip">
          <div className="metric-icon" style={{ background: 'var(--bg-soft-yellow)', color: 'var(--accent-amber)' }}>
            <WifiOff size={24} aria-hidden="true" />
          </div>
          <div>
            <strong style={{ display: 'block', fontSize: '1.18rem', lineHeight: 1.15 }}>100% Local</strong>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>No paid APIs or cloud</span>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <div className="decorative-only">
        <div className="section-header">
          <div>
            <h2>How BrightBridge Works</h2>
            <p>A gentle three-step rhythm built for confidence, clarity, and repetition.</p>
          </div>
        </div>

        <div className="steps-strip">
          <div className="how-step-card">
            <span className="how-step-num">1</span>
            <h3 style={{ fontSize: '1.1rem' }}>Explore Visually & Audibly</h3>
            <p style={{ fontSize: '0.92rem', margin: 0 }}>
              Large cards pair clear pictures, distinct pattern symbols, readable text, and optional Web Speech read-aloud.
            </p>
          </div>
          <div className="how-step-card">
            <span className="how-step-num">2</span>
            <h3 style={{ fontSize: '1.1rem' }}>Practise at Your Own Pace</h3>
            <p style={{ fontSize: '0.92rem', margin: 0 }}>
              Unlimited retries, helpful hints, and positive encouragement—never rushing learners with countdown timers.
            </p>
          </div>
          <div className="how-step-card">
            <span className="how-step-num">3</span>
            <h3 style={{ fontSize: '1.1rem' }}>Review & Guide Progress</h3>
            <p style={{ fontSize: '0.92rem', margin: 0 }}>
              Local progress charts and rule-based suggestions help teachers adjust lessons, export CSVs, and print reports.
            </p>
          </div>
        </div>

        {/* Dedicated Mode Cards */}
        <div className="feature-row" style={{ marginTop: '1.5rem' }}>
          <div className="mode-card" style={{ borderTop: '5px solid var(--brand-primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <GraduationCap size={26} color="var(--brand-primary)" aria-hidden="true" />
              <h3 style={{ margin: 0, fontSize: '1.22rem' }}>For Students</h3>
            </div>
            <p style={{ margin: 0, fontSize: '0.94rem' }}>
              Jump into friendly lessons for alphabets, counting, colours, shapes, animals, fruits, daily routines, and 6 matching games.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              <span><CheckCircle2 size={14} style={{ verticalAlign: 'middle', color: 'var(--accent-green)' }} aria-hidden="true" /> Earn stars and achievement badges</span>
              <span><CheckCircle2 size={14} style={{ verticalAlign: 'middle', color: 'var(--accent-green)' }} aria-hidden="true" /> Gentle hints whenever needed</span>
            </div>
            <div style={{ marginTop: 'auto', paddingTop: '0.5rem' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate('student')}>
                <span>Open Student Dashboard</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mode-card" style={{ borderTop: '5px solid var(--accent-green)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <Sparkles size={26} color="var(--accent-green)" aria-hidden="true" />
              <h3 style={{ margin: 0, fontSize: '1.22rem' }}>For Teachers & Caregivers</h3>
            </div>
            <p style={{ margin: 0, fontSize: '0.94rem' }}>
              Create local learner profiles, assign specific lessons, override difficulty levels, inspect accuracy charts, and print or export CSV reports.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              <span><CheckCircle2 size={14} style={{ verticalAlign: 'middle', color: 'var(--accent-green)' }} aria-hidden="true" /> Configure Daily Life Skills checklist</span>
              <span><CheckCircle2 size={14} style={{ verticalAlign: 'middle', color: 'var(--accent-green)' }} aria-hidden="true" /> Local demo mode — zero sensitive data</span>
            </div>
            <div style={{ marginTop: 'auto', paddingTop: '0.5rem' }}>
              <button type="button" className="btn btn-success btn-sm" onClick={() => onNavigate('teacher')}>
                <span>Open Teacher Console</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
