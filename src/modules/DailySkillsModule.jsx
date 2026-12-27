import React, { useMemo, useState } from 'react';
import {
  Volume2,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import ModuleHeader from '../components/ModuleHeader';
import { DAILY_SKILLS_DATA } from '../data/dailySkills';
import { isSequenceCorrect, shuffleArray } from '../utils/adaptive';

export default function DailySkillsModule({
  assignedDailySkills,
  progress,
  onCompleteItem,
  onRecordQuiz,
  onBack,
  speech,
}) {
  const availableSkills = useMemo(() => {
    if (!Array.isArray(assignedDailySkills) || assignedDailySkills.length === 0) {
      return DAILY_SKILLS_DATA;
    }
    const filtered = DAILY_SKILLS_DATA.filter((s) => assignedDailySkills.includes(s.id));
    return filtered.length > 0 ? filtered : DAILY_SKILLS_DATA;
  }, [assignedDailySkills]);

  const [selectedId, setSelectedId] = useState(availableSkills[0]?.id || 'brush-teeth');
  const [mode, setMode] = useState('steps'); // 'steps' | 'practice'
  const [checkedSteps, setCheckedSteps] = useState({});
  const [practiceOrder, setPracticeOrder] = useState([]);
  const [practiceFeedback, setPracticeFeedback] = useState(null);

  const activeSkill = availableSkills.find((s) => s.id === selectedId) || availableSkills[0];
  const completedSet = useMemo(() => new Set(progress?.completedItems || []), [progress]);

  const selectSkill = (skill) => {
    setSelectedId(skill.id);
    setMode('steps');
    setPracticeFeedback(null);
  };

  const startPractice = (skill = activeSkill) => {
    const shuffled = shuffleArray(skill.steps);
    // Avoid starting already solved
    const ids = shuffled.map((s) => s.id);
    const expected = skill.steps.map((s) => s.id);
    if (isSequenceCorrect(ids, expected) && shuffled.length > 1) {
      [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    }
    setPracticeOrder(shuffled);
    setPracticeFeedback(null);
    setMode('practice');
  };

  const moveStep = (idx, dir) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= practiceOrder.length) return;
    const copy = [...practiceOrder];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setPracticeOrder(copy);
    setPracticeFeedback(null);
  };

  const checkOrder = () => {
    const expected = activeSkill.steps.map((s) => s.id);
    const current = practiceOrder.map((s) => s.id);
    if (isSequenceCorrect(current, expected)) {
      setPracticeFeedback({
        type: 'success',
        text: `Fantastic! You put all steps of "${activeSkill.title}" in the right order!`,
      });
      speech.playChime('complete');
      speech.speak(`Fantastic! You put all steps of ${activeSkill.title} in the right order!`);
      onRecordQuiz('daily-skills', {
        isCorrect: true,
        itemId: activeSkill.id,
        activity: 'Daily Skill Sequence',
        details: `Ordered steps for ${activeSkill.title}`,
      });
    } else {
      setPracticeFeedback({
        type: 'gentle',
        text: 'Good effort! Look at what happens first and move the steps using the Up and Down buttons.',
      });
      speech.playChime('retry');
      speech.speak('Good effort! Check what happens first and try moving the steps again.');
      onRecordQuiz('daily-skills', {
        isCorrect: false,
        itemId: null,
        activity: 'Daily Skill Sequence',
        details: `Practised steps for ${activeSkill.title}`,
      });
    }
  };

  const toggleChecked = (stepId) => {
    setCheckedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  const allStepsChecked = activeSkill.steps.every((s) => checkedSteps[s.id]);

  return (
    <div>
      <ModuleHeader
        title="Daily Life Skills"
        subtitle={`${completedSet.size} of ${DAILY_SKILLS_DATA.length} lessons completed • Configured by teacher`}
        moduleId="daily-skills"
        progress={progress}
        onBack={onBack}
        showDifficulty={false}
        onReadInstructions={() =>
          speech.speak(
            `${activeSkill.title}. ${activeSkill.summary} ${
              mode === 'steps'
                ? activeSkill.steps.map((s, i) => `Step ${i + 1}: ${s.title}. ${s.text}`).join(' ')
                : 'Use the Up and Down buttons to put the steps in the right order.'
            }`
          )
        }
      />

      {/* Lesson selector strip */}
      <div className="quick-strip" style={{ justifyContent: 'flex-start', marginTop: 0, marginBottom: '1rem' }} role="tablist" aria-label="Daily life skill lessons">
        {availableSkills.map((skill) => (
          <button
            key={skill.id}
            type="button"
            role="tab"
            aria-selected={skill.id === activeSkill.id}
            className={`quick-chip ${skill.id === activeSkill.id ? 'is-active' : ''} ${completedSet.has(skill.id) ? 'is-done' : ''}`}
            onClick={() => selectSkill(skill)}
            style={{ padding: '0.55rem 0.9rem' }}
          >
            <span aria-hidden="true">{skill.emoji}</span>
            <span>{skill.title}</span>
          </button>
        ))}
      </div>

      <div className={`card ${activeSkill.bgClass}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '2.8rem' }} aria-hidden="true">{activeSkill.emoji}</span>
            <div>
              <h2 style={{ margin: 0 }}>{activeSkill.title}</h2>
              <p style={{ margin: 0 }}>{activeSkill.summary}</p>
            </div>
          </div>

          <div className="inline-btns" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'steps' ? 'btn-active' : 'btn-secondary'}`}
              onClick={() => setMode('steps')}
            >
              Step-by-Step Guide
            </button>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'practice' ? 'btn-active' : 'btn-secondary'}`}
              onClick={() => startPractice(activeSkill)}
            >
              <Sparkles size={16} aria-hidden="true" />
              Practice Order
            </button>
          </div>
        </div>

        {mode === 'steps' ? (
          <>
            <div className="step-grid">
              {activeSkill.steps.map((step, idx) => {
                const isChecked = Boolean(checkedSteps[step.id]);
                return (
                  <div key={step.id} className={`step-card ${isChecked ? 'is-checked' : ''}`}>
                    <span className="badge badge-blue">Step {idx + 1}</span>
                    <div style={{ fontSize: '3rem' }} aria-hidden="true">{step.emoji}</div>
                    <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{step.title}</h3>
                    <p style={{ fontSize: '0.92rem', margin: 0 }}>{step.text}</p>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.35rem' }}>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        onClick={() => speech.speak(`Step ${idx + 1}: ${step.title}. ${step.text}`)}
                        aria-label={`Hear step ${idx + 1}: ${step.title}`}
                      >
                        <Volume2 size={16} aria-hidden="true" /> Hear
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${isChecked ? 'btn-success' : 'btn-secondary'}`}
                        onClick={() => toggleChecked(step.id)}
                        aria-pressed={isChecked}
                      >
                        <CheckCircle2 size={16} aria-hidden="true" /> {isChecked ? 'Done' : 'Try Step'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-success btn-lg"
                onClick={() => {
                  onCompleteItem('daily-skills', activeSkill.id, 'Daily Skill Lesson', `Completed ${activeSkill.title}`);
                  speech.playChime('complete');
                  speech.speak(`Wonderful! You finished the lesson on ${activeSkill.title}!`);
                }}
              >
                <CheckCircle2 size={22} aria-hidden="true" />
                <span>
                  {completedSet.has(activeSkill.id)
                    ? 'Lesson Completed!'
                    : allStepsChecked
                      ? 'Finish Lesson & Earn Star'
                      : 'Mark Lesson Complete'}
                </span>
              </button>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => startPractice(activeSkill)}
              >
                Try Sequencing Practice
              </button>
            </div>
          </>
        ) : (
          <div style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', border: '2px solid var(--border-subtle)' }}>
            <h3 style={{ textAlign: 'center', marginBottom: '0.35rem' }}>
              Put the steps of “{activeSkill.title}” in order (Step 1 to Step {activeSkill.steps.length})
            </h3>
            <p style={{ textAlign: 'center', fontSize: '0.92rem' }}>
              Use the Up and Down buttons beside each step. No time limit!
            </p>

            <div className="sequence-list">
              {practiceOrder.map((step, idx) => {
                const isRightSpot = activeSkill.steps[idx]?.id === step.id && practiceFeedback?.type === 'success';
                return (
                  <div key={step.id} className={`sequence-row ${isRightSpot ? 'is-correct' : ''}`}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                      <span className="badge badge-blue">#{idx + 1}</span>
                      <span style={{ fontSize: '2rem' }} aria-hidden="true">{step.emoji}</span>
                      <div>
                        <strong>{step.title}</strong>
                        <span style={{ display: 'block', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                          {step.text}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm btn-icon"
                        onClick={() => moveStep(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Move ${step.title} up`}
                      >
                        <ArrowUp size={18} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm btn-icon"
                        onClick={() => moveStep(idx, 1)}
                        disabled={idx === practiceOrder.length - 1}
                        aria-label={`Move ${step.title} down`}
                      >
                        <ArrowDown size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {practiceFeedback && (
              <div className={`feedback-banner ${practiceFeedback.type === 'success' ? 'feedback-success' : 'feedback-gentle'}`} role="status">
                <span>{practiceFeedback.text}</span>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => startPractice(activeSkill)}>
                <RotateCcw size={18} aria-hidden="true" /> Shuffle Again
              </button>
              <button type="button" className="btn btn-success btn-lg" onClick={checkOrder}>
                <CheckCircle2 size={20} aria-hidden="true" /> Check My Order
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
