import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Volume2,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
} from 'lucide-react';
import ModuleHeader from '../components/ModuleHeader';
import { NUMBERS_DATA } from '../data/numbers';
import {
  buildQuizChoices,
  getChoiceCountForDifficulty,
} from '../utils/adaptive';

function getMaxNumberForDifficulty(diff) {
  if (diff === 'easy') return 5;
  if (diff === 'medium') return 10;
  return 20;
}

function createMathQuestion(diff) {
  const maxSum = diff === 'easy' ? 5 : diff === 'medium' ? 10 : 16;
  const isAdd = Math.random() >= 0.45;
  if (isAdd) {
    const a = 1 + Math.floor(Math.random() * Math.max(1, maxSum - 2));
    const b = 1 + Math.floor(Math.random() * Math.max(1, maxSum - a));
    return { a, b, op: '+', answer: a + b, emoji: '🍎' };
  }
  const a = 2 + Math.floor(Math.random() * Math.max(1, maxSum - 2));
  const b = 1 + Math.floor(Math.random() * (a - 1));
  return { a, b, op: '−', answer: a - b, emoji: '⭐' };
}

export default function NumbersModule({
  progress,
  onCompleteItem,
  onRecordQuiz,
  onChangeDifficulty,
  onBack,
  speech,
}) {
  const [tab, setTab] = useState('learn'); // 'learn' | 'count' | 'math'
  const [index, setIndex] = useState(0);
  const [countedIndices, setCountedIndices] = useState([]);

  // Counting / Identification Quiz
  const [quizTarget, setQuizTarget] = useState(NUMBERS_DATA[2]);
  const [quizChoices, setQuizChoices] = useState([]);
  const [quizFeedback, setQuizFeedback] = useState(null);
  const [quizTried, setQuizTried] = useState([]);
  const [showHint, setShowHint] = useState(false);

  // Math Activity
  const [mathQ, setMathQ] = useState(() => createMathQuestion('easy'));
  const [mathChoices, setMathChoices] = useState([]);
  const [mathFeedback, setMathFeedback] = useState(null);
  const [mathTried, setMathTried] = useState([]);

  const difficulty = progress?.difficulty || 'easy';
  const maxNum = getMaxNumberForDifficulty(difficulty);
  const completedSet = useMemo(() => new Set(progress?.completedItems || []), [progress]);
  const current = NUMBERS_DATA[index];

  useEffect(() => {
    setCountedIndices([]);
  }, [index]);

  const setupCountQuiz = useCallback((diff) => {
    const pool = NUMBERS_DATA.slice(0, getMaxNumberForDifficulty(diff));
    const target = pool[Math.floor(Math.random() * pool.length)];
    const count = getChoiceCountForDifficulty(diff);
    setQuizTarget(target);
    setQuizChoices(buildQuizChoices(pool, target, count, (x) => x.id));
    setQuizFeedback(null);
    setQuizTried([]);
    setShowHint(false);
  }, []);

  const setupMathQuiz = useCallback((diff) => {
    const q = createMathQuestion(diff);
    const pool = NUMBERS_DATA.slice(0, Math.min(20, Math.max(6, q.answer + 3)));
    const targetObj = NUMBERS_DATA.find((n) => n.value === q.answer) || NUMBERS_DATA[0];
    const count = getChoiceCountForDifficulty(diff);
    setMathQ(q);
    setMathChoices(buildQuizChoices(pool, targetObj, count, (x) => x.id));
    setMathFeedback(null);
    setMathTried([]);
  }, []);

  useEffect(() => {
    if (tab === 'count') setupCountQuiz(difficulty);
    if (tab === 'math') setupMathQuiz(difficulty);
  }, [tab, difficulty, setupCountQuiz, setupMathQuiz]);

  const toggleCountObject = (objIdx) => {
    if (countedIndices.includes(objIdx)) return;
    const next = [...countedIndices, objIdx];
    setCountedIndices(next);
    speech.speak(String(next.length));
  };

  const handleCountAnswer = (choice) => {
    if (quizFeedback?.type === 'success') return;
    if (choice.value === quizTarget.value) {
      setQuizFeedback({
        type: 'success',
        text: `Awesome! There are ${quizTarget.value} (${quizTarget.word}) ${quizTarget.value === 1 ? quizTarget.itemName : quizTarget.itemPlural}!`,
      });
      speech.playChime('success');
      speech.speak(`Awesome! There are ${quizTarget.value} ${quizTarget.value === 1 ? quizTarget.itemName : quizTarget.itemPlural}.`);
      onRecordQuiz('numbers', {
        isCorrect: true,
        itemId: quizTarget.value,
        activity: 'Counting Quiz',
        details: `Counted number ${quizTarget.value}`,
      });
    } else {
      setQuizTried((prev) => (prev.includes(choice.id) ? prev : [...prev, choice.id]));
      setQuizFeedback({
        type: 'gentle',
        text: `Good try! Let us count the pictures together one more time.`,
      });
      setShowHint(true);
      speech.playChime('retry');
      speech.speak(`Good try! Count each picture slowly and try again.`);
      onRecordQuiz('numbers', {
        isCorrect: false,
        itemId: null,
        activity: 'Counting Quiz',
        details: `Practised counting to ${quizTarget.value}`,
      });
    }
  };

  const handleMathAnswer = (choice) => {
    if (mathFeedback?.type === 'success') return;
    if (choice.value === mathQ.answer) {
      const opWord = mathQ.op === '+' ? 'plus' : 'minus';
      setMathFeedback({
        type: 'success',
        text: `Great job! ${mathQ.a} ${mathQ.op} ${mathQ.b} = ${mathQ.answer}!`,
      });
      speech.playChime('success');
      speech.speak(`Great job! ${mathQ.a} ${opWord} ${mathQ.b} equals ${mathQ.answer}.`);
      onRecordQuiz('numbers', {
        isCorrect: true,
        itemId: mathQ.answer <= 20 ? mathQ.answer : null,
        activity: mathQ.op === '+' ? 'Addition Practice' : 'Subtraction Practice',
        details: `Solved ${mathQ.a} ${mathQ.op} ${mathQ.b} = ${mathQ.answer}`,
      });
    } else {
      setMathTried((prev) => (prev.includes(choice.id) ? prev : [...prev, choice.id]));
      setMathFeedback({
        type: 'gentle',
        text: `Nice try! Count the pictures above gently and try again.`,
      });
      speech.playChime('retry');
      speech.speak('Nice try! Count the pictures and try again.');
      onRecordQuiz('numbers', {
        isCorrect: false,
        itemId: null,
        activity: mathQ.op === '+' ? 'Addition Practice' : 'Subtraction Practice',
        details: `Practised ${mathQ.a} ${mathQ.op} ${mathQ.b}`,
      });
    }
  };

  return (
    <div>
      <ModuleHeader
        title="Number Learning (1 to 20)"
        subtitle={`${completedSet.size} of 20 numbers explored • Quiz range: 1–${maxNum}`}
        moduleId="numbers"
        progress={progress}
        onBack={onBack}
        onChangeDifficulty={onChangeDifficulty}
        onReadInstructions={() =>
          speech.speak(
            tab === 'learn'
              ? `Number ${current.value}, ${current.word}. Tap each picture to count out loud.`
              : tab === 'count'
                ? `Count how many ${quizTarget.itemPlural} you see, then choose the matching number.`
                : `Solve ${mathQ.a} ${mathQ.op === '+' ? 'plus' : 'minus'} ${mathQ.b}. Use the pictures to help count.`
          )
        }
      />

      <div className="tab-row" role="tablist" aria-label="Number learning activities">
        <button type="button" role="tab" aria-selected={tab === 'learn'} className={`btn ${tab === 'learn' ? 'btn-active' : 'btn-secondary'}`} onClick={() => setTab('learn')}>
          Learn Numbers (1–20)
        </button>
        <button type="button" role="tab" aria-selected={tab === 'count'} className={`btn ${tab === 'count' ? 'btn-active' : 'btn-secondary'}`} onClick={() => setTab('count')}>
          Count & Identify Quiz
        </button>
        <button type="button" role="tab" aria-selected={tab === 'math'} className={`btn ${tab === 'math' ? 'btn-active' : 'btn-secondary'}`} onClick={() => setTab('math')}>
          Addition & Subtraction
        </button>
      </div>

      {tab === 'learn' && (
        <div className="lesson-stage">
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <span className="badge badge-blue">Number {current.value} of 20</span>
            {completedSet.has(current.value) && (
              <span className="badge badge-green">
                <CheckCircle2 size={15} aria-hidden="true" /> Learned
              </span>
            )}
          </div>

          <div style={{ margin: '0.5rem 0' }}>
            <div className="big-letter" style={{ color: 'var(--accent-coral)' }}>
              {current.value}
            </div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              {current.word} — {current.value} {current.value === 1 ? current.itemName : current.itemPlural}
            </div>
          </div>

          <p style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--text-muted)' }}>
            Tap each picture below to count aloud ({countedIndices.length}/{current.value} counted):
          </p>

          <div className="counting-grid" aria-label={`Interactive counting area with ${current.value} ${current.itemPlural}`}>
            {Array.from({ length: current.value }).map((_, idx) => {
              const orderNum = countedIndices.indexOf(idx);
              const isCounted = orderNum !== -1;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`count-item ${isCounted ? 'is-counted' : ''}`}
                  onClick={() => toggleCountObject(idx)}
                  aria-label={isCounted ? `Counted number ${orderNum + 1}` : `Tap to count ${current.itemName}`}
                >
                  <span aria-hidden="true">{current.emoji}</span>
                  {isCounted && <span className="count-badge">{orderNum + 1}</span>}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.7rem', flexWrap: 'wrap', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
              <ChevronLeft size={20} aria-hidden="true" /> Previous
            </button>
            <button type="button" className="btn btn-primary" onClick={() => speech.speak(`${current.value}. ${current.word}. ${current.value} ${current.value === 1 ? current.itemName : current.itemPlural}.`)}>
              <Volume2 size={20} aria-hidden="true" /> Hear Number
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setCountedIndices([])}>
              <RotateCcw size={18} aria-hidden="true" /> Recount
            </button>
            <button
              type="button"
              className="btn btn-success"
              onClick={() => {
                onCompleteItem('numbers', current.value, 'Number Lesson', `Learned number ${current.value} (${current.word})`);
                speech.playChime('complete');
                speech.speak(`Well done! You learned number ${current.value}!`);
              }}
            >
              <CheckCircle2 size={20} aria-hidden="true" />
              {completedSet.has(current.value) ? 'Learned!' : 'Mark Learned'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setIndex((i) => Math.min(19, i + 1))} disabled={index === 19}>
              Next <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>

          <div className="quick-strip" role="navigation" aria-label="Jump to any number">
            {NUMBERS_DATA.map((num, idx) => (
              <button
                key={num.id}
                type="button"
                className={`quick-chip ${idx === index ? 'is-active' : ''} ${completedSet.has(num.value) ? 'is-done' : ''}`}
                onClick={() => setIndex(idx)}
                aria-label={`Number ${num.value}${completedSet.has(num.value) ? ', learned' : ''}`}
              >
                {num.value}
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'count' && (
        <div className="lesson-stage">
          <h2>How many {quizTarget.value === 1 ? quizTarget.itemName : quizTarget.itemPlural} do you see?</h2>
          <div className="counting-grid">
            {Array.from({ length: quizTarget.value }).map((_, idx) => (
              <div key={idx} className="count-item" style={{ cursor: 'default' }}>
                <span aria-hidden="true">{quizTarget.emoji}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-soft" onClick={() => speech.speak(`How many ${quizTarget.itemPlural} do you see?`)}>
              <Volume2 size={18} aria-hidden="true" /> Hear Question
            </button>
            <button type="button" className="btn btn-warning" onClick={() => setShowHint(true)}>
              <Lightbulb size={18} aria-hidden="true" /> Hint
            </button>
          </div>

          {showHint && (
            <div className="feedback-banner feedback-info" role="note">
              <span>Hint: Count carefully from 1 up to the last picture. The word starts with “{quizTarget.word[0]}”.</span>
            </div>
          )}

          <div className="quiz-grid" style={{ maxWidth: 680, margin: '1.25rem auto' }}>
            {quizChoices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                className={`quiz-option ${quizFeedback?.type === 'success' && choice.value === quizTarget.value ? 'is-correct' : ''} ${quizTried.includes(choice.id) ? 'is-try-again' : ''}`}
                onClick={() => handleCountAnswer(choice)}
              >
                <span style={{ fontSize: '2.8rem', lineHeight: 1 }}>{choice.value}</span>
                <span>{choice.word}</span>
              </button>
            ))}
          </div>

          {quizFeedback && (
            <div className={`feedback-banner ${quizFeedback.type === 'success' ? 'feedback-success' : 'feedback-gentle'}`} role="status">
              <span>{quizFeedback.text}</span>
            </div>
          )}

          <button type="button" className="btn btn-primary btn-lg" onClick={() => setupCountQuiz(difficulty)}>
            Next Counting Question <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      )}

      {tab === 'math' && (
        <div className="lesson-stage">
          <h2>
            {mathQ.op === '+' ? 'Addition Practice' : 'Subtraction Practice'}
          </h2>
          <div style={{ fontSize: 'clamp(2.4rem, 6vw, 3.8rem)', fontWeight: 900, color: 'var(--brand-primary)', margin: '0.5rem 0' }}>
            {mathQ.a} {mathQ.op} {mathQ.b} = ?
          </div>

          {/* Visual helper blocks */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap', margin: '1rem 0' }}>
            <div className="card card-soft-blue" style={{ padding: '0.85rem 1rem' }}>
              <div style={{ fontWeight: 800, marginBottom: '0.3rem' }}>{mathQ.a}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', maxWidth: 200, justifyContent: 'center', fontSize: '1.6rem' }}>
                {Array.from({ length: mathQ.a }).map((_, i) => (
                  <span key={i} aria-hidden="true" style={{ opacity: mathQ.op === '−' && i >= mathQ.a - mathQ.b ? 0.3 : 1, textDecoration: mathQ.op === '−' && i >= mathQ.a - mathQ.b ? 'line-through' : 'none' }}>
                    {mathQ.emoji}
                  </span>
                ))}
              </div>
            </div>

            {mathQ.op === '+' && (
              <>
                <span style={{ fontSize: '2.2rem', fontWeight: 900 }}>+</span>
                <div className="card card-soft-green" style={{ padding: '0.85rem 1rem' }}>
                  <div style={{ fontWeight: 800, marginBottom: '0.3rem' }}>{mathQ.b}</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', maxWidth: 200, justifyContent: 'center', fontSize: '1.6rem' }}>
                    {Array.from({ length: mathQ.b }).map((_, i) => (
                      <span key={i} aria-hidden="true">{mathQ.emoji}</span>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {mathQ.op === '−' && (
            <p style={{ fontSize: '0.94rem', color: 'var(--text-muted)' }}>
              Start with {mathQ.a}, then take away {mathQ.b} faded {mathQ.b === 1 ? 'star' : 'stars'}. Count how many bright stars remain!
            </p>
          )}

          <button
            type="button"
            className="btn btn-soft"
            onClick={() => speech.speak(`${mathQ.a} ${mathQ.op === '+' ? 'plus' : 'minus'} ${mathQ.b} equals how many?`)}
          >
            <Volume2 size={18} aria-hidden="true" /> Hear Problem
          </button>

          <div className="quiz-grid" style={{ maxWidth: 680, margin: '1.25rem auto' }}>
            {mathChoices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                className={`quiz-option ${mathFeedback?.type === 'success' && choice.value === mathQ.answer ? 'is-correct' : ''} ${mathTried.includes(choice.id) ? 'is-try-again' : ''}`}
                onClick={() => handleMathAnswer(choice)}
              >
                <span style={{ fontSize: '2.6rem', lineHeight: 1 }}>{choice.value}</span>
                <span>{choice.word}</span>
              </button>
            ))}
          </div>

          {mathFeedback && (
            <div className={`feedback-banner ${mathFeedback.type === 'success' ? 'feedback-success' : 'feedback-gentle'}`} role="status">
              <span>{mathFeedback.text}</span>
            </div>
          )}

          <button type="button" className="btn btn-primary btn-lg" onClick={() => setupMathQuiz(difficulty)}>
            New Math Problem <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
