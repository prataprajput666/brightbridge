import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  ArrowLeft,
  UserPlus,
  Download,
  Printer,
  RotateCcw,
  Trash2,
  ShieldAlert,
  Pencil,
  Check,
  Lock,
  Unlock,
  BarChart3,
  Users,
  SlidersHorizontal,
  FileText,
  Star,
  AlertCircle,
  CheckCircle2,
  Award,
} from 'lucide-react';
import {
  ALL_MODULE_IDS,
  AVATAR_OPTIONS,
  buildProgressCsv,
  downloadCsvFile,
} from '../utils/storage';
import { DAILY_SKILLS_DATA } from '../data/dailySkills';
import {
  DIFFICULTY_LABELS,
  MODULE_LABELS,
  MODULE_TOTALS,
  evaluateAdaptiveRecommendation,
  getAccuracy,
  getModuleCompletionPercent,
  getOverallCompletionPercent,
  validateProfileInput,
} from '../utils/adaptive';
import ConfirmModal from '../components/ConfirmModal';

export default function TeacherDashboard({
  students,
  activeStudent,
  onSelectStudent,
  onCreateStudent,
  onUpdateStudent,
  onDeleteStudent,
  onResetStudentProgress,
  onUpdateModuleSettings,
  onToggleAssignedModule,
  onToggleAssignedDailySkill,
  onOpenAccessibility,
  onBack,
}) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'profiles' | 'curriculum' | 'reports'
  const [nameInput, setNameInput] = useState('');
  const [groupInput, setGroupInput] = useState('Morning Class');
  const [avatarInput, setAvatarInput] = useState('star');
  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const selected = activeStudent || students[0];

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const check = validateProfileInput(nameInput, groupInput, students, editingId);
    if (!check.valid) {
      setFormError(check.error);
      return;
    }
    setFormError('');
    if (editingId) {
      onUpdateStudent(editingId, {
        name: check.name,
        group: check.group,
        avatar: avatarInput,
      });
      setStatusMessage(`Updated profile for ${check.name}.`);
      setEditingId(null);
    } else {
      onCreateStudent({
        name: check.name,
        group: check.group,
        avatar: avatarInput,
      });
      setStatusMessage(`Created new student profile for ${check.name}.`);
    }
    setNameInput('');
    setGroupInput('Morning Class');
    setAvatarInput('star');
  };

  const startEdit = (student) => {
    setEditingId(student.id);
    setNameInput(student.name);
    setGroupInput(student.group);
    setAvatarInput(student.avatar);
    setFormError('');
    setActiveTab('profiles');
  };

  const handleExportCsv = () => {
    if (!selected) return;
    const csv = buildProgressCsv(selected, MODULE_TOTALS, MODULE_LABELS);
    const safeName = selected.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'student';
    downloadCsvFile(`brightbridge-progress-${safeName}.csv`, csv);
    setStatusMessage(`Exported CSV progress report for ${selected.name}.`);
  };

  const chartData = selected
    ? ALL_MODULE_IDS.map((modId) => {
        const p = selected.modules?.[modId];
        return {
          module: MODULE_LABELS[modId]
            .replace(' Learning', '')
            .replace(' & Vegetables', '')
            .replace(' Life Skills', '')
            .replace('Interactive ', ''),
          completion: getModuleCompletionPercent(modId, p),
          accuracy: getAccuracy(p),
        };
      })
    : [];

  const topicsNeedingPractice = selected
    ? ALL_MODULE_IDS.filter((modId) => evaluateAdaptiveRecommendation(modId, selected.modules?.[modId]).needsPractice)
    : [];

  const overallPct = selected ? getOverallCompletionPercent(selected) : 0;
  const totalAttempts = selected
    ? Object.values(selected.modules || {}).reduce((sum, p) => sum + (p?.attempts || 0), 0)
    : 0;
  const totalCorrect = selected
    ? Object.values(selected.modules || {}).reduce((sum, p) => sum + (p?.correct || 0), 0)
    : 0;
  const avgAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  return (
    <div>
      {/* Print-only report heading */}
      <div className="print-only" style={{ marginBottom: '1rem' }}>
        <h1>BrightBridge — Learner Progress Report</h1>
        <p>
          Student: <strong>{selected?.name}</strong> | Group: <strong>{selected?.group}</strong> | Overall Completion: <strong>{overallPct}%</strong> | Generated: {new Date().toLocaleDateString()}
        </p>
      </div>

      {/* Console Header */}
      <div className="module-topbar no-print">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
            <ArrowLeft size={17} aria-hidden="true" />
            <span>Home</span>
          </button>
          <div>
            <h1 style={{ margin: 0, fontSize: 'clamp(1.45rem, 2.5vw, 1.9rem)' }}>Educator Console</h1>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>
              Manage local learner profiles, curriculum assignments, difficulty levels, and progress reports.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {selected && (
            <select
              aria-label="Select active learner"
              className="form-select"
              style={{ width: 'auto', minHeight: 42, fontWeight: 700 }}
              value={selected.id}
              onChange={(e) => onSelectStudent(e.target.value)}
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  Learner: {s.name} ({s.group})
                </option>
              ))}
            </select>
          )}
          <button type="button" className="btn btn-soft btn-sm" onClick={handleExportCsv} disabled={!selected}>
            <Download size={16} aria-hidden="true" />
            <span>Export CSV</span>
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()} disabled={!selected}>
            <Printer size={16} aria-hidden="true" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Clear demonstration disclaimer */}
      <div className="notice-banner no-print" role="note">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <ShieldAlert size={19} color="var(--accent-amber)" aria-hidden="true" />
          <span>
            <strong>Local Demonstration Interface:</strong> Teacher Mode is not a secure login system. Only non-sensitive display names are stored in this browser—no medical diagnoses or external servers are used.
          </span>
        </div>
      </div>

      {statusMessage && (
        <div className="feedback-banner feedback-success no-print" role="status">
          <Check size={18} aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Underline Tab Bar */}
      <div className="underline-tabs no-print" role="tablist" aria-label="Educator console sections">
        {[
          { id: 'overview', label: 'Overview & Charts', icon: BarChart3 },
          { id: 'profiles', label: `Learners (${students.length})`, icon: Users },
          { id: 'curriculum', label: 'Curriculum & Overrides', icon: SlidersHorizontal },
          { id: 'reports', label: 'Reports & Actions', icon: FileText },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              className={`underline-tab ${activeTab === t.id ? 'is-active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* KPI Summary (always visible on Overview & Reports & Print) */}
      {selected && (activeTab === 'overview' || activeTab === 'reports') && (
        <div className="stats-grid">
          <div className="stat-card card-soft-blue">
            <span className="stat-label"><CheckCircle2 size={15} aria-hidden="true" /> Overall Completion</span>
            <span className="stat-value">{overallPct}%</span>
          </div>
          <div className="stat-card card-soft-green">
            <span className="stat-label"><Award size={15} aria-hidden="true" /> Average Quiz Accuracy</span>
            <span className="stat-value">{totalAttempts > 0 ? `${avgAccuracy}%` : '—'}</span>
          </div>
          <div className="stat-card card-soft-yellow">
            <span className="stat-label"><Star size={15} aria-hidden="true" /> Stars Earned</span>
            <span className="stat-value">{selected.totalStars || 0}</span>
          </div>
          <div className="stat-card card-soft-peach">
            <span className="stat-label"><AlertCircle size={15} aria-hidden="true" /> Topics Needing Practice</span>
            <span className="stat-value">{topicsNeedingPractice.length}</span>
          </div>
        </div>
      )}

      {/* TAB: OVERVIEW */}
      {selected && activeTab === 'overview' && (
        <>
          {topicsNeedingPractice.length > 0 && (
            <div className="feedback-banner feedback-gentle" style={{ justifyContent: 'flex-start' }}>
              <span>
                <strong>Suggested extra practice for {selected.name}:</strong>{' '}
                {topicsNeedingPractice.map((id) => MODULE_LABELS[id]).join(', ')}. Consider keeping hints enabled or selecting Easy level.
              </span>
            </div>
          )}

          <div className="two-col" style={{ marginBottom: '1.25rem' }}>
            <section className="card" aria-labelledby="teacher-chart-title">
              <h2 id="teacher-chart-title" style={{ fontSize: '1.15rem', marginBottom: '0.65rem' }}>
                {selected.name}&apos;s Completion &amp; Quiz Accuracy
              </h2>
              <div style={{ width: '100%', height: 290 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#d5e1ee" />
                    <XAxis dataKey="module" tick={{ fontSize: 11.5 }} />
                    <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="completion" name="Completion %" fill="#215ea0" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="accuracy" name="Quiz Accuracy %" fill="#176b4c" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="card" aria-labelledby="recent-learner-log">
              <h2 id="recent-learner-log" style={{ fontSize: '1.15rem', marginBottom: '0.65rem' }}>
                Recent Activity Log
              </h2>
              {(!selected.history || selected.history.length === 0) ? (
                <p style={{ color: 'var(--text-muted)', padding: '1rem 0' }}>
                  No recorded activities yet for {selected.name}.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', maxHeight: 280, overflowY: 'auto' }}>
                  {selected.history.slice(0, 8).map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.65rem 0.85rem',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--bg-page)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div>
                        <strong style={{ display: 'block', fontSize: '0.9rem' }}>{item.activity}</strong>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{item.details}</span>
                      </div>
                      <span className={`badge ${item.result === 'correct' || item.result === 'completed' ? 'badge-green' : 'badge-amber'}`}>
                        {item.result === 'correct' ? 'Correct' : item.result === 'completed' ? 'Done' : 'Retry'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}

      {/* TAB: PROFILES */}
      {activeTab === 'profiles' && (
        <div className="two-col no-print">
          <section className="card" aria-labelledby="profiles-heading">
            <h2 id="profiles-heading" style={{ fontSize: '1.15rem' }}>Student Profiles ({students.length})</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {students.map((student) => {
                const av = AVATAR_OPTIONS.find((a) => a.id === student.avatar) || AVATAR_OPTIONS[0];
                const isSelected = selected?.id === student.id;
                return (
                  <div
                    key={student.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      padding: '0.75rem 0.95rem',
                      borderRadius: 'var(--radius-md)',
                      border: `1.5px solid ${isSelected ? 'var(--brand-primary)' : 'var(--border-subtle)'}`,
                      background: isSelected ? 'var(--bg-soft-blue)' : 'var(--bg-surface)',
                      flexWrap: 'wrap',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectStudent(student.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.65rem',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        textAlign: 'left',
                        flex: 1,
                        minWidth: 150,
                        padding: 0,
                      }}
                      aria-pressed={isSelected}
                    >
                      <span style={{ fontSize: '1.65rem' }} aria-hidden="true">{av.emoji}</span>
                      <span>
                        <strong style={{ display: 'block' }}>{student.name}</strong>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          {student.group} • {getOverallCompletionPercent(student)}% done • ⭐ {student.totalStars || 0}
                        </span>
                      </span>
                    </button>

                    <div style={{ display: 'flex', gap: '0.35rem' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm btn-icon"
                        onClick={() => startEdit(student)}
                        aria-label={`Edit ${student.name}`}
                        title="Edit profile"
                      >
                        <Pencil size={15} aria-hidden="true" />
                      </button>
                      {students.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm btn-icon"
                          onClick={() => setConfirmAction({ type: 'delete', student })}
                          aria-label={`Delete ${student.name}`}
                          title="Delete profile"
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card" aria-labelledby="profile-form-heading">
            <h2 id="profile-form-heading" style={{ fontSize: '1.15rem' }}>
              {editingId ? 'Edit Student Profile' : 'Add New Student Profile'}
            </h2>
            <form onSubmit={handleSaveProfile} noValidate>
              <div className="form-field">
                <label htmlFor="student-name-input" className="form-label">Display Name</label>
                <input
                  id="student-name-input"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Ananya"
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (formError) setFormError('');
                  }}
                  maxLength={40}
                  aria-invalid={Boolean(formError)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="student-group-input" className="form-label">Class / Group Label</label>
                <input
                  id="student-group-input"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Morning Class"
                  value={groupInput}
                  onChange={(e) => setGroupInput(e.target.value)}
                  maxLength={30}
                />
              </div>

              <div className="form-field">
                <label htmlFor="student-avatar-select" className="form-label">Friendly Avatar</label>
                <select
                  id="student-avatar-select"
                  className="form-select"
                  value={avatarInput}
                  onChange={(e) => setAvatarInput(e.target.value)}
                >
                  {AVATAR_OPTIONS.map((av) => (
                    <option key={av.id} value={av.id}>
                      {av.emoji} {av.label}
                    </option>
                  ))}
                </select>
              </div>

              {formError && <p className="form-error" role="alert">{formError}</p>}

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-primary">
                  <UserPlus size={17} aria-hidden="true" />
                  <span>{editingId ? 'Save Changes' : 'Create Profile'}</span>
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setEditingId(null);
                      setNameInput('');
                      setGroupInput('Morning Class');
                      setFormError('');
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>
        </div>
      )}

      {/* TAB: CURRICULUM & OVERRIDES (also always rendered when printing) */}
      {selected && (activeTab === 'curriculum' || activeTab === 'reports') && (
        <section className="card" style={{ marginBottom: '1.25rem' }} aria-labelledby="module-table-title">
          <h2 id="module-table-title" style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>
            Assigned Modules, Performance &amp; Difficulty Override — {selected.name}
          </h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="no-print">Assign</th>
                  <th>Module</th>
                  <th>Completed</th>
                  <th>Quiz Score</th>
                  <th>Difficulty Level</th>
                  <th className="no-print">Override Lock</th>
                  <th>Adaptive Status</th>
                </tr>
              </thead>
              <tbody>
                {ALL_MODULE_IDS.map((modId) => {
                  const p = selected.modules?.[modId];
                  const total = MODULE_TOTALS[modId];
                  const done = Math.min(total, p?.completedItems?.length || 0);
                  const pct = getModuleCompletionPercent(modId, p);
                  const acc = getAccuracy(p);
                  const rec = evaluateAdaptiveRecommendation(modId, p);
                  const isAssigned = (selected.assignedModules || ALL_MODULE_IDS).includes(modId);

                  return (
                    <tr key={modId}>
                      <td className="no-print">
                        <input
                          type="checkbox"
                          checked={isAssigned}
                          onChange={() => onToggleAssignedModule(selected.id, modId)}
                          aria-label={`Assign ${MODULE_LABELS[modId]} to ${selected.name}`}
                          style={{ width: 20, height: 20, cursor: 'pointer' }}
                        />
                      </td>
                      <td><strong>{MODULE_LABELS[modId]}</strong></td>
                      <td>{done}/{total} ({pct}%)</td>
                      <td>{p?.attempts > 0 ? `${p.correct}/${p.attempts} (${acc}%)` : 'No attempts'}</td>
                      <td>
                        <select
                          className="form-select"
                          style={{ minHeight: 40, width: 'auto' }}
                          value={p?.difficulty || 'easy'}
                          onChange={(e) =>
                            onUpdateModuleSettings(selected.id, modId, {
                              difficulty: e.target.value,
                              teacherOverride: true,
                            })
                          }
                          aria-label={`Difficulty for ${MODULE_LABELS[modId]}`}
                        >
                          {['easy', 'medium', 'hard'].map((d) => (
                            <option key={d} value={d}>{DIFFICULTY_LABELS[d]}</option>
                          ))}
                        </select>
                      </td>
                      <td className="no-print">
                        <button
                          type="button"
                          className={`btn btn-sm ${p?.teacherOverride ? 'btn-warning' : 'btn-secondary'}`}
                          onClick={() =>
                            onUpdateModuleSettings(selected.id, modId, {
                              teacherOverride: !p?.teacherOverride,
                            })
                          }
                          aria-pressed={Boolean(p?.teacherOverride)}
                        >
                          {p?.teacherOverride ? <Lock size={14} aria-hidden="true" /> : <Unlock size={14} aria-hidden="true" />}
                          <span>{p?.teacherOverride ? 'Locked' : 'Auto'}</span>
                        </button>
                      </td>
                      <td>
                        <span className={`badge ${rec.needsPractice ? 'badge-amber' : rec.status === 'advance' ? 'badge-green' : 'badge-blue'}`}>
                          {rec.needsPractice
                            ? 'Needs practice'
                            : rec.status === 'advance'
                              ? `Ready for ${DIFFICULTY_LABELS[rec.suggestedDifficulty]}`
                              : p?.teacherOverride
                                ? 'Teacher set'
                                : 'On track'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {selected && activeTab === 'curriculum' && (
        <section className="card no-print" aria-labelledby="daily-skills-config-title">
          <h2 id="daily-skills-config-title" style={{ fontSize: '1.15rem' }}>
            Configure Daily Life Skills Lessons for {selected.name}
          </h2>
          <p style={{ fontSize: '0.9rem' }}>
            Toggle which respectful step-by-step daily life lessons appear in {selected.name}&apos;s Daily Life Skills module.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(225px, 1fr))', gap: '0.65rem' }}>
            {DAILY_SKILLS_DATA.map((skill) => {
              const enabled = (selected.assignedDailySkills || DAILY_SKILLS_DATA.map((s) => s.id)).includes(skill.id);
              return (
                <label
                  key={skill.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                    padding: '0.7rem 0.9rem',
                    borderRadius: 'var(--radius-sm)',
                    border: `1.5px solid ${enabled ? 'var(--accent-green)' : 'var(--border-subtle)'}`,
                    background: enabled ? 'var(--accent-green-soft)' : 'var(--bg-surface)',
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontSize: '0.92rem',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={() => onToggleAssignedDailySkill(selected.id, skill.id)}
                    style={{ width: 19, height: 19 }}
                  />
                  <span aria-hidden="true">{skill.emoji}</span>
                  <span>{skill.title}</span>
                </label>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB: REPORTS & ACTIONS */}
      {selected && activeTab === 'reports' && (
        <section className="card no-print" aria-labelledby="reports-actions-title">
          <h2 id="reports-actions-title" style={{ fontSize: '1.15rem' }}>Export, Accessibility &amp; Data Controls</h2>
          <p style={{ fontSize: '0.92rem' }}>
            Download a spreadsheet summary, print a clean formatted report, configure accessibility settings, or reset {selected.name}&apos;s local progress.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.85rem' }}>
            <button type="button" className="btn btn-soft" onClick={handleExportCsv}>
              <Download size={18} aria-hidden="true" /> Export CSV Report
            </button>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              <Printer size={18} aria-hidden="true" /> Print Formatted Report
            </button>
            <button type="button" className="btn btn-secondary" onClick={onOpenAccessibility}>
              Configure Accessibility
            </button>
            <button
              type="button"
              className="btn btn-danger-outline"
              onClick={() => setConfirmAction({ type: 'reset', student: selected })}
            >
              <RotateCcw size={18} aria-hidden="true" /> Reset {selected.name}&apos;s Progress
            </button>
          </div>
        </section>
      )}

      <ConfirmModal
        isOpen={Boolean(confirmAction)}
        title={confirmAction?.type === 'delete' ? 'Delete Student Profile?' : 'Reset Student Progress?'}
        message={
          confirmAction?.type === 'delete'
            ? `This will remove "${confirmAction.student.name}" and their local progress from this browser. This action cannot be undone.`
            : `This will clear all completed lessons, quiz scores, and stars for "${confirmAction?.student?.name}". Are you sure?`
        }
        confirmLabel={confirmAction?.type === 'delete' ? 'Delete Profile' : 'Reset Progress'}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          if (confirmAction.type === 'delete') {
            onDeleteStudent(confirmAction.student.id);
            setStatusMessage(`Deleted profile for ${confirmAction.student.name}.`);
          } else {
            onResetStudentProgress(confirmAction.student.id);
            setStatusMessage(`Reset progress for ${confirmAction.student.name}.`);
          }
          setConfirmAction(null);
        }}
      />
    </div>
  );
}
