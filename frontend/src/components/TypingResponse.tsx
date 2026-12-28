import React, { useEffect, useState } from 'react';

interface TypingResponseProps {
  text: string;
  className?: string;
  renderComplete?: (text: string) => React.ReactNode;
  speedMs?: number;
  charactersPerTick?: number;
}

export const TypingResponse: React.FC<TypingResponseProps> = ({
  text,
  className,
  renderComplete,
  speedMs = 10,
  charactersPerTick = 3,
}) => {
  const [visibleLength, setVisibleLength] = useState(0);
  const complete = visibleLength >= text.length;

  useEffect(() => {
    setVisibleLength(0);
    if (!text) return;

    const timer = window.setInterval(() => {
      setVisibleLength((current) => {
        const next = Math.min(current + charactersPerTick, text.length);
        if (next >= text.length) window.clearInterval(timer);
        return next;
      });
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [text, speedMs, charactersPerTick]);

  if (complete && renderComplete) return <>{renderComplete(text)}</>;

  return (
    <span className={className}>
      {text.slice(0, visibleLength)}
      {!complete && <span className="typing-cursor" aria-hidden="true" />}
    </span>
  );
};
