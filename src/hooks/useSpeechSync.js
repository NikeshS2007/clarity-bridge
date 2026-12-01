import { useCallback, useEffect, useRef, useState } from 'react';

export function useSpeechSync() {
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [voices, setVoices] = useState([]);
  const [status, setStatus] = useState('idle'); // 'idle' | 'speaking' | 'paused'
  const [activeCharIndex, setActiveCharIndex] = useState(-1);

  const fallbackTimerRef = useRef(null);
  const boundarySeenRef = useRef(false);
  const wordOffsetsRef = useRef([]);
  const fallbackCursorRef = useRef(0);

  useEffect(() => {
    if (!isSupported) return undefined;

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices() || [];
      // Prefer English voices first for clarity, keep all voices available
      const sorted = [...list].sort((a, b) => {
        const aEn = a.lang.startsWith('en') ? 0 : 1;
        const bEn = b.lang.startsWith('en') ? 0 : 1;
        return aEn - bEn || a.name.localeCompare(b.name);
      });
      setVoices(sorted);
    };

    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
      if (fallbackTimerRef.current) clearInterval(fallbackTimerRef.current);
    };
  }, [isSupported]);

  const clearFallbackTimer = useCallback(() => {
    if (fallbackTimerRef.current) {
      clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    clearFallbackTimer();
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setStatus('idle');
    setActiveCharIndex(-1);
  }, [clearFallbackTimer, isSupported]);

  const pause = useCallback(() => {
    if (!isSupported) return;
    clearFallbackTimer();
    window.speechSynthesis.pause();
    setStatus('paused');
  }, [clearFallbackTimer, isSupported]);

  const resume = useCallback(
    (rate = 1) => {
      if (!isSupported) return;
      window.speechSynthesis.resume();
      setStatus('speaking');

      if (!boundarySeenRef.current && wordOffsetsRef.current.length > 0) {
        const msPerWord = Math.max(140, Math.round(370 / Math.max(0.5, rate)));
        fallbackTimerRef.current = setInterval(() => {
          fallbackCursorRef.current += 1;
          const idx = fallbackCursorRef.current;
          if (idx < wordOffsetsRef.current.length) {
            setActiveCharIndex(wordOffsetsRef.current[idx]);
          } else {
            clearFallbackTimer();
          }
        }, msPerWord);
      }
    },
    [clearFallbackTimer, isSupported],
  );

  const speak = useCallback(
    (text, { rate = 1, pitch = 1, voiceURI = '', onWordComplete } = {}) => {
      if (!isSupported || !text?.trim()) return;

      clearFallbackTimer();
      window.speechSynthesis.cancel();

      // Precompute word offsets for fallback highlighting
      const offsets = [];
      const regex = /\S+/g;
      let m;
      while ((m = regex.exec(text)) !== null) {
        offsets.push(m.index);
      }
      wordOffsetsRef.current = offsets;
      fallbackCursorRef.current = 0;
      boundarySeenRef.current = false;

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = rate;
      utterance.pitch = pitch;
      if (voiceURI) {
        const selected = voices.find((v) => v.voiceURI === voiceURI);
        if (selected) utterance.voice = selected;
      }

      utterance.onstart = () => {
        setStatus('speaking');
        setActiveCharIndex(offsets[0] ?? 0);

        // If native onboundary does not fire within 650ms, start paced fallback
        setTimeout(() => {
          if (!boundarySeenRef.current && window.speechSynthesis.speaking) {
            const msPerWord = Math.max(140, Math.round(370 / Math.max(0.5, rate)));
            fallbackTimerRef.current = setInterval(() => {
              if (!window.speechSynthesis.speaking || window.speechSynthesis.paused) return;
              fallbackCursorRef.current += 1;
              const nextIdx = fallbackCursorRef.current;
              if (nextIdx < wordOffsetsRef.current.length) {
                setActiveCharIndex(wordOffsetsRef.current[nextIdx]);
              } else {
                clearFallbackTimer();
              }
            }, msPerWord);
          }
        }, 650);
      };

      utterance.onboundary = (event) => {
        if (typeof event.charIndex === 'number') {
          boundarySeenRef.current = true;
          clearFallbackTimer();
          setActiveCharIndex(event.charIndex);
        }
      };

      utterance.onend = () => {
        clearFallbackTimer();
        setStatus('idle');
        setActiveCharIndex(-1);
        if (onWordComplete) onWordComplete(offsets.length);
      };

      utterance.onerror = () => {
        clearFallbackTimer();
        setStatus('idle');
        setActiveCharIndex(-1);
      };

      window.speechSynthesis.speak(utterance);
    },
    [clearFallbackTimer, isSupported, voices],
  );

  return {
    isSupported,
    voices,
    status,
    activeCharIndex,
    speak,
    pause,
    resume,
    stop,
  };
}
