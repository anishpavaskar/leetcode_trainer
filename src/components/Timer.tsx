import { useEffect, useRef, useState, useCallback } from 'react';

interface TimerProps {
  durationSeconds: number;
  onTimeUp: () => void;
  isRunning: boolean;
  onTick?: (remaining: number) => void;
}

function beep(frequency: number, duration: number): void {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = frequency;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration / 1000);
    osc.stop(ctx.currentTime + duration / 1000);
  } catch {
    // Web Audio not available — silent fallback
  }
}

export default function Timer({ durationSeconds, onTimeUp, isRunning, onTick }: TimerProps) {
  const [remaining, setRemaining] = useState(durationSeconds);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const beeped5 = useRef(false);
  const beeped1 = useRef(false);

  useEffect(() => {
    setRemaining(durationSeconds);
    beeped5.current = false;
    beeped1.current = false;
  }, [durationSeconds]);

  const stableOnTimeUp = useCallback(onTimeUp, [onTimeUp]);

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setRemaining(prev => {
        const next = prev - 1;
        onTick?.(next);

        // Beep at 5:00
        if (next === 300 && !beeped5.current) {
          beeped5.current = true;
          beep(880, 150);
        }
        // Beep at 1:00
        if (next === 60 && !beeped1.current) {
          beeped1.current = true;
          beep(1100, 200);
          setTimeout(() => beep(1100, 200), 300);
        }

        if (next <= 0) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          beep(1400, 300);
          setTimeout(() => beep(1400, 300), 400);
          setTimeout(() => beep(1400, 500), 800);
          stableOnTimeUp();
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, stableOnTimeUp, onTick]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  let colorClass = 'text-text-primary';
  let weightClass = 'font-normal';
  let flashClass = '';

  if (remaining <= 60) {
    colorClass = 'text-failure';
    weightClass = 'font-bold';
    flashClass = 'timer-flash';
  } else if (remaining <= 300) {
    colorClass = 'text-failure';
    weightClass = 'font-semibold';
  } else if (remaining <= 600) {
    colorClass = 'text-warning';
    weightClass = 'font-semibold';
  }

  return (
    <div
      className={`font-mono text-2xl ${weightClass} tabular-nums tracking-tight ${colorClass} ${flashClass}`}
    >
      {display}
    </div>
  );
}
