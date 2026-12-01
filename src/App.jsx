import { useEffect, useState } from 'react';
import {
  Accessibility,
  BookOpen,
  Hand,
  HeartHandshake,
  Palette,
  Subtitles,
} from 'lucide-react';
import {
  ACCESSIBILITY_PRESETS,
  THEME_OPTIONS,
} from './data/accessibilityData';
import { FocusReadPanel } from './components/FocusReadPanel';
import { CaptionPadPanel } from './components/CaptionPadPanel';
import { BridgeSpeakPanel } from './components/BridgeSpeakPanel';

const STORAGE_KEY = 'claritybridge-settings-v1';

const DEFAULT_SETTINGS = ACCESSIBILITY_PRESETS.find((p) => p.id === 'default').settings;

export default function App() {
  const [activeTab, setActiveTab] = useState('read');
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [impactStats, setImpactStats] = useState({
    termsSimplified: 0,
    wordsReadAloud: 0,
    aacSpoken: 0,
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    if (settings.reducedMotion) {
      document.documentElement.classList.add('reduced-motion');
    } else {
      document.documentElement.classList.remove('reduced-motion');
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  const handleUpdateSetting = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleApplyPreset = (preset) => {
    setSettings(preset.settings);
  };

  const handleTrackImpact = (metric, delta) => {
    setImpactStats((prev) => ({
      ...prev,
      [metric]: prev[metric] + delta,
    }));
  };

  return (
    <div className="app-shell">
      <a href="#main-workspace" className="skip-link">
        Skip to main workspace
      </a>

      {/* Top Header + Instant 1-Click Accessibility Presets */}
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-icon" aria-hidden="true">
              <Accessibility size={22} />
            </div>
            <div>
              <h1 className="brand-title">ClarityBridge</h1>
              <p className="brand-sub">
                Universal Reading, Voice, Captions & Sign Accessibility Studio
              </p>
            </div>
          </div>

          <div className="preset-strip" role="group" aria-label="Quick Accessibility Profiles">
            <span className="preset-label">1-Click Profiles:</span>
            {ACCESSIBILITY_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="btn btn-sm btn-pill"
                onClick={() => handleApplyPreset(preset)}
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              className={`btn btn-sm btn-pill ${settings.reducedMotion ? 'btn-primary' : ''}`}
              onClick={() => handleUpdateSetting('reducedMotion', !settings.reducedMotion)}
              aria-pressed={settings.reducedMotion}
            >
              Reduce Motion
            </button>
          </div>
        </div>
      </header>

      {/* Primary Studio Navigation + Visual Comfort Themes */}
      <nav className="nav-bar" aria-label="Studio Modules and Visual Themes">
        <div className="nav-inner">
          <div className="tab-group" role="tablist" aria-label="Accessibility Modules">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'read'}
              className="tab-btn"
              onClick={() => setActiveTab('read')}
            >
              <BookOpen size={17} aria-hidden="true" />
              FocusRead & VoiceSync
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'captions'}
              className="tab-btn"
              onClick={() => setActiveTab('captions')}
            >
              <Subtitles size={17} aria-hidden="true" />
              CaptionPad
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'sign'}
              className="tab-btn"
              onClick={() => setActiveTab('sign')}
            >
              <Hand size={17} aria-hidden="true" />
              BridgeSpeak (AAC & Sign)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'impact'}
              className="tab-btn"
              onClick={() => setActiveTab('impact')}
            >
              <HeartHandshake size={17} aria-hidden="true" />
              Social Impact
            </button>
          </div>

          <div className="theme-pills" role="group" aria-label="Visual Stress and Contrast Themes">
            <Palette size={16} aria-hidden="true" style={{ color: 'var(--text-muted)' }} />
            {THEME_OPTIONS.map((t) => (
              <button
                key={t.id}
                type="button"
                title={t.desc}
                className={`btn btn-sm btn-pill ${settings.theme === t.id ? 'btn-primary' : ''}`}
                onClick={() => handleUpdateSetting('theme', t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Active Studio Panel */}
      <main id="main-workspace" className="main-content">
        {activeTab === 'read' && (
          <FocusReadPanel
            settings={settings}
            onUpdateSetting={handleUpdateSetting}
            onTrackImpact={handleTrackImpact}
          />
        )}

        {activeTab === 'captions' && (
          <CaptionPadPanel onTrackImpact={handleTrackImpact} />
        )}

        {activeTab === 'sign' && (
          <BridgeSpeakPanel onTrackImpact={handleTrackImpact} />
        )}

        {activeTab === 'impact' && (
          <section className="card" aria-label="Social Impact and Architecture">
            <div className="card-header">
              <h2 className="card-title">
                <HeartHandshake size={20} aria-hidden="true" /> Why ClarityBridge Matters
              </h2>
              <span className="chip chip-success">100% Client-Side • Zero Tracking • Offline-Ready</span>
            </div>

            <div className="stats-grid">
              <div className="stat-box">
                <div className="stat-value">{impactStats.termsSimplified}</div>
                <div className="stat-label">Jargon Terms Simplified This Session</div>
              </div>
              <div className="stat-box">
                <div className="stat-value">{impactStats.wordsReadAloud}</div>
                <div className="stat-label">Words Spoken via VoiceSync</div>
              </div>
              <div className="stat-box">
                <div className="stat-value">{impactStats.aacSpoken}</div>
                <div className="stat-label">AAC Phrases Communicated</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
              <div className="stat-box">
                <h3 style={{ marginTop: 0, fontSize: '0.98rem' }}>Dyslexia & Low-Vision Comfort</h3>
                <p style={{ marginBottom: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Combines Lexend & Atkinson Hyperlegible typefaces, bionic fixation bolding, Irlen-friendly warm overlays, WCAG AAA high-contrast mode, and a keyboard-navigable Focus Reading Ruler.
                </p>
              </div>
              <div className="stat-box">
                <h3 style={{ marginTop: 0, fontSize: '0.98rem' }}>Health & Civic Plain-Language Equity</h3>
                <p style={{ marginBottom: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Complex hospital discharge papers and government notices lock people out of critical care and aid. ClarityBridge calculates Flesch-Kincaid grade level and translates jargon into clear everyday words instantly.
                </p>
              </div>
              <div className="stat-box">
                <h3 style={{ marginTop: 0, fontSize: '0.98rem' }}>Two-Way Speech, Captions & Sign</h3>
                <p style={{ marginBottom: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Pairs synchronized word-by-word read-aloud with live simplified captions, a one-tap AAC communication board with fullscreen placard display, and an interactive A–Z ASL fingerspelling visualizer.
                </p>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="footer-bar">
        ClarityBridge — Built for Code for Change Global • Works 100% in-browser with no external API keys or data collection.
      </footer>
    </div>
  );
}
