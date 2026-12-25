import React, { useEffect, useRef, useState } from 'react';

/**
 * Smooth scroll-triggered animated number counter.
 * Starts counting cleanly when scrolled into view (or when `value` changes)
 * and pauses smoothly at the exact target number using cubic-out easing.
 */
export default function CountUpNumber({
  value,
  decimals = 0,
  duration = 1200,
  prefix = '',
  suffix = '',
  useGrouping = true,
  className = '',
  style,
  replayOnReenter = true,
}) {
  const elRef = useRef(null);
  const rafRef = useRef(null);
  const [display, setDisplay] = useState(0);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setHasEntered(true);
          } else if (replayOnReenter) {
            setHasEntered(false);
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [replayOnReenter]);

  useEffect(() => {
    if (!hasEntered) {
      if (replayOnReenter) setDisplay(0);
      return;
    }

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const startTime = performance.now();
    const target = Number(value) || 0;

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      // Crisp exponential-out curve: fast launch, smooth settle on exact number
      const eased = t === 1 ? 1 : 1 - Math.pow(1 - t, 3);
      setDisplay(target * eased);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplay(target);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [hasEntered, value, duration, replayOnReenter]);

  const formatted = display.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping,
  });

  return (
    <span ref={elRef} className={`tabular-nums ${className}`} style={style}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Animated lap time counter (e.g. 6:44.848) triggered cleanly on scroll.
 */
export function CountUpLapTime({
  minutes,
  seconds,
  duration = 1400,
  className = '',
  style,
}) {
  const elRef = useRef(null);
  const rafRef = useRef(null);
  const totalSec = minutes * 60 + seconds;
  const [elapsedSec, setElapsedSec] = useState(0);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setHasEntered(true);
          else setHasEntered(false);
        });
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasEntered) {
      setElapsedSec(0);
      return;
    }
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const startTime = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = t === 1 ? 1 : 1 - Math.pow(1 - t, 3);
      setElapsedSec(totalSec * eased);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
      else setElapsedSec(totalSec);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [hasEntered, totalSec, duration]);

  const m = Math.floor(elapsedSec / 60);
  const s = elapsedSec - m * 60;
  const secStr = s.toFixed(3).padStart(6, '0');

  return (
    <span ref={elRef} className={`tabular-nums ${className}`} style={style}>
      {m}:{secStr}
    </span>
  );
}
