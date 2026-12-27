import React from 'react';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import ModuleHeader from '../components/ModuleHeader';
import { DIFFICULTY_LABELS, getSuggestedPracticeTopics } from '../utils/adaptive';

export default function PracticeActivitiesPage({ activeStudent, onNavigate, onBack, speech }) {
  const topics = getSuggestedPracticeTopics(activeStudent);

  return (
    <div>
      <ModuleHeader
        title="Practice Activities"
        subtitle="Personalised practice topics based on your recent learning"
        onBack={onBack}
        showDifficulty={false}
        onReadInstructions={() =>
          speech.speak(
            'These practice activities are gently suggested from your recent learning. Choose any topic to review at your own comfortable pace.'
          )
        }
      />

      <div className="notice-banner" role="note">
        <span>
          <Sparkles size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} aria-hidden="true" />
          Suggestions use simple rule-based progress tracking on this device. Teachers can always adjust difficulty in Teacher Mode.
        </span>
      </div>

      {topics.length === 0 ? (
        <div className="card" style={{ textAlign: 'center' }}>
          <p>No modules are currently assigned. Please ask a teacher to assign a learning topic.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {topics.map((topic, idx) => (
            <div
              key={topic.moduleId}
              className={`card ${topic.recommendation.needsPractice ? 'card-soft-yellow' : idx === 0 ? 'card-soft-blue' : ''}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.3rem' }}>
                  <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{topic.label}</h2>
                  {topic.recommendation.needsPractice && (
                    <span className="badge badge-amber">Extra Hints Ready</span>
                  )}
                  {topic.completion === 100 && (
                    <span className="badge badge-green">
                      <CheckCircle2 size={14} aria-hidden="true" /> 100% Complete
                    </span>
                  )}
                  <span className="badge badge-blue">
                    Level: {DIFFICULTY_LABELS[activeStudent.modules?.[topic.moduleId]?.difficulty || 'easy']}
                  </span>
                </div>
                <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.95rem' }}>{topic.reason}</p>
                <div className="progress-track" style={{ maxWidth: 340, height: 10 }}>
                  <div className="progress-fill" style={{ width: `${topic.completion}%` }} />
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate(topic.moduleId)}
              >
                <span>Practise Now</span>
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
