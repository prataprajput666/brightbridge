import React from 'react';
import { ArrowLeft, Volume2, Sparkles } from 'lucide-react';
import { DIFFICULTY_LABELS, evaluateAdaptiveRecommendation } from '../utils/adaptive';

export default function ModuleHeader({
  title,
  subtitle,
  moduleId,
  progress,
  onBack,
  onReadInstructions,
  onChangeDifficulty,
  showDifficulty = true,
  backLabel = 'Dashboard',
}) {
  const rec = moduleId ? evaluateAdaptiveRecommendation(moduleId, progress) : null;
  const currentDiff = progress?.difficulty || 'easy';

  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <div className="module-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
            <ArrowLeft size={18} aria-hidden="true" />
            <span>{backLabel}</span>
          </button>
          <div>
            <h1 style={{ fontSize: 'clamp(1.45rem, 2.5vw, 1.95rem)', margin: 0 }}>{title}</h1>
            {subtitle && <p style={{ margin: 0, fontSize: '0.94rem' }}>{subtitle}</p>}
          </div>
        </div>

        <div className="inline-btns" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {onReadInstructions && (
            <button type="button" className="btn btn-soft btn-sm" onClick={onReadInstructions}>
              <Volume2 size={18} aria-hidden="true" />
              <span>Read Aloud</span>
            </button>
          )}
        </div>
      </div>

      {showDifficulty && onChangeDifficulty && (
        <div className="card" style={{ padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div className="difficulty-bar" role="group" aria-label="Choose difficulty level">
            <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>Level:</span>
            {['easy', 'medium', 'hard'].map((level) => (
              <button
                key={level}
                type="button"
                className={`btn btn-sm ${currentDiff === level ? 'btn-active' : 'btn-secondary'}`}
                onClick={() => onChangeDifficulty(level)}
                aria-pressed={currentDiff === level}
              >
                {DIFFICULTY_LABELS[level]}
              </button>
            ))}
          </div>

          {rec && rec.message && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.88rem' }}>
              <Sparkles size={16} color="var(--brand-primary)" aria-hidden="true" />
              <span>{rec.message}</span>
              {!progress?.teacherOverride && rec.suggestedDifficulty !== currentDiff && (
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => onChangeDifficulty(rec.suggestedDifficulty)}
                >
                  Switch to {DIFFICULTY_LABELS[rec.suggestedDifficulty]}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
