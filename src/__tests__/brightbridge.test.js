import { describe, it, expect } from 'vitest';
import {
  STORAGE_KEY,
  buildProgressCsv,
  createDefaultStudent,
  createDemoState,
  createEmptyModuleProgress,
  escapeCsvCell,
  loadState,
  saveState,
  validateAndMigrateState,
} from '../utils/storage';
import {
  MODULE_LABELS,
  MODULE_TOTALS,
  buildQuizChoices,
  evaluateAdaptiveRecommendation,
  getAccuracy,
  getChoiceCountForDifficulty,
  getModuleCompletionPercent,
  getOverallCompletionPercent,
  getRecentAccuracy,
  getSuggestedPracticeTopics,
  isSequenceCorrect,
  recordAttemptUpdate,
  recordLessonCompletionUpdate,
  validateProfileInput,
} from '../utils/adaptive';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

describe('Adaptive Learning & Scoring Utilities', () => {
  it('calculates overall and recent accuracy safely', () => {
    expect(getAccuracy(null)).toBe(0);
    expect(getAccuracy({ correct: 0, attempts: 0 })).toBe(0);
    expect(getAccuracy({ correct: 3, attempts: 4 })).toBe(75);
    expect(getRecentAccuracy({ recentResults: [] })).toBe(null);
    expect(getRecentAccuracy({ recentResults: [true, true, false, true] })).toBe(75);
  });

  it('calculates module completion percentage capped at 100%', () => {
    expect(getModuleCompletionPercent('colours', { completedItems: ['red', 'blue', 'green'] })).toBe(50);
    expect(getModuleCompletionPercent('shapes', { completedItems: ['a', 'b', 'c', 'd', 'e', 'f'] })).toBe(100);
  });

  it('updates attempts and keeps recentResults capped at 10', () => {
    let p = createEmptyModuleProgress('easy');
    for (let i = 0; i < 12; i += 1) {
      p = recordAttemptUpdate(p, { isCorrect: i % 2 === 0, itemId: `item-${i}` });
    }
    expect(p.attempts).toBe(12);
    expect(p.correct).toBe(6);
    expect(p.incorrect).toBe(6);
    expect(p.recentResults.length).toBe(10);
  });

  it('avoids duplicate lesson completion stars', () => {
    const start = createEmptyModuleProgress('easy');
    const first = recordLessonCompletionUpdate(start, 'A');
    expect(first.isNew).toBe(true);
    expect(first.progress.completedItems).toEqual(['A']);

    const second = recordLessonCompletionUpdate(first.progress, 'A');
    expect(second.isNew).toBe(false);
    expect(second.progress.completedItems).toEqual(['A']);
  });

  it('suggests easier difficulty and extra hints when recent accuracy < 60%', () => {
    const p = {
      ...createEmptyModuleProgress('medium'),
      recentResults: [false, false, true, false],
      teacherOverride: false,
    };
    const rec = evaluateAdaptiveRecommendation('alphabet', p);
    expect(rec.status).toBe('ease');
    expect(rec.suggestedDifficulty).toBe('easy');
    expect(rec.showExtraHints).toBe(true);
    expect(rec.needsPractice).toBe(true);
  });

  it('suggests next difficulty when consistently accurate (>= 85% over >= 4 attempts)', () => {
    const p = {
      ...createEmptyModuleProgress('easy'),
      recentResults: [true, true, true, true, true],
      teacherOverride: false,
    };
    const rec = evaluateAdaptiveRecommendation('numbers', p);
    expect(rec.status).toBe('advance');
    expect(rec.suggestedDifficulty).toBe('medium');
  });

  it('respects teacher override lock on difficulty', () => {
    const p = {
      ...createEmptyModuleProgress('hard'),
      recentResults: [false, false, false, false],
      teacherOverride: true,
    };
    const rec = evaluateAdaptiveRecommendation('shapes', p);
    expect(rec.status).toBe('override');
    expect(rec.suggestedDifficulty).toBe('hard');
    expect(rec.showExtraHints).toBe(true);
  });

  it('builds quiz choices containing the target with correct count per difficulty', () => {
    expect(getChoiceCountForDifficulty('easy')).toBe(2);
    expect(getChoiceCountForDifficulty('medium')).toBe(3);
    expect(getChoiceCountForDifficulty('hard')).toBe(4);

    const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }, { id: 'e' }];
    const choices = buildQuizChoices(items, items[2], 3, (x) => x.id, () => 0.42);
    expect(choices.length).toBe(3);
    expect(choices.some((c) => c.id === 'c')).toBe(true);
  });

  it('checks sequence correctness accurately', () => {
    expect(isSequenceCorrect(['1', '2', '3'], ['1', '2', '3'])).toBe(true);
    expect(isSequenceCorrect(['1', '3', '2'], ['1', '2', '3'])).toBe(false);
    expect(isSequenceCorrect(['1', '2'], ['1', '2', '3'])).toBe(false);
  });

  it('validates student profile form inputs safely', () => {
    const existing = [createDefaultStudent({ id: '1', name: 'Aarav' })];
    expect(validateProfileInput('', 'Group A', existing).valid).toBe(false);
    expect(validateProfileInput('A', 'Group A', existing).valid).toBe(false);
    expect(validateProfileInput('aarav', 'Group A', existing).valid).toBe(false);
    expect(validateProfileInput('aarav', 'Group A', existing, '1').valid).toBe(true);
    expect(validateProfileInput('Priya', 'Morning Class', existing).valid).toBe(true);
  });

  it('ranks suggested practice topics with struggling modules first', () => {
    const student = createDemoState().students[1]; // Maya (alphabet has 50% recent accuracy)
    const topics = getSuggestedPracticeTopics(student);
    expect(topics.length).toBeGreaterThan(0);
    expect(topics[0].moduleId).toBe('alphabet');
  });

  it('calculates overall student completion correctly', () => {
    const blank = createDefaultStudent({ id: 'x', name: 'Test' });
    expect(getOverallCompletionPercent(blank)).toBe(0);
  });
});

describe('LocalStorage Safety & CSV Export', () => {
  it('seeds demonstration profiles when storage is empty', () => {
    const storage = createMemoryStorage();
    const { state, recovered } = loadState(storage);
    expect(recovered).toBe(false);
    expect(state.students.length).toBe(3);
    expect(storage.getItem(STORAGE_KEY)).toBeTruthy();
  });

  it('recovers gracefully from corrupted JSON in LocalStorage', () => {
    const storage = createMemoryStorage({ [STORAGE_KEY]: '{not-valid-json!!!' });
    const { state, recovered, error } = loadState(storage);
    expect(recovered).toBe(true);
    expect(error).toBeTruthy();
    expect(state.students.length).toBeGreaterThan(0);
  });

  it('recovers gracefully from invalid schema shape', () => {
    const storage = createMemoryStorage({ [STORAGE_KEY]: JSON.stringify({ students: [] }) });
    const { state, recovered } = loadState(storage);
    expect(recovered).toBe(true);
    expect(state.students.length).toBe(3);
  });

  it('persists and reloads valid state faithfully', () => {
    const storage = createMemoryStorage();
    const demo = createDemoState();
    demo.students[0].name = 'Kiran';
    expect(saveState(demo, storage)).toBe(true);

    const loaded = loadState(storage);
    expect(loaded.recovered).toBe(false);
    expect(loaded.state.students[0].name).toBe('Kiran');
    expect(validateAndMigrateState(loaded.state)).not.toBeNull();
  });

  it('escapes CSV cells and builds valid progress report CSV', () => {
    expect(escapeCsvCell('Simple')).toBe('Simple');
    expect(escapeCsvCell('Hello, "World"')).toBe('"Hello, ""World"""');

    const student = createDemoState().students[0];
    const csv = buildProgressCsv(student, MODULE_TOTALS, MODULE_LABELS);
    const lines = csv.split('\n');
    expect(lines.length).toBe(1 + Object.keys(MODULE_TOTALS).length);
    expect(lines[0]).toContain('Student Name');
    expect(lines[1]).toContain('Aarav');
  });
});
