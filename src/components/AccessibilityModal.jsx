import React, { useEffect, useRef } from 'react';
import { X, Volume2, RotateCcw } from 'lucide-react';
import { DEFAULT_ACCESSIBILITY } from '../utils/storage';

function ToggleSwitch({ id, checked, onToggle, label }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className="switch-btn"
      onClick={onToggle}
    >
      <span className="switch-thumb" aria-hidden="true" />
    </button>
  );
}

export default function AccessibilityModal({
  isOpen,
  onClose,
  accessibility,
  onChange,
  speech,
}) {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    closeBtnRef.current?.focus();
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const update = (patch) => onChange({ ...accessibility, ...patch });

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="accessibility-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 id="accessibility-modal-title" style={{ margin: 0 }}>
              Accessibility Settings
            </h2>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.88rem' }}>
              Personalize reading size, contrast, motion, and voice assistance.
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="btn btn-secondary btn-sm btn-icon"
            onClick={onClose}
            aria-label="Close Accessibility Settings"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Font Size */}
        <div className="setting-row">
          <span className="form-label" id="font-size-label">Text Size</span>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }} role="group" aria-labelledby="font-size-label">
            {[
              { id: 'normal', label: 'Normal' },
              { id: 'large', label: 'Large' },
              { id: 'xlarge', label: 'Extra Large' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`btn btn-sm ${accessibility.fontSize === opt.id ? 'btn-active' : 'btn-secondary'}`}
                onClick={() => update({ fontSize: opt.id })}
                aria-pressed={accessibility.fontSize === opt.id}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* High Contrast */}
        <div className="setting-row setting-inline">
          <label htmlFor="toggle-high-contrast" style={{ cursor: 'pointer' }}>
            <span className="form-label" style={{ display: 'block' }}>High-Contrast Mode</span>
            <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Dark background with high-visibility yellow and white text.
            </span>
          </label>
          <ToggleSwitch
            id="toggle-high-contrast"
            label="Toggle High-Contrast Mode"
            checked={accessibility.highContrast}
            onToggle={() => update({ highContrast: !accessibility.highContrast })}
          />
        </div>

        {/* Reduced Motion */}
        <div className="setting-row setting-inline">
          <label htmlFor="toggle-reduced-motion" style={{ cursor: 'pointer' }}>
            <span className="form-label" style={{ display: 'block' }}>Reduced Motion</span>
            <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Minimize hover movement and transition animations.
            </span>
          </label>
          <ToggleSwitch
            id="toggle-reduced-motion"
            label="Toggle Reduced Motion"
            checked={accessibility.reducedMotion}
            onToggle={() => update({ reducedMotion: !accessibility.reducedMotion })}
          />
        </div>

        {/* Simplified Interface */}
        <div className="setting-row setting-inline">
          <label htmlFor="toggle-simplified" style={{ cursor: 'pointer' }}>
            <span className="form-label" style={{ display: 'block' }}>Simplified Interface</span>
            <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Hide decorative elements for a calmer, wider layout.
            </span>
          </label>
          <ToggleSwitch
            id="toggle-simplified"
            label="Toggle Simplified Interface"
            checked={accessibility.simplifiedUI}
            onToggle={() => update({ simplifiedUI: !accessibility.simplifiedUI })}
          />
        </div>

        {/* Sound On/Off */}
        <div className="setting-row setting-inline">
          <label htmlFor="toggle-sound" style={{ cursor: 'pointer' }}>
            <span className="form-label" style={{ display: 'block' }}>Sound & Voice Assistance</span>
            <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Enable Web Speech read-aloud and gentle encouragement chimes.
            </span>
          </label>
          <ToggleSwitch
            id="toggle-sound"
            label="Toggle Sound and Voice Assistance"
            checked={accessibility.soundEnabled}
            onToggle={() => {
              if (accessibility.soundEnabled) speech.stop();
              update({ soundEnabled: !accessibility.soundEnabled });
            }}
          />
        </div>

        {/* Speech Speed */}
        <div className="setting-row">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <label htmlFor="speech-rate-range" className="form-label">
              Read-Aloud Speed: {accessibility.speechRate.toFixed(1)}×
            </label>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() =>
                speech.speak('Hello! This is how BrightBridge reads aloud at your chosen speed.', {
                  rate: accessibility.speechRate,
                  force: true,
                })
              }
            >
              <Volume2 size={16} aria-hidden="true" />
              Test Voice
            </button>
          </div>
          <input
            id="speech-rate-range"
            type="range"
            min="0.6"
            max="1.3"
            step="0.1"
            value={accessibility.speechRate}
            onChange={(e) => update({ speechRate: parseFloat(e.target.value) })}
            style={{ width: '100%', minHeight: 36, cursor: 'pointer' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <span>Slower (0.6×)</span>
            <span>Balanced (0.9×)</span>
            <span>Faster (1.3×)</span>
          </div>
          {!speech.supported && (
            <p className="form-error" role="status">
              Browser text-to-speech is not available here. Text-only instructions are always shown.
            </p>
          )}
        </div>

        <div className="card card-soft-blue" style={{ padding: '0.85rem 1rem', marginTop: '0.75rem', fontSize: '0.86rem' }}>
          <strong>Keyboard Navigation:</strong> <kbd>Tab</kbd> move • <kbd>Enter</kbd>/<kbd>Space</kbd> select • <kbd>←</kbd>/<kbd>→</kbd> step lessons • <kbd>Esc</kbd> close modal
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onChange({ ...DEFAULT_ACCESSIBILITY })}
          >
            <RotateCcw size={17} aria-hidden="true" />
            Reset Defaults
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
