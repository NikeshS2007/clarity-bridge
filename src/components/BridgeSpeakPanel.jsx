import { useEffect, useMemo, useState } from 'react';
import {
  Delete,
  Hand,
  Maximize2,
  MessageSquare,
  Minimize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
} from 'lucide-react';
import { AAC_CATEGORIES, ASL_ALPHABET } from '../data/accessibilityData';
import { AslHandSvg } from './AslHandSvg';
import { useSpeechSync } from '../hooks/useSpeechSync';

export function BridgeSpeakPanel({ onTrackImpact }) {
  const [selectedCategory, setSelectedCategory] = useState(AAC_CATEGORIES[0].id);
  const [phrase, setPhrase] = useState('I use sign language');
  const [showPlacard, setShowPlacard] = useState(false);

  // ASL Fingerspelling Sequencer
  const [signInput, setSignInput] = useState('HELP');
  const [activeSignIdx, setActiveSignIdx] = useState(0);
  const [isPlayingSign, setIsPlayingSign] = useState(false);
  const [signDelayMs, setSignDelayMs] = useState(850);

  const speech = useSpeechSync();

  const letters = useMemo(() => {
    return signInput
      .toUpperCase()
      .split('')
      .filter((ch) => /[A-Z]/.test(ch));
  }, [signInput]);

  const safeSignIdx = Math.min(activeSignIdx, Math.max(0, letters.length - 1));

  useEffect(() => {
    if (!isPlayingSign || letters.length === 0) return undefined;
    const timer = setInterval(() => {
      setActiveSignIdx((prev) => {
        if (prev + 1 >= letters.length) {
          setIsPlayingSign(false);
          return prev;
        }
        return prev + 1;
      });
    }, signDelayMs);
    return () => clearInterval(timer);
  }, [isPlayingSign, letters.length, signDelayMs]);

  const activeCategoryObj =
    AAC_CATEGORIES.find((c) => c.id === selectedCategory) || AAC_CATEGORIES[0];

  const handleAddTile = (text) => {
    setPhrase((prev) => (prev.trim() ? `${prev.trim()}. ${text}` : text));
    speech.speak(text);
    onTrackImpact('aacSpoken', 1);
  };

  const handleSpeakPhrase = () => {
    if (!phrase.trim()) return;
    speech.speak(phrase);
    onTrackImpact('aacSpoken', 1);
  };

  const currentLetter = letters[safeSignIdx] || 'A';
  const currentSpec = ASL_ALPHABET[currentLetter];

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      {/* AAC Quick-Communication Board */}
      <section className="card" aria-label="AAC Phrase Builder">
        <div className="card-header">
          <h2 className="card-title">
            <MessageSquare size={20} aria-hidden="true" /> BridgeSpeak — AAC Phrase Builder & Large Display Card
          </h2>
          <span className="chip">Non-Verbal & Situational Support</span>
        </div>

        {/* Sentence Strip */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.6rem',
            alignItems: 'center',
            marginBottom: '1rem',
          }}
        >
          <input
            type="text"
            className="text-input"
            style={{ flex: '1 1 280px', fontSize: '1.05rem', fontWeight: 600 }}
            value={phrase}
            onChange={(e) => setPhrase(e.target.value)}
            placeholder="Tap a communication tile or type your message..."
            aria-label="Communication message"
          />

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSpeakPhrase}
            disabled={!phrase.trim() || !speech.isSupported}
          >
            <Volume2 size={16} aria-hidden="true" /> Speak Aloud
          </button>

          <button
            type="button"
            className="btn"
            onClick={() => setShowPlacard(true)}
            disabled={!phrase.trim()}
          >
            <Maximize2 size={16} aria-hidden="true" /> Fullscreen Card
          </button>

          <button
            type="button"
            className="btn"
            onClick={() => setSignInput(phrase.replace(/[^A-Za-z]/g, '').slice(0, 18) || 'HELP')}
            disabled={!phrase.trim()}
          >
            <Hand size={16} aria-hidden="true" /> Fingerspell Phrase
          </button>

          <button
            type="button"
            className="btn"
            onClick={() => setPhrase('')}
            disabled={!phrase}
            aria-label="Clear message"
          >
            <Delete size={16} aria-hidden="true" /> Clear
          </button>
        </div>

        {/* Category Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.85rem' }}>
          {AAC_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`btn btn-sm btn-pill ${selectedCategory === cat.id ? 'btn-primary' : ''}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Communication Tiles */}
        <div className="aac-grid">
          {activeCategoryObj.items.map((item) => (
            <button
              key={item.id}
              type="button"
              className="aac-tile"
              onClick={() => handleAddTile(item.text)}
            >
              <span className="aac-emoji" aria-hidden="true">
                {item.emoji}
              </span>
              <span className="aac-text">{item.text}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ASL Fingerspelling Sequencer */}
      <section className="card" aria-label="ASL Fingerspelling Translator">
        <div className="card-header">
          <h2 className="card-title">
            <Hand size={20} aria-hidden="true" /> ASL Fingerspelling Visualizer & Practice Studio
          </h2>
          <span className="chip">{letters.length} signs in sequence</span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(260px, 340px) minmax(0, 1fr)',
            gap: '1.25rem',
            alignItems: 'start',
          }}
        >
          {/* Active Sign Spotlight */}
          <div
            style={{
              background: 'var(--surface-alt)',
              border: '2px solid var(--border)',
              borderRadius: '14px',
              padding: '1.1rem',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
              Active Letter ({letters.length ? safeSignIdx + 1 : 0} / {letters.length})
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', margin: '0.35rem 0' }}>
              <AslHandSvg letter={currentLetter} size={136} />
            </div>

            <div style={{ fontSize: '2rem', fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>
              {currentLetter}
            </div>
            <p style={{ margin: '0.25rem 0 0.9rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              {currentSpec?.cue || 'Type letters A–Z to preview'}
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setIsPlayingSign(false);
                  setActiveSignIdx((i) => Math.max(0, Math.min(i, letters.length - 1) - 1));
                }}
                disabled={safeSignIdx === 0 || letters.length === 0}
                aria-label="Previous sign"
              >
                <SkipBack size={14} />
              </button>

              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  if (safeSignIdx >= letters.length - 1) setActiveSignIdx(0);
                  setIsPlayingSign((p) => !p);
                }}
                disabled={letters.length === 0}
              >
                {isPlayingSign ? <Pause size={14} /> : <Play size={14} />}
                {isPlayingSign ? 'Pause' : 'Play Sequence'}
              </button>

              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setIsPlayingSign(false);
                  setActiveSignIdx((i) => Math.min(letters.length - 1, i + 1));
                }}
                disabled={safeSignIdx >= letters.length - 1 || letters.length === 0}
                aria-label="Next sign"
              >
                <SkipForward size={14} />
              </button>
            </div>
          </div>

          {/* Input + Sequencer Strip + Full A-Z Reference */}
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center', marginBottom: '0.75rem' }}>
              <input
                type="text"
                className="text-input"
                style={{ flex: '1 1 200px', textTransform: 'uppercase', fontWeight: 600 }}
                value={signInput}
                onChange={(e) => {
                  setIsPlayingSign(false);
                  setActiveSignIdx(0);
                  setSignInput(e.target.value);
                }}
                placeholder="Type a word or name (e.g., WATER, HELP)..."
                aria-label="Word to fingerspell"
              />

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
                Pace:
                <select
                  className="select-input"
                  style={{ width: 'auto', padding: '0.35rem 0.6rem', fontSize: '0.82rem' }}
                  value={signDelayMs}
                  onChange={(e) => setSignDelayMs(Number(e.target.value))}
                >
                  <option value={1250}>Slow Learner (1.25s)</option>
                  <option value={850}>Standard (0.85s)</option>
                  <option value={500}>Fluent (0.50s)</option>
                </select>
              </label>
            </div>

            {/* Word Sequence Cards */}
            <div className="asl-strip" aria-label="Fingerspelling sequence">
              {letters.map((ch, idx) => (
                <button
                  key={`${ch}-${idx}`}
                  type="button"
                  className={`asl-card ${idx === safeSignIdx ? 'asl-active' : ''}`}
                  onClick={() => {
                    setIsPlayingSign(false);
                    setActiveSignIdx(idx);
                  }}
                >
                  <AslHandSvg letter={ch} size={52} />
                  <span className="asl-letter">{ch}</span>
                </button>
              ))}
            </div>

            {/* Quick A-Z Tap Reference */}
            <div style={{ marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.45rem' }}>
                Tap any letter to inspect or append:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                {Object.keys(ASL_ALPHABET).map((letter) => (
                  <button
                    key={letter}
                    type="button"
                    className={`btn btn-sm ${currentLetter === letter ? 'btn-primary' : ''}`}
                    style={{ minWidth: '34px', padding: '0.25rem 0.4rem' }}
                    onClick={() => {
                      setIsPlayingSign(false);
                      setSignInput((prev) => `${prev}${letter}`);
                      setActiveSignIdx(letters.length);
                    }}
                  >
                    {letter}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Fullscreen High-Contrast Placard Modal */}
      {showPlacard && (
        <div className="placard-overlay" role="dialog" aria-modal="true" aria-label="Fullscreen Communication Card">
          <div className="placard-text">{phrase}</div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className="btn btn-primary" onClick={handleSpeakPhrase}>
              <Volume2 size={18} aria-hidden="true" /> Speak Aloud
            </button>
            <button type="button" className="btn" onClick={() => setShowPlacard(false)}>
              <Minimize2 size={18} aria-hidden="true" /> Exit Fullscreen
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
