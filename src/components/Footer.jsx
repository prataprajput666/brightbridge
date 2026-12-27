import React from 'react';
import { ShieldCheck, WifiOff } from 'lucide-react';
import { BrightBridgeLogo } from './ShapeSvg';

export default function Footer({ onNavigate, onOpenSettings }) {
  return (
    <footer className="site-footer no-print">
      <div className="footer-inner">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.55rem' }}>
            <BrightBridgeLogo size={34} />
            <div>
              <strong style={{ display: 'block', fontSize: '1.05rem', lineHeight: 1.1 }}>BrightBridge</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Inclusive Learning Platform</span>
            </div>
          </div>
          <p style={{ fontSize: '0.88rem', maxWidth: '38ch', marginBottom: '0.65rem' }}>
            “Every learner deserves a brighter future.” Designed for calm, visual, self-paced learning in special schools and homes.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className="badge badge-green">
              <ShieldCheck size={13} aria-hidden="true" /> Local & Private
            </span>
            <span className="badge badge-blue">
              <WifiOff size={13} aria-hidden="true" /> Offline-Ready
            </span>
          </div>
        </div>

        <div>
          <div className="footer-heading">Platform</div>
          <div className="footer-links">
            <button type="button" className="footer-link" onClick={() => onNavigate('student')}>Student Dashboard</button>
            <button type="button" className="footer-link" onClick={() => onNavigate('games')}>Interactive Games</button>
            <button type="button" className="footer-link" onClick={() => onNavigate('daily-skills')}>Daily Life Skills</button>
            <button type="button" className="footer-link" onClick={() => onNavigate('progress')}>My Progress</button>
          </div>
        </div>

        <div>
          <div className="footer-heading">Educators & Support</div>
          <div className="footer-links">
            <button type="button" className="footer-link" onClick={() => onNavigate('teacher')}>Teacher Mode (Demo)</button>
            <button type="button" className="footer-link" onClick={() => onNavigate('practice')}>Practice Queue</button>
            <button type="button" className="footer-link" onClick={onOpenSettings}>Accessibility Settings</button>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        Computer-Based Learning Tool for Mentally Challenged Students • Zero external APIs or cloud tracking • Data stored only in your browser.
      </div>
    </footer>
  );
}
