import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { VolumeX, X } from 'lucide-react';
import Header from './components/Header';
import Footer from './components/Footer';
import AccessibilityModal from './components/AccessibilityModal';
import HomePage from './pages/HomePage';
import StudentDashboard from './pages/StudentDashboard';
import ProgressPage from './pages/ProgressPage';
import TeacherDashboard from './pages/TeacherDashboard';
import AlphabetModule from './modules/AlphabetModule';
import NumbersModule from './modules/NumbersModule';
import ColoursShapesModule from './modules/ColoursShapesModule';
import AnimalsFruitsModule from './modules/AnimalsFruitsModule';
import DailySkillsModule from './modules/DailySkillsModule';
import GamesHub from './modules/GamesHub';
import PracticeActivitiesPage from './modules/PracticeActivitiesPage';
import { useSpeech } from './hooks/useSpeech';
import {
  ALL_DAILY_SKILL_IDS,
  ALL_MODULE_IDS,
  createDefaultStudent,
  createEmptyModuleProgress,
  loadState,
  saveState,
} from './utils/storage';
import {
  MODULE_TOTALS,
  recordAttemptUpdate,
  recordLessonCompletionUpdate,
} from './utils/adaptive';

const VALID_VIEWS = new Set([
  'home',
  'student',
  'teacher',
  'alphabet',
  'numbers',
  'colours',
  'shapes',
  'animals',
  'fruits',
  'daily-skills',
  'games',
  'practice',
  'progress',
]);

function getViewFromHash() {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  return VALID_VIEWS.has(raw) ? raw : 'home';
}

export default function App() {
  const [boot] = useState(() => loadState());
  const [appState, setAppState] = useState(boot.state);
  const [recoveryNotice, setRecoveryNotice] = useState(boot.recovered ? boot.error : '');
  const [currentView, setCurrentView] = useState(getViewFromHash);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const activeStudent = useMemo(
    () => appState.students.find((s) => s.id === appState.activeStudentId) || appState.students[0],
    [appState.students, appState.activeStudentId]
  );

  // Use global accessibility preferences synced to DOM root
  const accessibility = appState.globalAccessibility;
  const speech = useSpeech({
    soundEnabled: accessibility.soundEnabled,
    speechRate: accessibility.speechRate,
  });

  // Persist to LocalStorage automatically whenever state changes
  useEffect(() => {
    saveState(appState);
  }, [appState]);

  // Apply accessibility attributes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-font-size', accessibility.fontSize);
    root.setAttribute('data-high-contrast', String(accessibility.highContrast));
    root.setAttribute('data-reduced-motion', String(accessibility.reducedMotion));
    root.setAttribute('data-simplified', String(accessibility.simplifiedUI));
  }, [accessibility]);

  // Sync hash navigation so Back/Forward and Refresh keep the current page
  useEffect(() => {
    const onHashChange = () => {
      setCurrentView(getViewFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback(
    (view) => {
      const target = VALID_VIEWS.has(view) ? view : 'home';
      speech.stop();
      setCurrentView(target);
      if (typeof window !== 'undefined') {
        window.location.hash = target === 'home' ? '' : `#/${target}`;
        window.scrollTo({ top: 0, behavior: accessibility.reducedMotion ? 'auto' : 'smooth' });
      }
      // Track last learning module for "Continue Learning"
      if (ALL_MODULE_IDS.includes(target)) {
        setAppState((prev) => ({
          ...prev,
          students: prev.students.map((s) =>
            s.id === prev.activeStudentId ? { ...s, lastModule: target } : s
          ),
        }));
      }
    },
    [accessibility.reducedMotion, speech]
  );

  const updateActiveStudent = useCallback((updater) => {
    setAppState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === prev.activeStudentId ? updater(s) : s)),
    }));
  }, []);

  const handleAccessibilityChange = useCallback((nextAcc) => {
    setAppState((prev) => ({
      ...prev,
      globalAccessibility: nextAcc,
      students: prev.students.map((s) =>
        s.id === prev.activeStudentId ? { ...s, accessibility: nextAcc } : s
      ),
    }));
  }, []);

  const handleToggleSound = useCallback(() => {
    if (accessibility.soundEnabled) speech.stop();
    handleAccessibilityChange({
      ...accessibility,
      soundEnabled: !accessibility.soundEnabled,
    });
  }, [accessibility, handleAccessibilityChange, speech]);

  const handleSelectStudent = useCallback((studentId) => {
    setAppState((prev) => {
      if (!prev.students.some((s) => s.id === studentId)) return prev;
      return { ...prev, activeStudentId: studentId };
    });
  }, []);

  const handleCompleteItem = useCallback(
    (moduleId, itemId, activity, details) => {
      updateActiveStudent((student) => {
        const currentMod = student.modules[moduleId] || createEmptyModuleProgress();
        const { progress, isNew } = recordLessonCompletionUpdate(currentMod, itemId);
        const entry = {
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: new Date().toISOString(),
          moduleId,
          activity,
          result: 'completed',
          details,
        };
        return {
          ...student,
          modules: { ...student.modules, [moduleId]: progress },
          totalStars: student.totalStars + (isNew ? 1 : 0),
          history: [entry, ...(student.history || [])].slice(0, 50),
        };
      });
    },
    [updateActiveStudent]
  );

  const handleRecordQuiz = useCallback(
    (moduleId, { isCorrect, itemId = null, activity, details }) => {
      updateActiveStudent((student) => {
        const currentMod = student.modules[moduleId] || createEmptyModuleProgress();
        const alreadyHadItem = itemId !== null && currentMod.completedItems.includes(itemId);
        const updatedMod = recordAttemptUpdate(currentMod, {
          isCorrect,
          itemId,
          maxItems: MODULE_TOTALS[moduleId] || null,
        });
        const earnedStar = isCorrect ? (alreadyHadItem ? 0 : 1) : 0;
        const entry = {
          id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: new Date().toISOString(),
          moduleId,
          activity,
          result: isCorrect ? 'correct' : 'retry',
          details,
        };
        return {
          ...student,
          modules: { ...student.modules, [moduleId]: updatedMod },
          totalStars: student.totalStars + earnedStar,
          history: [entry, ...(student.history || [])].slice(0, 50),
        };
      });
    },
    [updateActiveStudent]
  );

  const handleChangeDifficulty = useCallback(
    (moduleId, difficulty) => {
      updateActiveStudent((student) => {
        const mod = student.modules[moduleId] || createEmptyModuleProgress();
        return {
          ...student,
          modules: {
            ...student.modules,
            [moduleId]: { ...mod, difficulty },
          },
        };
      });
    },
    [updateActiveStudent]
  );

  // Teacher CRUD actions
  const handleCreateStudent = useCallback(({ name, group, avatar }) => {
    const newId = `stu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newStudent = createDefaultStudent({ id: newId, name, group, avatar });
    setAppState((prev) => ({
      ...prev,
      activeStudentId: newId,
      students: [...prev.students, newStudent],
    }));
  }, []);

  const handleUpdateStudent = useCallback((studentId, patch) => {
    setAppState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === studentId ? { ...s, ...patch } : s)),
    }));
  }, []);

  const handleDeleteStudent = useCallback((studentId) => {
    setAppState((prev) => {
      if (prev.students.length <= 1) return prev;
      const remaining = prev.students.filter((s) => s.id !== studentId);
      const nextActive = prev.activeStudentId === studentId ? remaining[0].id : prev.activeStudentId;
      return { ...prev, activeStudentId: nextActive, students: remaining };
    });
  }, []);

  const handleResetStudentProgress = useCallback((studentId) => {
    setAppState((prev) => ({
      ...prev,
      students: prev.students.map((s) => {
        if (s.id !== studentId) return s;
        const freshModules = {};
        ALL_MODULE_IDS.forEach((m) => {
          freshModules[m] = createEmptyModuleProgress('easy');
        });
        return {
          ...s,
          modules: freshModules,
          history: [],
          totalStars: 0,
        };
      }),
    }));
  }, []);

  const handleUpdateModuleSettings = useCallback((studentId, moduleId, patch) => {
    setAppState((prev) => ({
      ...prev,
      students: prev.students.map((s) => {
        if (s.id !== studentId) return s;
        const cur = s.modules[moduleId] || createEmptyModuleProgress();
        return {
          ...s,
          modules: { ...s.modules, [moduleId]: { ...cur, ...patch } },
        };
      }),
    }));
  }, []);

  const handleToggleAssignedModule = useCallback((studentId, moduleId) => {
    setAppState((prev) => ({
      ...prev,
      students: prev.students.map((s) => {
        if (s.id !== studentId) return s;
        const list = s.assignedModules || [...ALL_MODULE_IDS];
        const next = list.includes(moduleId) ? list.filter((id) => id !== moduleId) : [...list, moduleId];
        return { ...s, assignedModules: next };
      }),
    }));
  }, []);

  const handleToggleAssignedDailySkill = useCallback((studentId, skillId) => {
    setAppState((prev) => ({
      ...prev,
      students: prev.students.map((s) => {
        if (s.id !== studentId) return s;
        const list = s.assignedDailySkills || [...ALL_DAILY_SKILL_IDS];
        const next = list.includes(skillId) ? list.filter((id) => id !== skillId) : [...list, skillId];
        return { ...s, assignedDailySkills: next };
      }),
    }));
  }, []);

  const renderPage = () => {
    if (!activeStudent) return null;

    switch (currentView) {
      case 'student':
        return (
          <StudentDashboard
            students={appState.students}
            activeStudent={activeStudent}
            onSelectStudent={handleSelectStudent}
            onNavigate={navigate}
            speech={speech}
          />
        );
      case 'teacher':
        return (
          <TeacherDashboard
            students={appState.students}
            activeStudent={activeStudent}
            onSelectStudent={handleSelectStudent}
            onCreateStudent={handleCreateStudent}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
            onResetStudentProgress={handleResetStudentProgress}
            onUpdateModuleSettings={handleUpdateModuleSettings}
            onToggleAssignedModule={handleToggleAssignedModule}
            onToggleAssignedDailySkill={handleToggleAssignedDailySkill}
            onOpenAccessibility={() => setSettingsOpen(true)}
            onBack={() => navigate('home')}
          />
        );
      case 'alphabet':
        return (
          <AlphabetModule
            progress={activeStudent.modules.alphabet}
            onCompleteItem={handleCompleteItem}
            onRecordQuiz={handleRecordQuiz}
            onChangeDifficulty={(diff) => handleChangeDifficulty('alphabet', diff)}
            onBack={() => navigate('student')}
            speech={speech}
          />
        );
      case 'numbers':
        return (
          <NumbersModule
            progress={activeStudent.modules.numbers}
            onCompleteItem={handleCompleteItem}
            onRecordQuiz={handleRecordQuiz}
            onChangeDifficulty={(diff) => handleChangeDifficulty('numbers', diff)}
            onBack={() => navigate('student')}
            speech={speech}
          />
        );
      case 'colours':
      case 'shapes':
        return (
          <ColoursShapesModule
            initialTab={currentView}
            coloursProgress={activeStudent.modules.colours}
            shapesProgress={activeStudent.modules.shapes}
            onCompleteItem={handleCompleteItem}
            onRecordQuiz={handleRecordQuiz}
            onChangeDifficulty={handleChangeDifficulty}
            onBack={() => navigate('student')}
            speech={speech}
          />
        );
      case 'animals':
      case 'fruits':
        return (
          <AnimalsFruitsModule
            type={currentView}
            progress={activeStudent.modules[currentView]}
            onCompleteItem={handleCompleteItem}
            onRecordQuiz={handleRecordQuiz}
            onChangeDifficulty={handleChangeDifficulty}
            onBack={() => navigate('student')}
            speech={speech}
          />
        );
      case 'daily-skills':
        return (
          <DailySkillsModule
            assignedDailySkills={activeStudent.assignedDailySkills}
            progress={activeStudent.modules['daily-skills']}
            onCompleteItem={handleCompleteItem}
            onRecordQuiz={handleRecordQuiz}
            onBack={() => navigate('student')}
            speech={speech}
          />
        );
      case 'games':
        return (
          <GamesHub
            progress={activeStudent.modules.games}
            onRecordQuiz={handleRecordQuiz}
            onChangeDifficulty={(diff) => handleChangeDifficulty('games', diff)}
            onBack={() => navigate('student')}
            speech={speech}
          />
        );
      case 'practice':
        return (
          <PracticeActivitiesPage
            activeStudent={activeStudent}
            onNavigate={navigate}
            onBack={() => navigate('student')}
            speech={speech}
          />
        );
      case 'progress':
        return (
          <ProgressPage
            activeStudent={activeStudent}
            onBack={() => navigate('student')}
            onNavigate={navigate}
            speech={speech}
          />
        );
      case 'home':
      default:
        return (
          <HomePage
            activeStudent={activeStudent}
            onNavigate={navigate}
            onOpenSettings={() => setSettingsOpen(true)}
            speech={speech}
          />
        );
    }
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header
        currentView={currentView}
        onNavigate={navigate}
        onOpenSettings={() => setSettingsOpen(true)}
        speech={speech}
        accessibility={accessibility}
        onToggleSound={handleToggleSound}
        activeStudent={activeStudent}
      />

      <main id="main-content" className="app-main" tabIndex={-1}>
        {recoveryNotice && (
          <div className="notice-banner" role="status">
            <span>{recoveryNotice}</span>
            <button type="button" className="btn btn-secondary btn-sm btn-icon" onClick={() => setRecoveryNotice('')} aria-label="Dismiss notice">
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}

        {speech.fallbackNotice && (
          <div className="notice-banner" role="status" aria-live="polite">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <VolumeX size={18} aria-hidden="true" />
              <span>{speech.fallbackNotice}</span>
            </div>
            <button type="button" className="btn btn-secondary btn-sm btn-icon" onClick={speech.dismissNotice} aria-label="Dismiss audio message">
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}

        {renderPage()}
      </main>

      <Footer onNavigate={navigate} onOpenSettings={() => setSettingsOpen(true)} />

      <AccessibilityModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        accessibility={accessibility}
        onChange={handleAccessibilityChange}
        speech={speech}
      />
    </div>
  );
}
