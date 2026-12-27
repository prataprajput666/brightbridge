import { useCallback, useEffect, useRef, useState } from 'react';

// Gentle Web Audio chime (only runs after user interaction, no external audio files needed)
let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  return audioCtx;
}

export function playGentleChime(type = 'success', soundEnabled = true) {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const notes =
      type === 'success'
        ? [523.25, 659.25, 783.99] // C5, E5, G5 gentle happy chord
        : type === 'complete'
          ? [523.25, 659.25, 783.99, 1046.5]
          : [392.0, 349.23]; // soft encouraging two-note cue

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.1);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.1 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.1 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.1);
      osc.stop(now + idx * 0.1 + 0.38);
    });
  } catch {
    // Gracefully ignore audio errors
  }
}

export function useSpeech({ soundEnabled = true, speechRate = 0.9 } = {}) {
  const [supported, setSupported] = useState(() => {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  });
  const [speaking, setSpeaking] = useState(false);
  const [lastText, setLastText] = useState('');
  const [fallbackNotice, setFallbackNotice] = useState('');
  const [hasVoice, setHasVoice] = useState(true);
  const activeUtteranceRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSupported(false);
      return undefined;
    }

    const synth = window.speechSynthesis;
    const checkVoices = () => {
      try {
        const list = synth.getVoices();
        setHasVoice(list.length === 0 ? true : list.some((v) => v.lang && v.lang.toLowerCase().startsWith('en')) || list.length > 0);
      } catch {
        setHasVoice(false);
      }
    };

    checkVoices();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', checkVoices);
      return () => synth.removeEventListener('voiceschanged', checkVoices);
    }
    return undefined;
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancellation errors
      }
    }
    activeUtteranceRef.current = null;
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    (text, options = {}) => {
      const clean = String(text || '').trim();
      if (!clean) return false;
      setLastText(clean);

      if (!soundEnabled && !options.force) {
        setFallbackNotice('Sound is turned off. Text shown: ' + clean);
        return false;
      }

      if (!supported || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setFallbackNotice(`Audio is unavailable on this browser. Text-only message: "${clean}"`);
        return false;
      }

      try {
        const synth = window.speechSynthesis;
        synth.cancel();

        const utterance = new SpeechSynthesisUtterance(clean);
        const voices = synth.getVoices();
        const englishVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-in'))
          || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-gb'))
          || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-us'))
          || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en'))
          || voices[0];

        if (englishVoice) {
          utterance.voice = englishVoice;
          utterance.lang = englishVoice.lang;
        } else {
          utterance.lang = 'en-US';
        }

        const requestedRate = Number(options.rate ?? speechRate);
        utterance.rate = Number.isFinite(requestedRate) ? Math.min(1.4, Math.max(0.5, requestedRate)) : 0.9;
        utterance.pitch = 1.0;

        utterance.onstart = () => {
          setSpeaking(true);
          setFallbackNotice('');
        };
        utterance.onend = () => {
          setSpeaking(false);
          activeUtteranceRef.current = null;
        };
        utterance.onerror = () => {
          setSpeaking(false);
          activeUtteranceRef.current = null;
          setFallbackNotice(`Read-aloud could not play. Text shown: "${clean}"`);
        };

        activeUtteranceRef.current = utterance;
        synth.speak(utterance);
        return true;
      } catch {
        setSpeaking(false);
        setFallbackNotice(`Audio is unavailable. Text shown: "${clean}"`);
        return false;
      }
    },
    [soundEnabled, speechRate, supported]
  );

  const repeat = useCallback(() => {
    if (lastText) {
      return speak(lastText);
    }
    return false;
  }, [lastText, speak]);

  const dismissNotice = useCallback(() => setFallbackNotice(''), []);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  return {
    supported,
    hasVoice,
    speaking,
    lastText,
    fallbackNotice,
    speak,
    repeat,
    stop,
    dismissNotice,
    playChime: useCallback((type) => playGentleChime(type, soundEnabled), [soundEnabled]),
  };
}
