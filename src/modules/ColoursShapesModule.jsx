import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Volume2, CheckCircle2, Lightbulb, ChevronRight } from 'lucide-react';
import ModuleHeader from '../components/ModuleHeader';
import ShapeSvg from '../components/ShapeSvg';
import { COLOURS_DATA, SHAPES_DATA } from '../data/coloursAndShapes';
import { buildQuizChoices, getChoiceCountForDifficulty } from '../utils/adaptive';

export default function ColoursShapesModule({
  initialTab = 'colours', // 'colours' | 'shapes'
  coloursProgress,
  shapesProgress,
  onCompleteItem,
  onRecordQuiz,
  onChangeDifficulty,
  onBack,
  speech,
}) {
  const [section, setSection] = useState(initialTab);
  const [mode, setMode] = useState('learn'); // 'learn' | 'quiz'
  const [selectedIdx, setSelectedIdx] = useState(0);

  const [quizTarget, setQuizTarget] = useState(null);
  const [quizChoices, setQuizChoices] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [triedIds, setTriedIds] = useState([]);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setSection(initialTab);
    setSelectedIdx(0);
    setMode('learn');
  }, [initialTab]);

  const activeData = section === 'colours' ? COLOURS_DATA : SHAPES_DATA;
  const activeProgress = section === 'colours' ? coloursProgress : shapesProgress;
  const difficulty = activeProgress?.difficulty || 'easy';
  const completedSet = useMemo(() => new Set(activeProgress?.completedItems || []), [activeProgress]);
  const current = activeData[selectedIdx] || activeData[0];

  const setupQuiz = useCallback(
    (sec, diff) => {
      const data = sec === 'colours' ? COLOURS_DATA : SHAPES_DATA;
      const target = data[Math.floor(Math.random() * data.length)];
      const count = Math.min(data.length, getChoiceCountForDifficulty(diff));
      setQuizTarget(target);
      setQuizChoices(buildQuizChoices(data, target, count, (x) => x.id));
      setFeedback(null);
      setTriedIds([]);
      setShowHint(false);
    },
    []
  );

  useEffect(() => {
    if (mode === 'quiz') {
      setupQuiz(section, difficulty);
    }
  }, [mode, section, difficulty, setupQuiz]);

  const handleQuizPick = (choice) => {
    if (!quizTarget || feedback?.type === 'success') return;
    if (choice.id === quizTarget.id) {
      setFeedback({
        type: 'success',
        text: `Wonderful! You matched ${quizTarget.name}!`,
      });
      speech.playChime('success');
      speech.speak(`Wonderful! That is ${quizTarget.name}!`);
      onRecordQuiz(section, {
        isCorrect: true,
        itemId: quizTarget.id,
        activity: section === 'colours' ? 'Colour Quiz' : 'Shape Quiz',
        details: `Identified ${quizTarget.name}`,
      });
    } else {
      setTriedIds((prev) => (prev.includes(choice.id) ? prev : [...prev, choice.id]));
      setFeedback({
        type: 'gentle',
        text: `Nice try! That is ${choice.name}. Let us try again to find ${quizTarget.name}.`,
      });
      setShowHint(true);
      speech.playChime('retry');
      speech.speak(`Nice try! That is ${choice.name}. Try again to find ${quizTarget.name}.`);
      onRecordQuiz(section, {
        isCorrect: false,
        itemId: null,
        activity: section === 'colours' ? 'Colour Quiz' : 'Shape Quiz',
        details: `Practised identifying ${quizTarget.name}`,
      });
    }
  };

  return (
    <div>
      <ModuleHeader
        title={section === 'colours' ? 'Colours Learning' : 'Shapes Learning'}
        subtitle={
          section === 'colours'
            ? `${completedSet.size} of 6 colours explored (includes text labels, symbols & patterns)`
            : `${completedSet.size} of 5 shapes explored`
        }
        moduleId={section}
        progress={activeProgress}
        onBack={onBack}
        onChangeDifficulty={(diff) => onChangeDifficulty(section, diff)}
        onReadInstructions={() =>
          speech.speak(
            mode === 'learn'
              ? section === 'colours'
                ? `${current.name}. Pattern cue: ${current.patternLabel}. ${current.description}`
                : `${current.name}. ${current.sides}. ${current.description}`
              : `Find ${quizTarget?.name}. Use the label, pattern, or shape outline to help you.`
          )
        }
      />

      {/* Section + Mode switches */}
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div className="tab-row" style={{ marginBottom: 0 }}>
          <button type="button" className={`btn btn-sm ${section === 'colours' ? 'btn-active' : 'btn-secondary'}`} onClick={() => { setSection('colours'); setSelectedIdx(0); }}>
            Colours (6)
          </button>
          <button type="button" className={`btn btn-sm ${section === 'shapes' ? 'btn-active' : 'btn-secondary'}`} onClick={() => { setSection('shapes'); setSelectedIdx(0); }}>
            Shapes (5)
          </button>
        </div>

        <div className="tab-row" style={{ marginBottom: 0 }}>
          <button type="button" className={`btn btn-sm ${mode === 'learn' ? 'btn-active' : 'btn-secondary'}`} onClick={() => setMode('learn')}>
            Explore
          </button>
          <button type="button" className={`btn btn-sm ${mode === 'quiz' ? 'btn-active' : 'btn-secondary'}`} onClick={() => setMode('quiz')}>
            Matching Quiz
          </button>
        </div>
      </div>

      {mode === 'learn' ? (
        <div className="lesson-stage" style={{ background: current.softBg }}>
          {section === 'colours' ? (
            <>
              <div
                className="color-swatch-box"
                style={{
                  background: current.patternStyle,
                  backgroundSize: current.id === 'yellow' ? '18px 18px' : current.id === 'purple' ? '20px 20px' : 'auto',
                  color: current.textOnSwatch,
                }}
                role="img"
                aria-label={`${current.name} colour swatch with ${current.patternLabel} pattern and ${current.symbol} symbol`}
              >
                <span style={{ fontSize: '3.2rem', fontWeight: 900, textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}>
                  {current.symbol}
                </span>
              </div>
              <h2 style={{ fontSize: '2.2rem', marginTop: '0.9rem' }}>{current.name}</h2>
              <p style={{ fontWeight: 700, fontSize: '0.96rem', marginBottom: '0.4rem' }}>
                Pattern cue: {current.patternLabel} • Symbol: {current.symbol}
              </p>
            </>
          ) : (
            <>
              <ShapeSvg
                shapeId={current.id}
                size={150}
                fill={current.fill}
                stroke={current.stroke}
                label={`${current.name} shape`}
              />
              <h2 style={{ fontSize: '2.2rem', marginTop: '0.75rem' }}>{current.name}</h2>
              <p style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.4rem' }}>
                {current.sides}
              </p>
            </>
          )}

          <p style={{ maxWidth: 520, margin: '0 auto 1rem', fontSize: '1.1rem', color: 'var(--text-primary)' }}>
            {current.description}
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
            {current.examples.map((ex) => (
              <div key={ex.name} className="card" style={{ padding: '0.85rem 1.2rem', minWidth: 120, background: 'var(--bg-surface)' }}>
                <div style={{ fontSize: '2.2rem' }} aria-hidden="true">{ex.emoji}</div>
                <strong style={{ fontSize: '0.92rem' }}>{ex.name}</strong>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() =>
                speech.speak(
                  section === 'colours'
                    ? `${current.name}. ${current.description} Examples include ${current.examples.map((e) => e.name).join(', ')}.`
                    : `${current.name}. ${current.sides}. ${current.description}`
                )
              }
            >
              <Volume2 size={20} aria-hidden="true" /> Hear About {current.name}
            </button>
            <button
              type="button"
              className="btn btn-success btn-lg"
              onClick={() => {
                onCompleteItem(section, current.id, `${section === 'colours' ? 'Colour' : 'Shape'} Lesson`, `Explored ${current.name}`);
                speech.playChime('complete');
                speech.speak(`Great job learning ${current.name}!`);
              }}
            >
              <CheckCircle2 size={20} aria-hidden="true" />
              {completedSet.has(current.id) ? 'Learned!' : 'Mark Learned'}
            </button>
          </div>

          <div className="quick-strip">
            {activeData.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`quick-chip ${idx === selectedIdx ? 'is-active' : ''} ${completedSet.has(item.id) ? 'is-done' : ''}`}
                onClick={() => setSelectedIdx(idx)}
                style={{ padding: '0.5rem 0.9rem' }}
              >
                {section === 'colours' && <span aria-hidden="true">{item.symbol}</span>}
                <span>{item.name}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        quizTarget && (
          <div className="lesson-stage">
            <h2>
              Find the {section === 'colours' ? 'colour' : 'shape'}: <strong>{quizTarget.name}</strong>
              {section === 'colours' ? ` (${quizTarget.patternLabel}, ${quizTarget.symbol})` : ''}
            </h2>
            <p>Example clue: {quizTarget.examples[0].emoji} {quizTarget.examples[0].name}</p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-soft" onClick={() => speech.speak(`Find ${quizTarget.name}. Clue: ${quizTarget.examples[0].name}.`)}>
                <Volume2 size={18} aria-hidden="true" /> Hear Question
              </button>
              <button type="button" className="btn btn-warning" onClick={() => setShowHint(true)}>
                <Lightbulb size={18} aria-hidden="true" /> Hint
              </button>
            </div>

            {showHint && (
              <div className="feedback-banner feedback-info" role="note">
                <span>
                  Hint: {section === 'colours'
                    ? `Look for the ${quizTarget.patternLabel} pattern with symbol ${quizTarget.symbol} (${quizTarget.name}).`
                    : `${quizTarget.sides}.`}
                </span>
              </div>
            )}

            <div className="quiz-grid" style={{ maxWidth: 720, margin: '1.25rem auto' }}>
              {quizChoices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  className={`quiz-option ${feedback?.type === 'success' && choice.id === quizTarget.id ? 'is-correct' : ''} ${triedIds.includes(choice.id) ? 'is-try-again' : ''}`}
                  onClick={() => handleQuizPick(choice)}
                  aria-label={section === 'colours' ? `${choice.name}, ${choice.patternLabel}, symbol ${choice.symbol}` : `${choice.name}, ${choice.sides}`}
                >
                  {section === 'colours' ? (
                    <>
                      <div
                        style={{
                          width: 76,
                          height: 76,
                          borderRadius: 16,
                          border: '3px solid #1a2b3c',
                          background: choice.patternStyle,
                          backgroundSize: choice.id === 'yellow' ? '14px 14px' : choice.id === 'purple' ? '16px 16px' : 'auto',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: choice.textOnSwatch,
                          fontSize: '1.8rem',
                          fontWeight: 900,
                        }}
                        aria-hidden="true"
                      >
                        {choice.symbol}
                      </div>
                      <span>{choice.name}</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{choice.patternLabel}</span>
                    </>
                  ) : (
                    <>
                      <ShapeSvg shapeId={choice.id} size={78} fill={choice.fill} stroke={choice.stroke} label={choice.name} />
                      <span>{choice.name}</span>
                    </>
                  )}
                </button>
              ))}
            </div>

            {feedback && (
              <div className={`feedback-banner ${feedback.type === 'success' ? 'feedback-success' : 'feedback-gentle'}`} role="status">
                <span>{feedback.text}</span>
              </div>
            )}

            <button type="button" className="btn btn-primary btn-lg" onClick={() => setupQuiz(section, difficulty)}>
              Next Question <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>
        )
      )}
    </div>
  );
}
