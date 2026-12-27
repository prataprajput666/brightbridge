import React from 'react';
import {
  Home,
  GraduationCap,
  Settings,
  Volume2,
  VolumeX,
  Square,
  RotateCcw,
  Users,
  Trophy,
} from 'lucide-react';
import { BrightBridgeLogo } from './ShapeSvg';

const STUDENT_VIEWS = new Set([
  'student',
  'alphabet',
  'numbers',
  'colours',
  'shapes',
  'animals',
  'fruits',
  'daily-skills',
  'games',
  'practice',
]);

export default function Header({
  currentView,
  onNavigate,
  onOpenSettings,
  speech,
  accessibility,
  onToggleSound,
  activeStudent,
}) {
  const isStudentArea = STUDENT_VIEWS.has(currentView);

  return (
    <header className="site-header no-print">
      <div className="header-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => onNavigate('home')}
          aria-label="Go to BrightBridge Home Page"
        >
          <BrightBridgeLogo size={42} />
          <span>
            <span className="brand-title">BrightBridge</span>
            <span className="brand-sub">Inclusive Learning Platform</span>
          </span>
        </button>

        <nav className="header-actions" aria-label="Primary Navigation">
          <div className="nav-pill-group" role="group" aria-label="Main sections">
            <button
              type="button"
              className={`nav-pill ${currentView === 'home' ? 'is-active' : ''}`}
              onClick={() => onNavigate('home')}
              aria-current={currentView === 'home' ? 'page' : undefined}
            >
              <Home size={17} aria-hidden="true" />
              <span>Home</span>
            </button>
            <button
              type="button"
              className={`nav-pill ${isStudentArea ? 'is-active' : ''}`}
              onClick={() => onNavigate('student')}
              aria-current={isStudentArea ? 'page' : undefined}
            >
              <GraduationCap size={17} aria-hidden="true" />
              <span>Student</span>
            </button>
            <button
              type="button"
              className={`nav-pill ${currentView === 'progress' ? 'is-active' : ''}`}
              onClick={() => onNavigate('progress')}
              aria-current={currentView === 'progress' ? 'page' : undefined}
            >
              <Trophy size={17} aria-hidden="true" />
              <span>Progress</span>
            </button>
            <button
              type="button"
              className={`nav-pill ${currentView === 'teacher' ? 'is-active' : ''}`}
              onClick={() => onNavigate('teacher')}
              aria-current={currentView === 'teacher' ? 'page' : undefined}
            >
              <Users size={17} aria-hidden="true" />
              <span>Teacher</span>
            </button>
          </div>

          <span className="header-divider" aria-hidden="true" />

          {speech.speaking && (
            <button
              type="button"
              className="btn btn-warning btn-sm"
              onClick={speech.stop}
              aria-label="Stop reading aloud"
            >
              <Square size={15} aria-hidden="true" />
              <span>Stop Audio</span>
            </button>
          )}

          {speech.lastText && !speech.speaking && (
            <button
              type="button"
              className="btn btn-secondary btn-sm btn-icon"
              onClick={speech.repeat}
              aria-label="Repeat last spoken message"
              title="Repeat last audio"
            >
              <RotateCcw size={17} aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            className="btn btn-secondary btn-sm btn-icon"
            onClick={onToggleSound}
            aria-label={accessibility.soundEnabled ? 'Mute sound and voice' : 'Turn sound and voice on'}
            aria-pressed={!accessibility.soundEnabled}
            title={accessibility.soundEnabled ? 'Sound On' : 'Sound Off'}
          >
            {accessibility.soundEnabled ? (
              <Volume2 size={18} aria-hidden="true" />
            ) : (
              <VolumeX size={18} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={onOpenSettings}
            aria-label="Open Accessibility Settings"
          >
            <Settings size={17} aria-hidden="true" />
            <span>Accessibility</span>
          </button>
        </nav>
      </div>

      {activeStudent && currentView !== 'home' && currentView !== 'teacher' && (
        <div className="learner-status-strip">
          <div className="learner-status-inner">
            <span>
              Active learner: <strong>{activeStudent.name}</strong> ({activeStudent.group})
            </span>
            <span>
              ⭐ {activeStudent.totalStars || 0} stars earned • {accessibility.soundEnabled ? 'Voice ready' : 'Text-only mode'}
            </span>
          </div>
        </div>
      )}
    </header>
  );
}

