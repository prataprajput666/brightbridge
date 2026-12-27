import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Volume2, CheckCircle2, Lightbulb, ChevronRight } from 'lucide-react';
import ModuleHeader from '../components/ModuleHeader';
import { ANIMALS_DATA, FRUITS_VEG_DATA } from '../data/animalsAndFruits';
import { buildQuizChoices, getChoiceCountForDifficulty } from '../utils/adaptive';

export default function AnimalsFruitsModule({
  type = 'animals', // 'animals' | 'fruits'
  progress,
  onCompleteItem,
  onRecordQuiz,
  onChangeDifficulty,
  onBack,
  speech,
}) {
  const isAnimals = type === 'animals';
  const allItems = isAnimals ? ANIMALS_DATA : FRUITS_VEG_DATA;

  const [tab, setTab] = useState('learn'); // 'learn' | 'quiz'
  const [filter, setFilter] = useState('all'); // for fruits/veg: 'all' | 'fruit' | 'vegetable'
  const [quizTarget, setQuizTarget] = useState(null);
  const [quizChoices, setQuizChoices] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [triedIds, setTriedIds] = useState([]);
  const [showHint, setShowHint] = useState(false);

  const difficulty = progress?.difficulty || 'easy';
  const completedSet = useMemo(() => new Set(progress?.completedItems || []), [progress]);

  const visibleItems = useMemo(() => {
    if (isAnimals || filter === 'all') return allItems;
    return allItems.filter((item) => item.category === filter);
  }, [allItems, filter, isAnimals]);

  useEffect(() => {
    setFilter('all');
    setTab('learn');
  }, [type]);

  const setupQuiz = useCallback((items, diff) => {
    const target = items[Math.floor(Math.random() * items.length)];
    const count = Math.min(items.length, getChoiceCountForDifficulty(diff));
    setQuizTarget(target);
    setQuizChoices(buildQuizChoices(items, target, count, (x) => x.id));
    setFeedback(null);
    setTriedIds([]);
    setShowHint(false);
  }, []);

  useEffect(() => {
    if (tab === 'quiz') {
      setupQuiz(allItems, difficulty);
    }
  }, [tab, allItems, difficulty, setupQuiz]);

  const handleAnswer = (choice) => {
    if (!quizTarget || feedback?.type === 'success') return;
    if (choice.id === quizTarget.id) {
      setFeedback({ type: 'success', text: `Yes! That is ${quizTarget.name}!` });
      speech.playChime('success');
      speech.speak(`Wonderful! That is ${quizTarget.name}. ${quizTarget.fact}`);
      onRecordQuiz(type, {
        isCorrect: true,
        itemId: quizTarget.id,
        activity: isAnimals ? 'Animal Quiz' : 'Fruits & Vegetables Quiz',
        details: `Identified ${quizTarget.name}`,
      });
    } else {
      setTriedIds((prev) => (prev.includes(choice.id) ? prev : [...prev, choice.id]));
      setFeedback({ type: 'gentle', text: `Good try! That is ${choice.name}. Let us try again to find ${quizTarget.name}.` });
      setShowHint(true);
      speech.playChime('retry');
      speech.speak(`Good try! That is ${choice.name}. Try again to find ${quizTarget.name}.`);
      onRecordQuiz(type, {
        isCorrect: false,
        itemId: null,
        activity: isAnimals ? 'Animal Quiz' : 'Fruits & Vegetables Quiz',
        details: `Practised identifying ${quizTarget.name}`,
      });
    }
  };

  return (
    <div>
      <ModuleHeader
        title={isAnimals ? 'Animals Learning' : 'Fruits and Vegetables'}
        subtitle={`${completedSet.size} of ${allItems.length} items explored`}
        moduleId={type}
        progress={progress}
        onBack={onBack}
        onChangeDifficulty={(diff) => onChangeDifficulty(type, diff)}
        onReadInstructions={() =>
          speech.speak(
            tab === 'learn'
              ? isAnimals
                ? 'Tap any animal card to hear its name, sound, and a friendly fact.'
                : 'Tap any fruit or vegetable card to learn its name, colour, shape, and a healthy fact.'
              : `Find ${quizTarget?.name}. Tap Hear Clue or Hint anytime.`
          )
        }
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div className="tab-row" style={{ marginBottom: 0 }}>
          <button type="button" className={`btn btn-sm ${tab === 'learn' ? 'btn-active' : 'btn-secondary'}`} onClick={() => setTab('learn')}>
            Explore Cards
          </button>
          <button type="button" className={`btn btn-sm ${tab === 'quiz' ? 'btn-active' : 'btn-secondary'}`} onClick={() => setTab('quiz')}>
            Identification Quiz
          </button>
        </div>

        {!isAnimals && tab === 'learn' && (
          <div className="tab-row" style={{ marginBottom: 0 }}>
            {[
              { id: 'all', label: 'All (12)' },
              { id: 'fruit', label: 'Fruits (6)' },
              { id: 'vegetable', label: 'Vegetables (6)' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`btn btn-sm ${filter === f.id ? 'btn-active' : 'btn-secondary'}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === 'learn' ? (
        <div className="module-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(235px, 1fr))' }}>
          {visibleItems.map((item) => {
            const done = completedSet.has(item.id);
            const description = isAnimals
              ? `${item.name}. Sound: ${item.sound}. Home: ${item.habitat}. ${item.fact}`
              : `${item.name}. It is a ${item.category}. Colour: ${item.colourLabel}. Shape: ${item.shapeLabel}. ${item.fact}`;
            return (
              <div
                key={item.id}
                className={`card ${done ? 'card-soft-green' : ''}`}
                style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.6rem' }}
              >
                <div>
                  {!isAnimals && (
                    <span className={`badge ${item.category === 'fruit' ? 'badge-amber' : 'badge-green'}`} style={{ marginBottom: '0.35rem' }}>
                      {item.category === 'fruit' ? 'Fruit' : 'Vegetable'}
                    </span>
                  )}
                  <div className="big-emoji" role="img" aria-label={item.name} style={{ fontSize: '3.8rem' }}>
                    {item.emoji}
                  </div>
                  <h2 style={{ fontSize: '1.35rem', margin: '0.25rem 0' }}>{item.name}</h2>
                  {isAnimals ? (
                    <p style={{ fontSize: '0.88rem', margin: '0 0 0.3rem 0', fontWeight: 700 }}>
                      Sound: “{item.sound}” • {item.habitat}
                    </p>
                  ) : (
                    <p style={{ fontSize: '0.88rem', margin: '0 0 0.3rem 0', fontWeight: 700 }}>
                      {item.colourLabel} • {item.shapeLabel}
                    </p>
                  )}
                  <p style={{ fontSize: '0.88rem', margin: 0 }}>{item.fact}</p>
                </div>

                <div style={{ display: 'flex', gap: '0.45rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => speech.speak(description)}
                    aria-label={`Read aloud about ${item.name}`}
                  >
                    <Volume2 size={16} aria-hidden="true" /> Hear
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${done ? 'btn-success' : 'btn-secondary'}`}
                    onClick={() => {
                      onCompleteItem(type, item.id, isAnimals ? 'Animal Lesson' : 'Fruits & Veg Lesson', `Learned about ${item.name}`);
                      speech.playChime('complete');
                      speech.speak(`Great job learning about ${item.name}!`);
                    }}
                  >
                    <CheckCircle2 size={16} aria-hidden="true" /> {done ? 'Learned' : 'Mark Done'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        quizTarget && (
          <div className="lesson-stage">
            <h2>
              Which one is the <strong>{quizTarget.name}</strong>?
            </h2>
            <p>
              {isAnimals
                ? `Clue: It says “${quizTarget.sound}” and lives in: ${quizTarget.habitat}.`
                : `Clue: It is a ${quizTarget.category} (${quizTarget.colourLabel}, ${quizTarget.shapeLabel}).`}
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-soft"
                onClick={() =>
                  speech.speak(
                    isAnimals
                      ? `Find the ${quizTarget.name}. It says ${quizTarget.sound}.`
                      : `Find the ${quizTarget.name}. It is a ${quizTarget.colourLabel} ${quizTarget.category}.`
                  )
                }
              >
                <Volume2 size={18} aria-hidden="true" /> Hear Clue
              </button>
              <button type="button" className="btn btn-warning" onClick={() => setShowHint(true)}>
                <Lightbulb size={18} aria-hidden="true" /> Hint
              </button>
            </div>

            {showHint && (
              <div className="feedback-banner feedback-info" role="note">
                <span>Hint: {quizTarget.fact}</span>
              </div>
            )}

            <div className="quiz-grid" style={{ maxWidth: 700, margin: '1.25rem auto' }}>
              {quizChoices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  className={`quiz-option ${feedback?.type === 'success' && choice.id === quizTarget.id ? 'is-correct' : ''} ${triedIds.includes(choice.id) ? 'is-try-again' : ''}`}
                  onClick={() => handleAnswer(choice)}
                >
                  <span style={{ fontSize: '3.2rem' }} aria-hidden="true">{choice.emoji}</span>
                  <span>{choice.name}</span>
                </button>
              ))}
            </div>

            {feedback && (
              <div className={`feedback-banner ${feedback.type === 'success' ? 'feedback-success' : 'feedback-gentle'}`} role="status">
                <span>{feedback.text}</span>
              </div>
            )}

            <button type="button" className="btn btn-primary btn-lg" onClick={() => setupQuiz(allItems, difficulty)}>
              Next Question <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>
        )
      )}
    </div>
  );
}
