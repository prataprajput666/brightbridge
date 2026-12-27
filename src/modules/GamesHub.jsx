import React, { useCallback, useEffect, useState } from 'react';
import {
  Gamepad2,
  Hash,
  BookOpen,
  Shapes,
  PawPrint,
  ListOrdered,
  Volume2,
  Lightbulb,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import ModuleHeader from '../components/ModuleHeader';
import ShapeSvg from '../components/ShapeSvg';
import { ALPHABET_DATA } from '../data/alphabet';
import { NUMBERS_DATA } from '../data/numbers';
import { SHAPES_DATA } from '../data/coloursAndShapes';
import { ANIMALS_DATA } from '../data/animalsAndFruits';
import { DAILY_SKILLS_DATA } from '../data/dailySkills';
import {
  buildQuizChoices,
  getChoiceCountForDifficulty,
  isSequenceCorrect,
  shuffleArray,
} from '../utils/adaptive';

const GAMES_LIST = [
  { id: 'memory', title: 'Memory Card Matching', desc: 'Flip cards to find matching friendly pairs.', icon: Gamepad2, bgClass: 'card-soft-blue', color: '#2667A8' },
  { id: 'num-match', title: 'Match Numbers & Quantities', desc: 'Count the pictures and match the right number.', icon: Hash, bgClass: 'card-soft-peach', color: '#A63D28' },
  { id: 'letter-find', title: 'Identify the Correct Letter', desc: 'Find the letter that starts the picture word.', icon: BookOpen, bgClass: 'card-soft-purple', color: '#543E91' },
  { id: 'shape-match', title: 'Match Shapes', desc: 'Match the shape outline to its name.', icon: Shapes, bgClass: 'card-soft-teal', color: '#17696D' },
  { id: 'animal-find', title: 'Identify Animals', desc: 'Listen to the sound clue and pick the animal.', icon: PawPrint, bgClass: 'card-soft-yellow', color: '#8A5A00' },
  { id: 'daily-seq', title: 'Daily Activity Sequence', desc: 'Put everyday activities in the right order.', icon: ListOrdered, bgClass: 'card-soft-green', color: '#1F7A56' },
];

const MEMORY_POOL = [
  { id: 'apple', emoji: '🍎', label: 'Apple' },
  { id: 'star', emoji: '⭐', label: 'Star' },
  { id: 'cat', emoji: '🐱', label: 'Cat' },
  { id: 'sun', emoji: '☀️', label: 'Sun' },
  { id: 'flower', emoji: '🌸', label: 'Flower' },
  { id: 'ball', emoji: '⚽', label: 'Ball' },
];

function buildMemoryDeck(diff) {
  const pairCount = diff === 'easy' ? 3 : diff === 'medium' ? 4 : 6;
  const chosen = MEMORY_POOL.slice(0, pairCount);
  const deck = chosen.flatMap((item) => [
    { uid: `${item.id}-a`, pairId: item.id, emoji: item.emoji, label: item.label },
    { uid: `${item.id}-b`, pairId: item.id, emoji: item.emoji, label: item.label },
  ]);
  return shuffleArray(deck);
}

export default function GamesHub({
  progress,
  onRecordQuiz,
  onChangeDifficulty,
  onBack,
  speech,
}) {
  const [activeGame, setActiveGame] = useState('memory');
  const difficulty = progress?.difficulty || 'easy';
  const completedSet = new Set(progress?.completedItems || []);

  // 1. Memory Game state
  const [deck, setDeck] = useState(() => buildMemoryDeck(difficulty));
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [memoryHint, setMemoryHint] = useState(null);
  const [memoryFeedback, setMemoryFeedback] = useState('');

  // Shared quiz game state (games 2–5)
  const [round, setRound] = useState({ target: null, choices: [] });
  const [quizFeedback, setQuizFeedback] = useState(null);
  const [triedIds, setTriedIds] = useState([]);
  const [showHint, setShowHint] = useState(false);

  // 6. Sequence game state
  const [seqSkill, setSeqSkill] = useState(DAILY_SKILLS_DATA[0]);
  const [seqOrder, setSeqOrder] = useState([]);
  const [seqFeedback, setSeqFeedback] = useState(null);

  const resetMemory = useCallback((diff) => {
    setDeck(buildMemoryDeck(diff));
    setFlipped([]);
    setMatched([]);
    setMemoryHint(null);
    setMemoryFeedback('');
  }, []);

  const setupRound = useCallback((gameId, diff) => {
    const count = getChoiceCountForDifficulty(diff);
    setQuizFeedback(null);
    setTriedIds([]);
    setShowHint(false);

    if (gameId === 'num-match') {
      const pool = NUMBERS_DATA.slice(0, diff === 'easy' ? 5 : diff === 'medium' ? 10 : 15);
      const target = pool[Math.floor(Math.random() * pool.length)];
      setRound({ target, choices: buildQuizChoices(pool, target, count, (x) => x.id) });
    } else if (gameId === 'letter-find') {
      const target = ALPHABET_DATA[Math.floor(Math.random() * ALPHABET_DATA.length)];
      setRound({ target, choices: buildQuizChoices(ALPHABET_DATA, target, count, (x) => x.id) });
    } else if (gameId === 'shape-match') {
      const target = SHAPES_DATA[Math.floor(Math.random() * SHAPES_DATA.length)];
      setRound({ target, choices: buildQuizChoices(SHAPES_DATA, target, Math.min(SHAPES_DATA.length, count), (x) => x.id) });
    } else if (gameId === 'animal-find') {
      const target = ANIMALS_DATA[Math.floor(Math.random() * ANIMALS_DATA.length)];
      setRound({ target, choices: buildQuizChoices(ANIMALS_DATA, target, count, (x) => x.id) });
    } else if (gameId === 'daily-seq') {
      const skill = DAILY_SKILLS_DATA[Math.floor(Math.random() * DAILY_SKILLS_DATA.length)];
      const shuffled = shuffleArray(skill.steps);
      if (isSequenceCorrect(shuffled.map((s) => s.id), skill.steps.map((s) => s.id)) && shuffled.length > 1) {
        [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
      }
      setSeqSkill(skill);
      setSeqOrder(shuffled);
      setSeqFeedback(null);
    }
  }, []);

  useEffect(() => {
    if (activeGame === 'memory') {
      resetMemory(difficulty);
    } else {
      setupRound(activeGame, difficulty);
    }
  }, [activeGame, difficulty, resetMemory, setupRound]);

  // Memory card click
  const handleCardFlip = (card) => {
    if (matched.includes(card.pairId) || flipped.includes(card.uid) || flipped.length === 2) return;
    const nextFlipped = [...flipped, card.uid];
    setFlipped(nextFlipped);
    setMemoryHint(null);
    speech.speak(card.label);

    if (nextFlipped.length === 2) {
      const [first, second] = nextFlipped.map((uid) => deck.find((c) => c.uid === uid));
      if (first && second && first.pairId === second.pairId) {
        const nextMatched = [...matched, first.pairId];
        setMatched(nextMatched);
        setFlipped([]);
        speech.playChime('success');
        if (nextMatched.length === deck.length / 2) {
          setMemoryFeedback('Hurray! You matched every single pair!');
          onRecordQuiz('games', {
            isCorrect: true,
            itemId: 'memory',
            activity: 'Memory Card Matching',
            details: `Matched all ${nextMatched.length} pairs`,
          });
        } else {
          setMemoryFeedback(`Great match! You found the ${first.label} pair!`);
        }
      } else {
        setMemoryFeedback('Not a match yet — remember where they are and try again!');
        setTimeout(() => setFlipped([]), 900);
      }
    }
  };

  const showMemoryHint = () => {
    const unmatched = deck.find((c) => !matched.includes(c.pairId));
    if (!unmatched) return;
    setMemoryHint(unmatched.pairId);
    speech.speak(`Try finding the two ${unmatched.label} cards glowing gently.`);
  };

  // Shared quiz click handler
  const handleGameAnswer = (choice) => {
    if (!round.target || quizFeedback?.type === 'success') return;
    if (choice.id === round.target.id) {
      const label = round.target.name || round.target.word || round.target.letter;
      setQuizFeedback({ type: 'success', text: `Wonderful job! You picked ${label}!` });
      speech.playChime('success');
      speech.speak(`Wonderful job! That is ${label}!`);
      onRecordQuiz('games', {
        isCorrect: true,
        itemId: activeGame,
        activity: GAMES_LIST.find((g) => g.id === activeGame)?.title || 'Game',
        details: `Correct match: ${label}`,
      });
    } else {
      setTriedIds((prev) => (prev.includes(choice.id) ? prev : [...prev, choice.id]));
      setQuizFeedback({ type: 'gentle', text: 'Nice try! Use the Hint button if you like, and try again.' });
      setShowHint(true);
      speech.playChime('retry');
      speech.speak('Nice try! Take your time and try again.');
      onRecordQuiz('games', {
        isCorrect: false,
        itemId: null,
        activity: GAMES_LIST.find((g) => g.id === activeGame)?.title || 'Game',
        details: 'Practised game round',
      });
    }
  };

  const moveSeqItem = (idx, dir) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= seqOrder.length) return;
    const copy = [...seqOrder];
    [copy[idx], copy[targetIdx]] = [copy[targetIdx], copy[idx]];
    setSeqOrder(copy);
    setSeqFeedback(null);
  };

  const checkSequenceGame = () => {
    if (isSequenceCorrect(seqOrder.map((s) => s.id), seqSkill.steps.map((s) => s.id))) {
      setSeqFeedback({ type: 'success', text: `Awesome! All steps for "${seqSkill.title}" are in order!` });
      speech.playChime('complete');
      speech.speak(`Awesome! All steps for ${seqSkill.title} are in order!`);
      onRecordQuiz('games', {
        isCorrect: true,
        itemId: 'daily-seq',
        activity: 'Daily Activity Sequence Game',
        details: `Ordered ${seqSkill.title}`,
      });
    } else {
      setSeqFeedback({ type: 'gentle', text: 'Almost there! Check which step comes first and try moving them.' });
      speech.playChime('retry');
      onRecordQuiz('games', {
        isCorrect: false,
        itemId: null,
        activity: 'Daily Activity Sequence Game',
        details: `Practised ${seqSkill.title}`,
      });
    }
  };

  const currentMeta = GAMES_LIST.find((g) => g.id === activeGame);

  return (
    <div>
      <ModuleHeader
        title="Interactive Educational Games"
        subtitle={`${completedSet.size} of 6 games won • No timers, unlimited retries`}
        moduleId="games"
        progress={progress}
        onBack={onBack}
        onChangeDifficulty={onChangeDifficulty}
        onReadInstructions={() =>
          speech.speak(`${currentMeta?.title}. ${currentMeta?.desc} Take your time and use Hint whenever you want.`)
        }
      />

      {/* Game Selector Grid */}
      <div className="quick-strip" style={{ justifyContent: 'flex-start', marginTop: 0, marginBottom: '1.25rem' }} role="tablist" aria-label="Choose a game">
        {GAMES_LIST.map((g) => {
          const Icon = g.icon;
          return (
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={activeGame === g.id}
              className={`btn btn-sm ${activeGame === g.id ? 'btn-active' : 'btn-secondary'}`}
              onClick={() => setActiveGame(g.id)}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{g.title}</span>
              {completedSet.has(g.id) && <CheckCircle2 size={15} aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {/* GAME 1: MEMORY */}
      {activeGame === 'memory' && (
        <div className="lesson-stage">
          <h2>Memory Card Matching</h2>
          <p>Tap two cards to reveal them and find all matching pairs ({matched.length}/{deck.length / 2} matched).</p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-warning" onClick={showMemoryHint}>
              <Lightbulb size={18} aria-hidden="true" /> Hint
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => resetMemory(difficulty)}>
              <RotateCcw size={18} aria-hidden="true" /> Restart Game
            </button>
          </div>

          <div className="memory-grid">
            {deck.map((card) => {
              const isMatched = matched.includes(card.pairId);
              const isOpen = isMatched || flipped.includes(card.uid);
              const isHinted = memoryHint === card.pairId && !isMatched;
              return (
                <button
                  key={card.uid}
                  type="button"
                  className={`memory-card ${isOpen ? 'is-flipped' : ''} ${isMatched ? 'is-matched' : ''}`}
                  style={isHinted ? { borderColor: '#d97706', borderWidth: 4 } : undefined}
                  onClick={() => handleCardFlip(card)}
                  aria-label={isOpen ? `${card.label} card${isMatched ? ', matched' : ''}` : 'Hidden card, tap to flip'}
                >
                  {isOpen ? (
                    <>
                      <span style={{ fontSize: '2.5rem' }} aria-hidden="true">{card.emoji}</span>
                      <span style={{ fontSize: '0.9rem' }}>{card.label}</span>
                    </>
                  ) : (
                    <span style={{ fontSize: '2rem', color: 'var(--brand-primary)' }} aria-hidden="true">?</span>
                  )}
                </button>
              );
            })}
          </div>

          {memoryFeedback && (
            <div className={`feedback-banner ${matched.length === deck.length / 2 ? 'feedback-success' : 'feedback-info'}`} role="status">
              <span>{memoryFeedback}</span>
            </div>
          )}
        </div>
      )}

      {/* GAME 2: NUMBERS & QUANTITIES */}
      {activeGame === 'num-match' && round.target && (
        <div className="lesson-stage">
          <h2>Match Numbers with Quantities</h2>
          <p>Count the pictures below and tap the matching number.</p>
          <div className="counting-grid">
            {Array.from({ length: round.target.value }).map((_, idx) => (
              <div key={idx} className="count-item" style={{ cursor: 'default' }}>
                <span aria-hidden="true">{round.target.emoji}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-soft" onClick={() => speech.speak(`Count the ${round.target.itemPlural} and pick the right number.`)}>
              <Volume2 size={18} aria-hidden="true" /> Hear Prompt
            </button>
            <button type="button" className="btn btn-warning" onClick={() => setShowHint(true)}>
              <Lightbulb size={18} aria-hidden="true" /> Hint
            </button>
          </div>
          {showHint && (
            <div className="feedback-banner feedback-info">
              <span>Hint: The word for this number starts with “{round.target.word[0]}”.</span>
            </div>
          )}
          <div className="quiz-grid" style={{ maxWidth: 680, margin: '1.25rem auto' }}>
            {round.choices.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`quiz-option ${quizFeedback?.type === 'success' && c.id === round.target.id ? 'is-correct' : ''} ${triedIds.includes(c.id) ? 'is-try-again' : ''}`}
                onClick={() => handleGameAnswer(c)}
              >
                <span style={{ fontSize: '2.6rem' }}>{c.value}</span>
                <span>{c.word}</span>
              </button>
            ))}
          </div>
          {quizFeedback && (
            <div className={`feedback-banner ${quizFeedback.type === 'success' ? 'feedback-success' : 'feedback-gentle'}`} role="status">
              <span>{quizFeedback.text}</span>
            </div>
          )}
          <button type="button" className="btn btn-primary btn-lg" onClick={() => setupRound('num-match', difficulty)}>
            Next Round <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* GAME 3: LETTER FIND */}
      {activeGame === 'letter-find' && round.target && (
        <div className="lesson-stage">
          <h2>Identify the Correct Letter</h2>
          <p>Which letter starts the word <strong>{round.target.word}</strong>?</p>
          <div className="big-emoji" role="img" aria-label={round.target.word}>{round.target.emoji}</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
            <button type="button" className="btn btn-soft" onClick={() => speech.speak(`Which letter starts the word ${round.target.word}?`)}>
              <Volume2 size={18} aria-hidden="true" /> Hear Prompt
            </button>
            <button type="button" className="btn btn-warning" onClick={() => setShowHint(true)}>
              <Lightbulb size={18} aria-hidden="true" /> Hint
            </button>
          </div>
          {showHint && (
            <div className="feedback-banner feedback-info">
              <span>Hint: {round.target.hint}</span>
            </div>
          )}
          <div className="quiz-grid" style={{ maxWidth: 680, margin: '1.25rem auto' }}>
            {round.choices.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`quiz-option ${quizFeedback?.type === 'success' && c.id === round.target.id ? 'is-correct' : ''} ${triedIds.includes(c.id) ? 'is-try-again' : ''}`}
                onClick={() => handleGameAnswer(c)}
              >
                <span style={{ fontSize: '3rem' }}>{c.letter}</span>
                <span>{c.lowercase}</span>
              </button>
            ))}
          </div>
          {quizFeedback && (
            <div className={`feedback-banner ${quizFeedback.type === 'success' ? 'feedback-success' : 'feedback-gentle'}`} role="status">
              <span>{quizFeedback.text}</span>
            </div>
          )}
          <button type="button" className="btn btn-primary btn-lg" onClick={() => setupRound('letter-find', difficulty)}>
            Next Round <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* GAME 4: SHAPE MATCH */}
      {activeGame === 'shape-match' && round.target && (
        <div className="lesson-stage">
          <h2>Match Shapes</h2>
          <p>Find the shape that matches this picture:</p>
          <div style={{ margin: '0.75rem 0' }}>
            <ShapeSvg shapeId={round.target.id} size={130} fill={round.target.fill} stroke={round.target.stroke} label="Target shape" />
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-soft" onClick={() => speech.speak(`Which name matches this shape? It has ${round.target.sides}.`)}>
              <Volume2 size={18} aria-hidden="true" /> Hear Clue
            </button>
            <button type="button" className="btn btn-warning" onClick={() => setShowHint(true)}>
              <Lightbulb size={18} aria-hidden="true" /> Hint
            </button>
          </div>
          {showHint && (
            <div className="feedback-banner feedback-info">
              <span>Hint: {round.target.sides}. Example: {round.target.examples[0].name}.</span>
            </div>
          )}
          <div className="quiz-grid" style={{ maxWidth: 680, margin: '1.25rem auto' }}>
            {round.choices.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`quiz-option ${quizFeedback?.type === 'success' && c.id === round.target.id ? 'is-correct' : ''} ${triedIds.includes(c.id) ? 'is-try-again' : ''}`}
                onClick={() => handleGameAnswer(c)}
              >
                <span style={{ fontSize: '1.5rem' }}>{c.name}</span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{c.sides}</span>
              </button>
            ))}
          </div>
          {quizFeedback && (
            <div className={`feedback-banner ${quizFeedback.type === 'success' ? 'feedback-success' : 'feedback-gentle'}`} role="status">
              <span>{quizFeedback.text}</span>
            </div>
          )}
          <button type="button" className="btn btn-primary btn-lg" onClick={() => setupRound('shape-match', difficulty)}>
            Next Round <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* GAME 5: ANIMAL IDENTIFY */}
      {activeGame === 'animal-find' && round.target && (
        <div className="lesson-stage">
          <h2>Identify Animals</h2>
          <p style={{ fontSize: '1.15rem', fontWeight: 700 }}>
            Which animal makes the sound “{round.target.sound}”?
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-soft" onClick={() => speech.speak(`Which animal says ${round.target.sound}?`)}>
              <Volume2 size={18} aria-hidden="true" /> Hear Sound Clue
            </button>
            <button type="button" className="btn btn-warning" onClick={() => setShowHint(true)}>
              <Lightbulb size={18} aria-hidden="true" /> Hint
            </button>
          </div>
          {showHint && (
            <div className="feedback-banner feedback-info">
              <span>Hint: It lives in: {round.target.habitat}. {round.target.fact}</span>
            </div>
          )}
          <div className="quiz-grid" style={{ maxWidth: 680, margin: '1.25rem auto' }}>
            {round.choices.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`quiz-option ${quizFeedback?.type === 'success' && c.id === round.target.id ? 'is-correct' : ''} ${triedIds.includes(c.id) ? 'is-try-again' : ''}`}
                onClick={() => handleGameAnswer(c)}
              >
                <span style={{ fontSize: '3.2rem' }} aria-hidden="true">{c.emoji}</span>
                <span>{c.name}</span>
              </button>
            ))}
          </div>
          {quizFeedback && (
            <div className={`feedback-banner ${quizFeedback.type === 'success' ? 'feedback-success' : 'feedback-gentle'}`} role="status">
              <span>{quizFeedback.text}</span>
            </div>
          )}
          <button type="button" className="btn btn-primary btn-lg" onClick={() => setupRound('animal-find', difficulty)}>
            Next Round <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* GAME 6: DAILY ACTIVITY SEQUENCE */}
      {activeGame === 'daily-seq' && (
        <div className="lesson-stage">
          <h2>Arrange Daily Activities: {seqSkill.title}</h2>
          <p>Move the steps with the Up and Down buttons to put them in the right order.</p>

          <div className="sequence-list">
            {seqOrder.map((step, idx) => (
              <div key={step.id} className={`sequence-row ${seqFeedback?.type === 'success' ? 'is-correct' : ''}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', flex: 1 }}>
                  <span className="badge badge-blue">#{idx + 1}</span>
                  <span style={{ fontSize: '2rem' }} aria-hidden="true">{step.emoji}</span>
                  <div>
                    <strong>{step.title}</strong>
                    <span style={{ display: 'block', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{step.text}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button type="button" className="btn btn-secondary btn-sm btn-icon" onClick={() => moveSeqItem(idx, -1)} disabled={idx === 0} aria-label={`Move ${step.title} up`}>
                    <ArrowUp size={18} aria-hidden="true" />
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm btn-icon" onClick={() => moveSeqItem(idx, 1)} disabled={idx === seqOrder.length - 1} aria-label={`Move ${step.title} down`}>
                    <ArrowDown size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {seqFeedback && (
            <div className={`feedback-banner ${seqFeedback.type === 'success' ? 'feedback-success' : 'feedback-gentle'}`} role="status">
              <span>{seqFeedback.text}</span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setupRound('daily-seq', difficulty)}>
              <RotateCcw size={18} aria-hidden="true" /> New Activity
            </button>
            <button type="button" className="btn btn-success btn-lg" onClick={checkSequenceGame}>
              <CheckCircle2 size={20} aria-hidden="true" /> Check Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
