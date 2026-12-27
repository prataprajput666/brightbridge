// Pure rule-based adaptive learning engine, scoring, and quiz helpers.
// Note: Educational pacing helper only — never makes diagnoses or clinical claims.

export const MODULE_TOTALS = {
  alphabet: 26,
  numbers: 20,
  colours: 6,
  shapes: 5,
  animals: 12,
  fruits: 12,
  'daily-skills': 7,
  games: 6,
};

export const MODULE_LABELS = {
  alphabet: 'Alphabet Learning',
  numbers: 'Number Learning',
  colours: 'Colours',
  shapes: 'Shapes',
  animals: 'Animals',
  fruits: 'Fruits & Vegetables',
  'daily-skills': 'Daily Life Skills',
  games: 'Interactive Games',
};

export const DIFFICULTY_ORDER = ['easy', 'medium', 'hard'];

export const DIFFICULTY_LABELS = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Challenging',
};

export function getAccuracy(progress) {
  if (!progress || !progress.attempts) return 0;
  return Math.round((progress.correct / progress.attempts) * 100);
}

export function getRecentAccuracy(progress) {
  if (!progress || !Array.isArray(progress.recentResults) || progress.recentResults.length === 0) {
    return null;
  }
  const hits = progress.recentResults.filter(Boolean).length;
  return Math.round((hits / progress.recentResults.length) * 100);
}

export function getModuleCompletionPercent(moduleId, progress) {
  const total = MODULE_TOTALS[moduleId] || 1;
  const count = progress && Array.isArray(progress.completedItems) ? progress.completedItems.length : 0;
  return Math.min(100, Math.round((count / total) * 100));
}

export function getOverallCompletionPercent(student) {
  if (!student || !student.modules) return 0;
  const ids = Object.keys(MODULE_TOTALS);
  const total = ids.reduce((sum, id) => sum + getModuleCompletionPercent(id, student.modules[id]), 0);
  return Math.round(total / ids.length);
}

/**
 * Rule-based adaptive recommendation for a single module.
 * Does not override teacher-locked settings.
 */
export function evaluateAdaptiveRecommendation(moduleId, progress) {
  if (!progress) {
    return {
      status: 'start',
      suggestedDifficulty: 'easy',
      showExtraHints: true,
      message: 'Start gently with Easy mode and try a few questions.',
      needsPractice: false,
    };
  }

  const recent = Array.isArray(progress.recentResults) ? progress.recentResults : [];
  const currentDiff = DIFFICULTY_ORDER.includes(progress.difficulty) ? progress.difficulty : 'easy';
  const currentIdx = DIFFICULTY_ORDER.indexOf(currentDiff);
  const recentAcc = getRecentAccuracy(progress);

  // If teacher locked difficulty, respect it while still providing gentle hint advice
  if (progress.teacherOverride) {
    return {
      status: 'override',
      suggestedDifficulty: currentDiff,
      showExtraHints: recent.length >= 3 && recentAcc !== null && recentAcc < 60,
      message: `Difficulty is set by teacher to ${DIFFICULTY_LABELS[currentDiff]}.`,
      needsPractice: recent.length >= 3 && recentAcc !== null && recentAcc < 60,
    };
  }

  // Not enough attempts yet
  if (recent.length < 3) {
    return {
      status: 'steady',
      suggestedDifficulty: currentDiff,
      showExtraHints: false,
      message: 'Keep practising at a comfortable pace.',
      needsPractice: false,
    };
  }

  // Finding exercises difficult -> suggest easier level + extra hints
  if (recentAcc !== null && recentAcc < 60) {
    const easier = DIFFICULTY_ORDER[Math.max(0, currentIdx - 1)];
    return {
      status: 'ease',
      suggestedDifficulty: easier,
      showExtraHints: true,
      message:
        easier !== currentDiff
          ? `Let us try ${DIFFICULTY_LABELS[easier]} level with extra hints.`
          : 'Extra hints are ready! Take your time and try again.',
      needsPractice: true,
    };
  }

  // Consistently answering correctly -> suggest next difficulty level
  if (recent.length >= 4 && recentAcc !== null && recentAcc >= 85 && currentIdx < DIFFICULTY_ORDER.length - 1) {
    const nextLevel = DIFFICULTY_ORDER[currentIdx + 1];
    return {
      status: 'advance',
      suggestedDifficulty: nextLevel,
      showExtraHints: false,
      message: `Wonderful work! You can try ${DIFFICULTY_LABELS[nextLevel]} level next.`,
      needsPractice: false,
    };
  }

  return {
    status: 'steady',
    suggestedDifficulty: currentDiff,
    showExtraHints: recentAcc !== null && recentAcc < 75,
    message: 'Great effort! Keep going whenever you are ready.',
    needsPractice: false,
  };
}

export function getSuggestedPracticeTopics(student) {
  if (!student || !student.modules) return [];
  const assigned = Array.isArray(student.assignedModules) ? student.assignedModules : Object.keys(MODULE_TOTALS);

  return assigned
    .map((modId) => {
      const progress = student.modules[modId];
      const completion = getModuleCompletionPercent(modId, progress);
      const rec = evaluateAdaptiveRecommendation(modId, progress);
      const recentAcc = getRecentAccuracy(progress);
      // Lower priority number = recommend sooner
      let priority = 3;
      let reason = 'Keep building your skills.';
      if (rec.needsPractice) {
        priority = 1;
        reason = 'Extra practice and helpful hints are ready.';
      } else if (completion === 0) {
        priority = 2;
        reason = 'A great new topic to explore!';
      } else if (completion < 100) {
        priority = 2.5;
        reason = `${completion}% completed — keep going!`;
      } else if (rec.status === 'advance') {
        priority = 2.8;
        reason = rec.message;
      }

      return {
        moduleId: modId,
        label: MODULE_LABELS[modId] || modId,
        completion,
        recentAccuracy: recentAcc,
        recommendation: rec,
        priority,
        reason,
      };
    })
    .sort((a, b) => a.priority - b.priority || a.completion - b.completion);
}

/**
 * Deterministic-friendly option builder for multiple-choice quizzes.
 * Guarantees target is included and count respects difficulty.
 */
export function getChoiceCountForDifficulty(difficulty) {
  if (difficulty === 'easy') return 2;
  if (difficulty === 'medium') return 3;
  return 4;
}

export function shuffleArray(items, rng = Math.random) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildQuizChoices(allItems, targetItem, count = 3, keyFn = (x) => x.id, rng = Math.random) {
  const targetKey = keyFn(targetItem);
  const distractors = shuffleArray(
    allItems.filter((item) => keyFn(item) !== targetKey),
    rng
  ).slice(0, Math.max(1, count - 1));
  return shuffleArray([targetItem, ...distractors], rng);
}

export function recordAttemptUpdate(existingProgress, { isCorrect, itemId = null, maxItems = null, now = new Date().toISOString() }) {
  const base = existingProgress || {
    completedItems: [],
    correct: 0,
    incorrect: 0,
    attempts: 0,
    recentResults: [],
    difficulty: 'easy',
    teacherOverride: false,
    lastPracticed: null,
  };

  const completedItems =
    itemId !== null && itemId !== undefined && !base.completedItems.includes(itemId)
      ? [...base.completedItems, itemId]
      : [...base.completedItems];

  const finalCompleted =
    typeof maxItems === 'number' && completedItems.length > maxItems
      ? completedItems.slice(0, maxItems)
      : completedItems;

  return {
    ...base,
    completedItems: finalCompleted,
    correct: base.correct + (isCorrect ? 1 : 0),
    incorrect: base.incorrect + (isCorrect ? 0 : 1),
    attempts: base.attempts + 1,
    recentResults: [...(base.recentResults || []), Boolean(isCorrect)].slice(-10),
    lastPracticed: now,
  };
}

export function recordLessonCompletionUpdate(existingProgress, itemId, now = new Date().toISOString()) {
  const base = existingProgress || {
    completedItems: [],
    correct: 0,
    incorrect: 0,
    attempts: 0,
    recentResults: [],
    difficulty: 'easy',
    teacherOverride: false,
    lastPracticed: null,
  };
  const alreadyDone = base.completedItems.includes(itemId);
  return {
    progress: {
      ...base,
      completedItems: alreadyDone ? [...base.completedItems] : [...base.completedItems, itemId],
      lastPracticed: now,
    },
    isNew: !alreadyDone,
  };
}

export function isSequenceCorrect(currentOrderIds, expectedOrderIds) {
  if (!Array.isArray(currentOrderIds) || !Array.isArray(expectedOrderIds)) return false;
  if (currentOrderIds.length !== expectedOrderIds.length) return false;
  return currentOrderIds.every((id, idx) => id === expectedOrderIds[idx]);
}

export function validateProfileInput(name, group, existingStudents = [], editingId = null) {
  const cleanName = String(name || '').trim();
  const cleanGroup = String(group || '').trim();

  if (!cleanName) {
    return { valid: false, error: 'Please enter a student name.' };
  }
  if (cleanName.length < 2) {
    return { valid: false, error: 'Please use at least 2 letters for the name.' };
  }
  if (cleanName.length > 40) {
    return { valid: false, error: 'Please keep the name under 40 characters.' };
  }
  const duplicate = existingStudents.some(
    (s) => s.id !== editingId && s.name.trim().toLowerCase() === cleanName.toLowerCase()
  );
  if (duplicate) {
    return { valid: false, error: 'A student profile with this name already exists.' };
  }
  if (cleanGroup.length > 30) {
    return { valid: false, error: 'Please keep the class or group name under 30 characters.' };
  }
  return { valid: true, name: cleanName, group: cleanGroup || 'General', error: null };
}
