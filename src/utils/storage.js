// Safe LocalStorage persistence, schema validation, and CSV export helpers

export const STORAGE_KEY = 'brightbridge_state_v1';
export const SCHEMA_VERSION = 1;

export const ALL_MODULE_IDS = [
  'alphabet',
  'numbers',
  'colours',
  'shapes',
  'animals',
  'fruits',
  'daily-skills',
  'games',
];

export const ALL_DAILY_SKILL_IDS = [
  'brush-teeth',
  'wash-hands',
  'wear-clothes',
  'pack-bag',
  'greet-people',
  'keep-clean',
  'daily-routine',
];

export const DEFAULT_ACCESSIBILITY = {
  fontSize: 'normal', // 'normal' | 'large' | 'xlarge'
  highContrast: false,
  reducedMotion: false,
  speechRate: 0.9, // 0.6 - 1.3
  soundEnabled: true,
  simplifiedUI: false,
};

export const AVATAR_OPTIONS = [
  { id: 'star', label: 'Star', emoji: '⭐' },
  { id: 'butterfly', label: 'Butterfly', emoji: '🦋' },
  { id: 'dolphin', label: 'Dolphin', emoji: '🐬' },
  { id: 'sun', label: 'Sun', emoji: '☀️' },
  { id: 'flower', label: 'Flower', emoji: '🌸' },
  { id: 'rocket', label: 'Rocket', emoji: '🚀' },
  { id: 'panda', label: 'Panda', emoji: '🐼' },
  { id: 'bird', label: 'Bird', emoji: '🐦' },
];

export function createEmptyModuleProgress(difficulty = 'easy') {
  return {
    completedItems: [],
    correct: 0,
    incorrect: 0,
    attempts: 0,
    recentResults: [], // last 10 booleans (true = correct, false = incorrect)
    difficulty,
    teacherOverride: false,
    lastPracticed: null,
  };
}

export function createDefaultStudent({
  id,
  name,
  group = 'Group A',
  avatar = 'star',
  assignedModules = [...ALL_MODULE_IDS],
  assignedDailySkills = [...ALL_DAILY_SKILL_IDS],
}) {
  const modules = {};
  ALL_MODULE_IDS.forEach((modId) => {
    modules[modId] = createEmptyModuleProgress('easy');
  });

  return {
    id,
    name: String(name || 'Learner').trim().slice(0, 40),
    group: String(group || 'Group A').trim().slice(0, 30),
    avatar,
    createdAt: new Date().toISOString(),
    lastModule: 'alphabet',
    assignedModules: Array.isArray(assignedModules) ? [...assignedModules] : [...ALL_MODULE_IDS],
    assignedDailySkills: Array.isArray(assignedDailySkills)
      ? [...assignedDailySkills]
      : [...ALL_DAILY_SKILL_IDS],
    accessibility: { ...DEFAULT_ACCESSIBILITY },
    modules,
    history: [], // { id, timestamp, moduleId, activity, result, details }
    totalStars: 0,
  };
}

export function createDemoState() {
  const now = Date.now();
  const isoAgo = (minutes) => new Date(now - minutes * 60000).toISOString();

  const aarav = createDefaultStudent({
    id: 'demo-aarav',
    name: 'Aarav',
    group: 'Morning Class',
    avatar: 'rocket',
  });
  aarav.lastModule = 'alphabet';
  aarav.modules.alphabet = {
    completedItems: ['A', 'B', 'C', 'D', 'E', 'F'],
    correct: 8,
    incorrect: 1,
    attempts: 9,
    recentResults: [true, true, true, false, true, true, true, true],
    difficulty: 'easy',
    teacherOverride: false,
    lastPracticed: isoAgo(35),
  };
  aarav.modules.numbers = {
    completedItems: [1, 2, 3, 4, 5],
    correct: 5,
    incorrect: 2,
    attempts: 7,
    recentResults: [true, false, true, true, false, true, true],
    difficulty: 'easy',
    teacherOverride: false,
    lastPracticed: isoAgo(95),
  };
  aarav.modules.colours = {
    completedItems: ['red', 'blue', 'green'],
    correct: 4,
    incorrect: 0,
    attempts: 4,
    recentResults: [true, true, true, true],
    difficulty: 'easy',
    teacherOverride: false,
    lastPracticed: isoAgo(240),
  };
  aarav.modules['daily-skills'] = {
    completedItems: ['brush-teeth', 'wash-hands'],
    correct: 2,
    incorrect: 0,
    attempts: 2,
    recentResults: [true, true],
    difficulty: 'easy',
    teacherOverride: false,
    lastPracticed: isoAgo(1440),
  };
  aarav.totalStars = 19;
  aarav.history = [
    {
      id: 'h-1',
      timestamp: isoAgo(35),
      moduleId: 'alphabet',
      activity: 'Alphabet Quiz',
      result: 'correct',
      details: 'Identified letter F',
    },
    {
      id: 'h-2',
      timestamp: isoAgo(95),
      moduleId: 'numbers',
      activity: 'Counting Practice',
      result: 'correct',
      details: 'Counted 5 apples',
    },
    {
      id: 'h-3',
      timestamp: isoAgo(240),
      moduleId: 'colours',
      activity: 'Colour Match',
      result: 'correct',
      details: 'Matched Green leaf',
    },
    {
      id: 'h-4',
      timestamp: isoAgo(1440),
      moduleId: 'daily-skills',
      activity: 'Daily Skill Lesson',
      result: 'completed',
      details: 'Finished Washing hands',
    },
  ];

  const maya = createDefaultStudent({
    id: 'demo-maya',
    name: 'Maya',
    group: 'Morning Class',
    avatar: 'butterfly',
  });
  maya.lastModule = 'shapes';
  maya.modules.alphabet = {
    completedItems: ['A', 'B', 'C'],
    correct: 3,
    incorrect: 3,
    attempts: 6,
    recentResults: [false, true, false, false, true, true],
    difficulty: 'easy',
    teacherOverride: false,
    lastPracticed: isoAgo(180),
  };
  maya.modules.shapes = {
    completedItems: ['circle', 'square', 'triangle'],
    correct: 6,
    incorrect: 1,
    attempts: 7,
    recentResults: [true, true, true, false, true, true, true],
    difficulty: 'medium',
    teacherOverride: true,
    lastPracticed: isoAgo(60),
  };
  maya.modules.animals = {
    completedItems: ['dog', 'cat', 'cow', 'elephant'],
    correct: 4,
    incorrect: 1,
    attempts: 5,
    recentResults: [true, true, false, true, true],
    difficulty: 'easy',
    teacherOverride: false,
    lastPracticed: isoAgo(300),
  };
  maya.totalStars = 13;
  maya.history = [
    {
      id: 'm-1',
      timestamp: isoAgo(60),
      moduleId: 'shapes',
      activity: 'Shape Quiz',
      result: 'correct',
      details: 'Identified Triangle',
    },
    {
      id: 'm-2',
      timestamp: isoAgo(180),
      moduleId: 'alphabet',
      activity: 'Alphabet Quiz',
      result: 'retry',
      details: 'Practised letter C',
    },
  ];

  const rohan = createDefaultStudent({
    id: 'demo-rohan',
    name: 'Rohan',
    group: 'Afternoon Class',
    avatar: 'panda',
  });
  rohan.lastModule = 'daily-skills';
  rohan.modules.numbers = {
    completedItems: [1, 2, 3],
    correct: 2,
    incorrect: 3,
    attempts: 5,
    recentResults: [false, false, true, false, true],
    difficulty: 'easy',
    teacherOverride: false,
    lastPracticed: isoAgo(500),
  };
  rohan.modules['daily-skills'] = {
    completedItems: ['brush-teeth', 'wash-hands', 'wear-clothes'],
    correct: 3,
    incorrect: 0,
    attempts: 3,
    recentResults: [true, true, true],
    difficulty: 'easy',
    teacherOverride: false,
    lastPracticed: isoAgo(120),
  };
  rohan.totalStars = 5;
  rohan.history = [
    {
      id: 'r-1',
      timestamp: isoAgo(120),
      moduleId: 'daily-skills',
      activity: 'Daily Skill Lesson',
      result: 'completed',
      details: 'Finished Wearing clothes',
    },
  ];

  return {
    version: SCHEMA_VERSION,
    activeStudentId: aarav.id,
    globalAccessibility: { ...DEFAULT_ACCESSIBILITY },
    students: [aarav, maya, rohan],
  };
}

export function sanitizeAccessibility(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const allowedSizes = ['normal', 'large', 'xlarge'];
  const rate = Number(src.speechRate);
  return {
    fontSize: allowedSizes.includes(src.fontSize) ? src.fontSize : DEFAULT_ACCESSIBILITY.fontSize,
    highContrast: Boolean(src.highContrast),
    reducedMotion: Boolean(src.reducedMotion),
    speechRate: Number.isFinite(rate) ? Math.min(1.3, Math.max(0.6, Math.round(rate * 10) / 10)) : DEFAULT_ACCESSIBILITY.speechRate,
    soundEnabled: typeof src.soundEnabled === 'boolean' ? src.soundEnabled : DEFAULT_ACCESSIBILITY.soundEnabled,
    simplifiedUI: Boolean(src.simplifiedUI),
  };
}

export function sanitizeModuleProgress(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const allowedDiff = ['easy', 'medium', 'hard'];
  return {
    completedItems: Array.isArray(src.completedItems) ? [...new Set(src.completedItems)] : [],
    correct: Math.max(0, Number.isFinite(Number(src.correct)) ? Math.floor(Number(src.correct)) : 0),
    incorrect: Math.max(0, Number.isFinite(Number(src.incorrect)) ? Math.floor(Number(src.incorrect)) : 0),
    attempts: Math.max(0, Number.isFinite(Number(src.attempts)) ? Math.floor(Number(src.attempts)) : 0),
    recentResults: Array.isArray(src.recentResults) ? src.recentResults.slice(-10).map(Boolean) : [],
    difficulty: allowedDiff.includes(src.difficulty) ? src.difficulty : 'easy',
    teacherOverride: Boolean(src.teacherOverride),
    lastPracticed: typeof src.lastPracticed === 'string' ? src.lastPracticed : null,
  };
}

export function sanitizeStudent(raw) {
  if (!raw || typeof raw !== 'object' || !raw.id || !raw.name) {
    return null;
  }
  const modules = {};
  const rawModules = raw.modules && typeof raw.modules === 'object' ? raw.modules : {};
  ALL_MODULE_IDS.forEach((modId) => {
    modules[modId] = sanitizeModuleProgress(rawModules[modId]);
  });

  return {
    id: String(raw.id),
    name: String(raw.name).trim().slice(0, 40) || 'Learner',
    group: String(raw.group || 'General').trim().slice(0, 30),
    avatar: typeof raw.avatar === 'string' ? raw.avatar : 'star',
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    lastModule: typeof raw.lastModule === 'string' ? raw.lastModule : 'alphabet',
    assignedModules: Array.isArray(raw.assignedModules)
      ? raw.assignedModules.filter((id) => ALL_MODULE_IDS.includes(id))
      : [...ALL_MODULE_IDS],
    assignedDailySkills: Array.isArray(raw.assignedDailySkills)
      ? raw.assignedDailySkills.filter((id) => ALL_DAILY_SKILL_IDS.includes(id))
      : [...ALL_DAILY_SKILL_IDS],
    accessibility: sanitizeAccessibility(raw.accessibility),
    modules,
    history: Array.isArray(raw.history)
      ? raw.history.filter((h) => h && typeof h === 'object' && h.moduleId).slice(0, 60)
      : [],
    totalStars: Math.max(0, Number.isFinite(Number(raw.totalStars)) ? Math.floor(Number(raw.totalStars)) : 0),
  };
}

export function validateAndMigrateState(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (!Array.isArray(raw.students) || raw.students.length === 0) return null;

  const students = raw.students.map(sanitizeStudent).filter(Boolean);
  if (students.length === 0) return null;

  const activeExists = students.some((s) => s.id === raw.activeStudentId);
  return {
    version: SCHEMA_VERSION,
    activeStudentId: activeExists ? raw.activeStudentId : students[0].id,
    globalAccessibility: sanitizeAccessibility(raw.globalAccessibility),
    students,
  };
}

export function loadState(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage) {
    return { state: createDemoState(), recovered: false, error: null };
  }
  try {
    const rawText = storage.getItem(STORAGE_KEY);
    if (!rawText) {
      const initial = createDemoState();
      saveState(initial, storage);
      return { state: initial, recovered: false, error: null };
    }
    const parsed = JSON.parse(rawText);
    const valid = validateAndMigrateState(parsed);
    if (!valid) {
      const fallback = createDemoState();
      saveState(fallback, storage);
      return {
        state: fallback,
        recovered: true,
        error: 'Saved data was incomplete, so BrightBridge restored demonstration profiles.',
      };
    }
    return { state: valid, recovered: false, error: null };
  } catch {
    const fallback = createDemoState();
    try {
      saveState(fallback, storage);
    } catch {
      // Ignore write failures in restricted environments
    }
    return {
      state: fallback,
      recovered: true,
      error: 'Saved data could not be read, so BrightBridge safely restored default profiles.',
    };
  }
}

export function saveState(state, storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildProgressCsv(student, moduleTotals, moduleLabels) {
  const headers = [
    'Student Name',
    'Group',
    'Module',
    'Completed Lessons',
    'Total Lessons',
    'Completion %',
    'Correct Answers',
    'Incorrect Answers',
    'Attempts',
    'Accuracy %',
    'Difficulty',
    'Teacher Override',
    'Last Practiced',
  ];

  const rows = Object.keys(moduleTotals).map((modId) => {
    const p = student.modules?.[modId] || createEmptyModuleProgress();
    const total = moduleTotals[modId] || 1;
    const completed = Math.min(total, p.completedItems.length);
    const completionPct = Math.round((completed / total) * 100);
    const accuracyPct = p.attempts > 0 ? Math.round((p.correct / p.attempts) * 100) : 0;
    return [
      student.name,
      student.group,
      moduleLabels[modId] || modId,
      completed,
      total,
      `${completionPct}%`,
      p.correct,
      p.incorrect,
      p.attempts,
      `${accuracyPct}%`,
      p.difficulty,
      p.teacherOverride ? 'Yes' : 'No',
      p.lastPracticed ? new Date(p.lastPracticed).toLocaleString() : 'Not yet',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}

export function downloadCsvFile(filename, csvContent) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
