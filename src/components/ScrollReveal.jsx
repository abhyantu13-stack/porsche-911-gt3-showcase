import React, { useEffect, useRef, useState } from 'react';

/**
 * Scroll-triggered entrance animation wrapper with subtle 3D lift + fade + blur.
 */
export default function ScrollReveal({
  children,
  className = '',
  delay = 0,
  y = 26,
  scale = 0.985,
  blur = 6,
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible
          ? 'translate3d(0, 0, 0) scale(1)'
          : `translate3d(0, ${y}px, 0) scale(${scale})`,
        filter: visible ? 'blur(0px)' : `blur(${blur}px)`,
        transition: `opacity 720ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform 820ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, filter 720ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
        willChange: visible ? 'auto' : 'transform, opacity, filter',
      }}
    >
      {children}
    </div>
  );
}
