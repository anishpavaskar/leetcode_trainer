import { useEffect, useRef, useState } from 'react';

interface TimerProps {
  durationSeconds: number;
  onTimeUp: () => void;
  isRunning: boolean;
  onTick?: (remaining: number) => void;
}

export default function Timer({ durationSeconds, onTimeUp, isRunning, onTick }: TimerProps) {
  const [remaining, setRemaining] = useState(durationSeconds);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setRemaining(durationSeconds);
  }, [durationSeconds]);

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setRemaining(prev => {
        const next = prev - 1;
        onTick?.(next);
        if (next <= 0) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          onTimeUp();
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, onTimeUp, onTick]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  let colorClass = 'text-text-primary';
  let flash = false;

  if (remaining <= 60) {
    colorClass = 'text-failure';
    flash = true;
  } else if (remaining <= 300) {
    colorClass = 'text-failure';
  } else if (remaining <= 600) {
    colorClass = 'text-warning';
  }

  return (
    <div
      className={`font-mono text-3xl font-bold ${colorClass} ${flash ? 'animate-pulse' : ''}`}
    >
      {display}
    </div>
  );
}
