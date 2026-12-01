import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Download,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Sparkles,
  Subtitles,
} from 'lucide-react';
import { simplifyTextWithDiff } from '../utils/readability';

const DEMO_UTTERANCES = [
  'Hello, I am reviewing your outpatient laboratory results today.',
  'Your blood pressure shows mild hypertension, so please take one tablet orally after breakfast.',
  'Refrain from strenuous physical exertion for forty-eight hours and drink plenty of water.',
  'Please notify the triage nurse immediately if you experience persistent dizziness.',
];

export function CaptionPadPanel({ onTrackImpact }) {
  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const [isListening, setIsListening] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interim, setInterim] = useState('');
  const [simplifyCaptions, setSimplifyCaptions] = useState(true);
  const [captionSize, setCaptionSize] = useState(26);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const recognitionRef = useRef(null);
  const simTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (simTimerRef.current) clearInterval(simTimerRef.current);
    };
  }, []);

  const stopSimulation = () => {
    if (simTimerRef.current) {
      clearInterval(simTimerRef.current);
      simTimerRef.current = null;
    }
    setIsSimulating(false);
    setInterim('');
  };

  const startLiveMic = () => {
    if (!SpeechRecognition) {
      setErrorMsg('Live microphone speech recognition is not supported in this browser. Try Chrome/Edge or use Demo Stream.');
      return;
    }
    stopSimulation();
    setErrorMsg('');

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';

    rec.onresult = (event) => {
      let finalChunk = '';
      let interimChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const res = event.results[i];
        if (res.isFinal) {
          finalChunk += `${res[0].transcript.trim()} `;
        } else {
          interimChunk += res[0].transcript;
        }
      }
      if (finalChunk) {
        setTranscript((prev) => `${prev}${finalChunk}`);
      }
      setInterim(interimChunk);
    };

    rec.onerror = (event) => {
      setErrorMsg(`Microphone status: ${event.error}. You can use "Simulate Spoken Demo" anytime.`);
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening(false);
      setInterim('');
    };

    recognitionRef.current = rec;
    rec.start();
    setIsListening(true);
  };

  const stopLiveMic = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  const startSimulation = () => {
    if (isListening) stopLiveMic();
    stopSimulation();
    setErrorMsg('');
    setIsSimulating(true);

    const words = DEMO_UTTERANCES.join(' ').split(' ');
    let idx = 0;

    simTimerRef.current = setInterval(() => {
      if (idx >= words.length) {
        stopSimulation();
        return;
      }
      const word = words[idx];
      idx += 1;
      if (idx % 4 === 0 || idx === words.length) {
        const committed = words.slice(Math.max(0, idx - 4), idx).join(' ');
        setTranscript((prev) => `${prev}${prev ? ' ' : ''}${committed}`);
        setInterim('');
      } else {
        setInterim((prev) => `${prev ? `${prev} ` : ''}${word}`);
      }
    }, 260);
  };

  const { simplified, replacements } = useMemo(
    () => simplifyTextWithDiff(transcript),
    [transcript],
  );

  const displayedTranscript = simplifyCaptions ? simplified : transcript;

  const handleCopy = async () => {
    if (!displayedTranscript.trim()) return;
    try {
      await navigator.clipboard.writeText(displayedTranscript.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setErrorMsg('Clipboard access unavailable in this context.');
    }
  };

  const handleDownload = () => {
    if (!displayedTranscript.trim()) return;
    const blob = new Blob([displayedTranscript.trim()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'claritybridge-captions.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Subtitles size={20} aria-hidden="true" /> CaptionPad — Live High-Contrast Captions & Plain-English Translator
          </h2>
          <span className="chip">
            {isListening ? 'Listening via Mic' : isSimulating ? 'Demo Stream Active' : 'Ready'}
          </span>
        </div>

        <p style={{ marginTop: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          Designed for d/Deaf, hard-of-hearing, and ESL users in clinics, classrooms, and community meetings. Captions are automatically translated into plain language in real time.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
          {!isListening ? (
            <button type="button" className="btn btn-primary" onClick={startLiveMic}>
              <Mic size={16} aria-hidden="true" /> Start Live Mic Captions
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={stopLiveMic}>
              <MicOff size={16} aria-hidden="true" /> Stop Mic
            </button>
          )}

          <button
            type="button"
            className={`btn ${isSimulating ? 'btn-active' : ''}`}
            onClick={isSimulating ? stopSimulation : startSimulation}
          >
            <Play size={16} aria-hidden="true" />
            {isSimulating ? 'Stop Spoken Demo' : 'Simulate Spoken Demo'}
          </button>

          <button
            type="button"
            className={`btn ${simplifyCaptions ? 'btn-active' : ''}`}
            onClick={() => {
              const next = !simplifyCaptions;
              setSimplifyCaptions(next);
              if (next && replacements.length > 0) {
                onTrackImpact('termsSimplified', replacements.length);
              }
            }}
            aria-pressed={simplifyCaptions}
          >
            <Sparkles size={16} aria-hidden="true" />
            Plain-Language Captions: {simplifyCaptions ? 'ON' : 'OFF'}
          </button>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
            Size: <strong>{captionSize}px</strong>
            <input
              type="range"
              min={18}
              max={40}
              value={captionSize}
              onChange={(e) => setCaptionSize(Number(e.target.value))}
              aria-label="Caption font size"
              style={{ width: '90px', accentColor: 'var(--accent)' }}
            />
          </label>
        </div>

        {errorMsg && (
          <div className="chip chip-warn" style={{ marginTop: '0.75rem' }} role="alert">
            {errorMsg}
          </div>
        )}
      </div>

      {/* High-Contrast Caption Stage */}
      <div
        className="caption-stage"
        aria-live="polite"
        aria-label="Live Captions Output"
        style={{ fontSize: `${captionSize}px` }}
      >
        {!displayedTranscript && !interim ? (
          <span style={{ color: '#94a3b8' }}>
            Captions will appear here in high-contrast Atkinson Hyperlegible text. Click “Start Live Mic Captions” or “Simulate Spoken Demo” to test immediately.
          </span>
        ) : (
          <>
            <span>{displayedTranscript}</span>{' '}
            {interim && <span className="caption-interim">{interim}</span>}
          </>
        )}
      </div>

      {/* Actions & Jargon Replacements Summary */}
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          {replacements.length > 0 ? (
            <span className="chip chip-success">
              Simplified {replacements.length} complex spoken terms ({replacements.map((r) => `${r.original} → ${r.simplified}`).slice(0, 3).join(', ')})
            </span>
          ) : (
            <span className="chip">Live plain-language filter ready</span>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={handleCopy}
            disabled={!displayedTranscript.trim()}
          >
            <Copy size={14} aria-hidden="true" /> {copied ? 'Copied!' : 'Copy Text'}
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={handleDownload}
            disabled={!displayedTranscript.trim()}
          >
            <Download size={14} aria-hidden="true" /> Save .txt
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              stopSimulation();
              setTranscript('');
              setInterim('');
            }}
            disabled={!transcript && !interim}
          >
            <RotateCcw size={14} aria-hidden="true" /> Clear
          </button>
        </div>
      </div>
    </div>
  );
}
