import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Eye,
  FileText,
  Pause,
  Pencil,
  Play,
  Sliders,
  Sparkles,
  Square,
  Upload,
  Volume2,
} from 'lucide-react';
import { FONT_OPTIONS, SAMPLE_DOCUMENTS } from '../data/accessibilityData';
import {
  analyzeReadability,
  simplifyTextWithDiff,
  splitBionic,
  tokenizeDocument,
} from '../utils/readability';
import { useSpeechSync } from '../hooks/useSpeechSync';

export function FocusReadPanel({
  settings,
  onUpdateSetting,
  onTrackImpact,
}) {
  const [rawText, setRawText] = useState(SAMPLE_DOCUMENTS[0].text);
  const [activeSampleId, setActiveSampleId] = useState(SAMPLE_DOCUMENTS[0].id);
  const [isEditing, setIsEditing] = useState(false);
  const [focusedPara, setFocusedPara] = useState(0);
  const [selectedJargon, setSelectedJargon] = useState(null);

  // Voice settings
  const [rate, setRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [voiceURI, setVoiceURI] = useState('');

  const fileInputRef = useRef(null);
  const speech = useSpeechSync();

  const { simplified, replacements } = useMemo(() => simplifyTextWithDiff(rawText), [rawText]);
  const displayText = settings.simplifyMode ? simplified : rawText;

  const rawStats = useMemo(() => analyzeReadability(rawText), [rawText]);
  const activeStats = useMemo(() => analyzeReadability(displayText), [displayText]);
  const docTokens = useMemo(() => tokenizeDocument(displayText), [displayText]);

  const activeFont = FONT_OPTIONS.find((f) => f.id === settings.fontId) || FONT_OPTIONS[0];
  const safeFocusedPara = Math.min(focusedPara, Math.max(0, docTokens.paragraphs.length - 1));

  // Keyboard navigation for Reading Ruler (Up/Down arrows when not editing)
  useEffect(() => {
    if (!settings.readingRuler || isEditing) return undefined;
    const handleKey = (e) => {
      if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') {
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedPara((p) => Math.min(docTokens.paragraphs.length - 1, p + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedPara((p) => Math.max(0, p - 1));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [settings.readingRuler, isEditing, docTokens.paragraphs.length]);

  const handleSelectSample = (sample) => {
    speech.stop();
    setActiveSampleId(sample.id);
    setRawText(sample.text);
    setFocusedPara(0);
    setSelectedJargon(null);
    setIsEditing(false);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        speech.stop();
        setActiveSampleId('custom');
        setRawText(reader.result);
        setFocusedPara(0);
        setIsEditing(false);
      }
    };
    reader.readAsText(file);
  };

  const handleToggleSimplify = () => {
    speech.stop();
    const next = !settings.simplifyMode;
    onUpdateSetting('simplifyMode', next);
    if (next && replacements.length > 0) {
      onTrackImpact('termsSimplified', replacements.length);
    }
  };

  const handleSpeakPlay = () => {
    if (speech.status === 'paused') {
      speech.resume(rate);
      return;
    }
    speech.speak(displayText, {
      rate,
      pitch,
      voiceURI,
      onWordComplete: (wordsCount) => onTrackImpact('wordsReadAloud', wordsCount),
    });
  };

  const renderWord = (token) => {
    const isSpoken =
      speech.status !== 'idle' &&
      speech.activeCharIndex >= token.start &&
      speech.activeCharIndex < token.end;

    const showJargon = settings.highlightJargon && !settings.simplifyMode && token.plainMeaning;

    const content = settings.bionic ? (() => {
      const { prefix, bold, rest, suffix } = splitBionic(token.value);
      return (
        <>
          {prefix}
          <span className="bionic-bold">{bold}</span>
          <span className="bionic-rest">{rest}</span>
          {suffix}
        </>
      );
    })() : (
      token.value
    );

    const classes = ['word-token'];
    if (isSpoken) classes.push('spoken-active');
    if (showJargon) classes.push('jargon-token');

    if (showJargon) {
      return (
        <span
          key={`${token.start}`}
          className={classes.join(' ')}
          title={`Plain meaning: ${token.plainMeaning}`}
          tabIndex={0}
          role="button"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedJargon({ word: token.value, meaning: token.plainMeaning });
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setSelectedJargon({ word: token.value, meaning: token.plainMeaning });
            }
          }}
        >
          {content}
        </span>
      );
    }

    return (
      <span key={`${token.start}`} className={classes.join(' ')}>
        {content}
      </span>
    );
  };

  return (
    <div className="panel-grid">
      {/* Left Sidebar: Typography, Visual Stress & Simplifier Controls */}
      <aside className="card" aria-label="Reading Comfort Controls">
        <div className="card-header">
          <h2 className="card-title">
            <Sliders size={18} aria-hidden="true" /> Reading Controls
          </h2>
          {replacements.length > 0 && (
            <span className="chip chip-warn">{replacements.length} jargon terms</span>
          )}
        </div>

        <div className="control-group">
          <label className="control-label" htmlFor="font-select">
            Accessible Typeface
          </label>
          <select
            id="font-select"
            className="select-input"
            value={settings.fontId}
            onChange={(e) => onUpdateSetting('fontId', e.target.value)}
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label className="control-label" htmlFor="font-size-range">
            <span>Text Size</span>
            <span>{settings.fontSize}px</span>
          </label>
          <input
            id="font-size-range"
            type="range"
            className="range-input"
            min={15}
            max={34}
            step={1}
            value={settings.fontSize}
            onChange={(e) => onUpdateSetting('fontSize', Number(e.target.value))}
          />
        </div>

        <div className="control-group">
          <label className="control-label" htmlFor="letter-spacing-range">
            <span>Letter Spacing</span>
            <span>{settings.letterSpacing.toFixed(2)}em</span>
          </label>
          <input
            id="letter-spacing-range"
            type="range"
            className="range-input"
            min={0}
            max={0.16}
            step={0.01}
            value={settings.letterSpacing}
            onChange={(e) => onUpdateSetting('letterSpacing', Number(e.target.value))}
          />
        </div>

        <div className="control-group">
          <label className="control-label" htmlFor="line-height-range">
            <span>Line Spacing</span>
            <span>{settings.lineHeight.toFixed(2)}×</span>
          </label>
          <input
            id="line-height-range"
            type="range"
            className="range-input"
            min={1.35}
            max={2.4}
            step={0.05}
            value={settings.lineHeight}
            onChange={(e) => onUpdateSetting('lineHeight', Number(e.target.value))}
          />
        </div>

        <div className="control-group">
          <label className="control-label" htmlFor="measure-range">
            <span>Line Width (Optimal ~60ch)</span>
            <span>{settings.maxWidthCh}ch</span>
          </label>
          <input
            id="measure-range"
            type="range"
            className="range-input"
            min={40}
            max={80}
            step={2}
            value={settings.maxWidthCh}
            onChange={(e) => onUpdateSetting('maxWidthCh', Number(e.target.value))}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.75rem' }}>
          <button
            type="button"
            className={`btn ${settings.simplifyMode ? 'btn-primary' : ''}`}
            onClick={handleToggleSimplify}
            aria-pressed={settings.simplifyMode}
          >
            <Sparkles size={16} aria-hidden="true" />
            {settings.simplifyMode ? 'Plain Language: ON' : 'Simplify Complex Terms'}
          </button>

          <button
            type="button"
            className={`btn ${settings.bionic ? 'btn-active' : ''}`}
            onClick={() => onUpdateSetting('bionic', !settings.bionic)}
            aria-pressed={settings.bionic}
          >
            <BookOpen size={16} aria-hidden="true" />
            Bionic Fixation Bold: {settings.bionic ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            className={`btn ${settings.readingRuler ? 'btn-active' : ''}`}
            onClick={() => onUpdateSetting('readingRuler', !settings.readingRuler)}
            aria-pressed={settings.readingRuler}
          >
            <Eye size={16} aria-hidden="true" />
            Focus Reading Ruler: {settings.readingRuler ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            className={`btn ${settings.highlightJargon ? 'btn-active' : ''}`}
            onClick={() => onUpdateSetting('highlightJargon', !settings.highlightJargon)}
            aria-pressed={settings.highlightJargon}
          >
            <FileText size={16} aria-hidden="true" />
            Jargon Hints: {settings.highlightJargon ? 'ON' : 'OFF'}
          </button>
        </div>

        {replacements.length > 0 && (
          <div style={{ marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.45rem' }}>
              Plain-Language Glossary ({replacements.length})
            </div>
            <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.8rem', display: 'grid', gap: '0.25rem' }}>
              {replacements.slice(0, 8).map((r) => (
                <li key={r.original}>
                  <strong>{r.original}</strong> → {r.simplified}
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      {/* Main Column: Sample Selector, Stats, VoiceSync & Adaptive Reader */}
      <section aria-label="Adaptive Document Workspace">
        {/* Sample & File Input Bar */}
        <div className="card" style={{ marginBottom: '1rem' }}>
          <div className="card-header" style={{ marginBottom: '0.6rem' }}>
            <h2 className="card-title">
              <FileText size={18} aria-hidden="true" /> Document Source
            </h2>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn btn-sm ${isEditing ? 'btn-primary' : ''}`}
                onClick={() => setIsEditing((v) => !v)}
              >
                <Pencil size={14} aria-hidden="true" />
                {isEditing ? 'Done Editing' : 'Paste / Edit Text'}
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={14} aria-hidden="true" /> Upload .txt / .md
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,text/plain"
                style={{ display: 'none' }}
                onChange={handleFileUpload}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {SAMPLE_DOCUMENTS.map((doc) => (
              <button
                key={doc.id}
                type="button"
                className={`btn btn-sm btn-pill ${activeSampleId === doc.id ? 'btn-primary' : ''}`}
                onClick={() => handleSelectSample(doc)}
              >
                {doc.title}
              </button>
            ))}
          </div>
        </div>

        {/* Readability Telemetry */}
        <div className="stats-grid" aria-live="polite">
          <div className="stat-box">
            <div className="stat-value">
              Grade {activeStats.fkGrade}
              {settings.simplifyMode && rawStats.fkGrade > activeStats.fkGrade && (
                <span style={{ fontSize: '0.78rem', color: 'var(--success)', marginLeft: '0.35rem' }}>
                  (down from {rawStats.fkGrade})
                </span>
              )}
            </div>
            <div className="stat-label">{activeStats.difficultyLabel}</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{activeStats.wordCount}</div>
            <div className="stat-label">Words (~{activeStats.readingSeconds}s read)</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{replacements.length}</div>
            <div className="stat-label">
              {settings.simplifyMode ? 'Terms Simplified' : 'Jargon Terms Detected'}
            </div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{docTokens.paragraphs.length}</div>
            <div className="stat-label">Paragraphs</div>
          </div>
        </div>

        {/* Synchronized VoiceSync Controls */}
        <div className="voice-bar" role="region" aria-label="VoiceSync Read-Aloud Controls">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Volume2 size={18} aria-hidden="true" />
            <strong style={{ fontSize: '0.9rem' }}>VoiceSync</strong>
          </div>

          {speech.isSupported ? (
            <>
              {speech.status !== 'speaking' ? (
                <button type="button" className="btn btn-primary btn-sm" onClick={handleSpeakPlay}>
                  <Play size={14} aria-hidden="true" />
                  {speech.status === 'paused' ? 'Resume' : 'Read Aloud'}
                </button>
              ) : (
                <button type="button" className="btn btn-sm" onClick={speech.pause}>
                  <Pause size={14} aria-hidden="true" /> Pause
                </button>
              )}

              <button
                type="button"
                className="btn btn-sm"
                onClick={speech.stop}
                disabled={speech.status === 'idle'}
              >
                <Square size={14} aria-hidden="true" /> Stop
              </button>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
                Speed: <strong>{rate.toFixed(1)}×</strong>
                <input
                  type="range"
                  min={0.6}
                  max={1.8}
                  step={0.1}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  aria-label="Speech rate"
                  style={{ width: '85px', accentColor: 'var(--accent)' }}
                />
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
                Pitch: <strong>{pitch.toFixed(1)}</strong>
                <input
                  type="range"
                  min={0.7}
                  max={1.4}
                  step={0.1}
                  value={pitch}
                  onChange={(e) => setPitch(Number(e.target.value))}
                  aria-label="Speech pitch"
                  style={{ width: '70px', accentColor: 'var(--accent)' }}
                />
              </label>

              {speech.voices.length > 0 && (
                <select
                  aria-label="Select voice"
                  className="select-input"
                  style={{ width: 'auto', maxWidth: '210px', padding: '0.3rem 0.5rem', fontSize: '0.8rem' }}
                  value={voiceURI}
                  onChange={(e) => setVoiceURI(e.target.value)}
                >
                  <option value="">System Default Voice</option>
                  {speech.voices.slice(0, 20).map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              )}
            </>
          ) : (
            <span className="chip">Web Speech API unavailable in this browser</span>
          )}
        </div>

        {/* Reading Ruler Toolbar & Jargon Tooltip Callout */}
        {(settings.readingRuler || selectedJargon) && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '0.75rem',
            }}
          >
            {settings.readingRuler && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span className="chip">
                  Focus Paragraph {safeFocusedPara + 1} / {Math.max(1, docTokens.paragraphs.length)}
                </span>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setFocusedPara((p) => Math.max(0, Math.min(p, docTokens.paragraphs.length - 1) - 1))}
                  disabled={safeFocusedPara === 0}
                  aria-label="Previous paragraph"
                >
                  <ChevronUp size={14} /> Prev
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setFocusedPara((p) => Math.min(docTokens.paragraphs.length - 1, p + 1))}
                  disabled={safeFocusedPara >= docTokens.paragraphs.length - 1}
                  aria-label="Next paragraph"
                >
                  <ChevronDown size={14} /> Next
                </button>
              </div>
            )}

            {selectedJargon && (
              <div className="chip chip-warn" role="status">
                <span>
                  <strong>{selectedJargon.word}</strong> means: <em>“{selectedJargon.meaning}”</em>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedJargon(null)}
                  style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: 700 }}
                  aria-label="Dismiss hint"
                >
                  ×
                </button>
              </div>
            )}
          </div>
        )}

        {/* Editable Textarea OR Adaptive Reading Surface */}
        {isEditing ? (
          <div className="card">
            <label htmlFor="custom-text-area" className="control-label">
              Paste or type any article, notice, homework, or medical instruction:
            </label>
            <textarea
              id="custom-text-area"
              className="textarea-input"
              value={rawText}
              onChange={(e) => {
                setActiveSampleId('custom');
                setRawText(e.target.value);
              }}
            />
          </div>
        ) : (
          <article className="reading-surface" aria-label="Adapted Reading View">
            <div
              className="reading-body"
              style={{
                fontFamily: activeFont.family,
                fontSize: `${settings.fontSize}px`,
                letterSpacing: `${settings.letterSpacing}em`,
                lineHeight: settings.lineHeight,
                maxWidth: `${settings.maxWidthCh}ch`,
              }}
            >
              {docTokens.paragraphs.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>
                  No text loaded. Click “Paste / Edit Text” or choose a sample above.
                </p>
              ) : (
                docTokens.paragraphs.map((para) => {
                  const isFocused = settings.readingRuler && para.index === safeFocusedPara;
                  const isDimmed = settings.readingRuler && para.index !== safeFocusedPara;
                  const paraClasses = ['reading-paragraph'];
                  if (settings.readingRuler) paraClasses.push('ruler-enabled');
                  if (isFocused) paraClasses.push('ruler-focused');
                  if (isDimmed) paraClasses.push('ruler-dimmed');

                  return (
                    <p
                      key={para.index}
                      className={paraClasses.join(' ')}
                      onClick={() => {
                        if (settings.readingRuler) setFocusedPara(para.index);
                      }}
                    >
                      {para.tokens.map((token) =>
                        token.isWhitespace ? (
                          <span key={token.start}>{token.value}</span>
                        ) : (
                          renderWord(token)
                        ),
                      )}
                    </p>
                  );
                })
              )}
            </div>
          </article>
        )}
      </section>
    </div>
  );
}
