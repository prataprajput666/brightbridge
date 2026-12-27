import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Volume2,
  Lightbulb,
  CheckCircle2,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import ModuleHeader from '../components/ModuleHeader';
import { ALPHABET_DATA } from '../data/alphabet';
import {
  buildQuizChoices,
  evaluateAdaptiveRecommendation,
  getChoiceCountForDifficulty,
} from '../utils/adaptive';

export default function AlphabetModule({
  progress,
  onCompleteItem,
  onRecordQuiz,
  onChangeDifficulty,
  onBack,
  speech,
}) {
  const [tab, setTab] = useState('learn'); // 'learn' | 'quiz'
  const [index, setIndex] = useState(0);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizChoices, setQuizChoices] = useState([]);
  const [feedback, setFeedback] = useState(null); // { type: 'success'|'gentle', text }
  const [showHint, setShowHint] = useState(false);
  const [triedIds, setTriedIds] = useState([]);

  const difficulty = progress?.difficulty || 'easy';
  const rec = useMemo(() => evaluateAdaptiveRecommendation('alphabet', progress), [progress]);
  const showExtraHintsRef = useRef(rec.showExtraHints);
  showExtraHintsRef.current = rec.showExtraHints;
  const completedSet = useMemo(() => new Set(progress?.completedItems || []), [progress]);

  const current = ALPHABET_DATA[index];
  const quizTarget = ALPHABET_DATA[quizIndex];

  const setupQuestion = useCallback(
    (targetIdx, diff) => {
      const target = ALPHABET_DATA[targetIdx];
      const count = getChoiceCountForDifficulty(diff);
      setQuizChoices(buildQuizChoices(ALPHABET_DATA, target, count, (x) => x.id));
      setFeedback(null);
      setTriedIds([]);
      setShowHint(showExtraHintsRef.current);
    },
    []
  );

  useEffect(() => {
    if (tab === 'quiz') {
      setupQuestion(quizIndex, difficulty);
    }
  }, [tab, quizIndex, difficulty, setupQuestion]);

  // Keyboard arrow navigation in Learn mode
  useEffect(() => {
    if (tab !== 'learn') return undefined;
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        setIndex((i) => Math.min(ALPHABET_DATA.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab]);

  const handlePronounce = (item = current) => {
    speech.speak(`${item.letter}. ${item.letter} is for ${item.word}. ${item.sentence}`);
  };

  const handleAnswer = (choice) => {
    if (feedback?.type === 'success') return;
    if (choice.id === quizTarget.id) {
      setFeedback({
        type: 'success',
        text: `Wonderful! That is ${quizTarget.letter} for ${quizTarget.word}!`,
      });
      speech.playChime('success');
      speech.speak(`Wonderful! ${quizTarget.letter} for ${quizTarget.word}!`);
      onRecordQuiz('alphabet', {
        isCorrect: true,
        itemId: quizTarget.id,
        activity: 'Alphabet Quiz',
        details: `Identified letter ${quizTarget.letter} (${quizTarget.word})`,
      });
    } else {
      setTriedIds((prev) => (prev.includes(choice.id) ? prev : [...prev, choice.id]));
      setFeedback({
        type: 'gentle',
        text: `Nice try! That is ${choice.letter}. Let us try again to find ${quizTarget.letter}.`,
      });
      setShowHint(true);
      speech.playChime('retry');
      speech.speak(`Nice try! That is ${choice.letter}. Try again to find ${quizTarget.letter} for ${quizTarget.word}.`);
      onRecordQuiz('alphabet', {
        isCorrect: false,
        itemId: null,
        activity: 'Alphabet Quiz',
        details: `Practised finding letter ${quizTarget.letter}`,
      });
    }
  };

  const nextQuizQuestion = () => {
    setQuizIndex((prev) => (prev + 1) % ALPHABET_DATA.length);
  };

  return (
    <div>
      <ModuleHeader
        title="Alphabet Learning (A to Z)"
        subtitle={`${completedSet.size} of 26 letters explored`}
        moduleId="alphabet"
        progress={progress}
        onBack={onBack}
        onChangeDifficulty={onChangeDifficulty}
        onReadInstructions={() =>
          speech.speak(
            tab === 'learn'
              ? `Alphabet Learning. You are looking at letter ${current.letter} for ${current.word}. Use Previous and Next buttons to explore all twenty-six letters.`
              : `Identify the letter quiz. Find the letter ${quizTarget.letter} for ${quizTarget.word}. Take your time and ask for a hint anytime.`
          )
        }
      />

      <div className="tab-row" role="tablist" aria-label="Alphabet activity tabs">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'learn'}
          className={`btn ${tab === 'learn' ? 'btn-active' : 'btn-secondary'}`}
          onClick={() => setTab('learn')}
        >
          Learn Letters (A–Z)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'quiz'}
          className={`btn ${tab === 'quiz' ? 'btn-active' : 'btn-secondary'}`}
          onClick={() => setTab('quiz')}
        >
          Identify the Letter Quiz
        </button>
      </div>

      {tab === 'learn' ? (
        <div className="lesson-stage" style={{ background: current.color }}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
            <span className="badge badge-blue">Letter {index + 1} of 26</span>
            {completedSet.has(current.id) && (
              <span className="badge badge-green">
                <CheckCircle2 size={15} aria-hidden="true" /> Learned
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap', margin: '0.75rem 0' }}>
            <div>
              <div className="big-letter" aria-label={`Letter ${current.letter} uppercase and ${current.lowercase} lowercase`}>
                {current.letter} {current.lowercase}
              </div>
              <p style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-secondary)', margin: '0.35rem 0 0 0' }}>
                Sounds like: “{current.phonetic}”
              </p>
            </div>

            <div
              className="card"
              style={{ minWidth: 190, padding: '1.1rem 1.5rem', background: 'var(--bg-surface)' }}
            >
              <div className="big-emoji" role="img" aria-label={current.word}>
                {current.emoji}
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.35rem' }}>
                {current.word}
              </div>
            </div>
          </div>

          <p style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', maxWidth: 540, margin: '0.5rem auto 1.1rem' }}>
            {current.sentence}
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              disabled={index === 0}
            >
              <ChevronLeft size={22} aria-hidden="true" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => handlePronounce(current)}
            >
              <Volume2 size={22} aria-hidden="true" />
              <span>Hear / Repeat</span>
            </button>

            <button
              type="button"
              className="btn btn-success btn-lg"
              onClick={() => {
                onCompleteItem('alphabet', current.id, 'Alphabet Lesson', `Learned letter ${current.letter} for ${current.word}`);
                speech.playChime('complete');
                speech.speak(`Great job learning letter ${current.letter} for ${current.word}!`);
              }}
            >
              <CheckCircle2 size={22} aria-hidden="true" />
              <span>{completedSet.has(current.id) ? 'Learned!' : 'Mark Learned'}</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => setIndex((i) => Math.min(ALPHABET_DATA.length - 1, i + 1))}
              disabled={index === ALPHABET_DATA.length - 1}
            >
              <span>Next</span>
              <ChevronRight size={22} aria-hidden="true" />
            </button>
          </div>

          <div className="quick-strip" role="navigation" aria-label="Jump to any letter">
            {ALPHABET_DATA.map((item, i) => (
              <button
                key={item.id}
                type="button"
                className={`quick-chip ${i === index ? 'is-active' : ''} ${completedSet.has(item.id) ? 'is-done' : ''}`}
                onClick={() => setIndex(i)}
                aria-label={`Letter ${item.letter} for ${item.word}${completedSet.has(item.id) ? ', learned' : ''}`}
                aria-current={i === index ? 'true' : undefined}
              >
                {item.letter}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="lesson-stage">
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
            <span className="badge badge-purple">
              <Sparkles size={14} aria-hidden="true" />
              No time limit • Unlimited tries
            </span>
          </div>

          <h2 style={{ fontSize: 'clamp(1.4rem, 2.8vw, 2rem)' }}>
            Find the letter <strong>{quizTarget.letter}</strong> for <strong>{quizTarget.word}</strong>
          </h2>

          <div style={{ margin: '0.75rem 0' }}>
            <span className="big-emoji" role="img" aria-label={quizTarget.word}>
              {quizTarget.emoji}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-soft"
              onClick={() => speech.speak(`Find the letter ${quizTarget.letter} for ${quizTarget.word}.`)}
            >
              <Volume2 size={20} aria-hidden="true" />
              <span>Hear Question</span>
            </button>
            <button
              type="button"
              className="btn btn-warning"
              onClick={() => {
                setShowHint(true);
                speech.speak(quizTarget.hint);
              }}
            >
              <Lightbulb size={20} aria-hidden="true" />
              <span>Hint</span>
            </button>
          </div>

          {showHint && (
            <div className="feedback-banner feedback-info" role="note">
              <Lightbulb size={20} aria-hidden="true" />
              <span>Hint: {quizTarget.hint} Look for “{quizTarget.letter}”.</span>
            </div>
          )}

          <div className="quiz-grid" style={{ maxWidth: 680, margin: '1.25rem auto' }}>
            {quizChoices.map((choice) => {
              const isCorrectPicked = feedback?.type === 'success' && choice.id === quizTarget.id;
              const isTried = triedIds.includes(choice.id);
              return (
                <button
                  key={choice.id}
                  type="button"
                  className={`quiz-option ${isCorrectPicked ? 'is-correct' : ''} ${isTried ? 'is-try-again' : ''}`}
                  onClick={() => handleAnswer(choice)}
                  aria-label={`Letter ${choice.letter}`}
                >
                  <span style={{ fontSize: '3.2rem', lineHeight: 1 }}>{choice.letter}</span>
                  <span style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                    {choice.lowercase}
                  </span>
                </button>
              );
            })}
          </div>

          {feedback && (
            <div
              className={`feedback-banner ${feedback.type === 'success' ? 'feedback-success' : 'feedback-gentle'}`}
              role="status"
              aria-live="polite"
            >
              <span>{feedback.text}</span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setupQuestion(quizIndex, difficulty)}
            >
              <RefreshCw size={18} aria-hidden="true" />
              <span>Shuffle Choices</span>
            </button>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={nextQuizQuestion}
            >
              <span>Next Letter Question</span>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
