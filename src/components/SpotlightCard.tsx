import {useRef, type ReactNode, type CSSProperties} from 'react';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  borderGlowColor?: string;
}

export function SpotlightCard({
  children,
  className = '',
  glowColor = 'rgba(198, 164, 73, 0.14)',
  borderGlowColor = 'rgba(198, 164, 73, 0.72)',
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const node = cardRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    node.style.setProperty('--spot-x', `${x}px`);
    node.style.setProperty('--spot-y', `${y}px`);
    node.style.setProperty('--spot-opacity', '1');
  };

  const handlePointerLeave = () => {
    const node = cardRef.current;
    if (!node) return;
    node.style.setProperty('--spot-opacity', '0');
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        {
          '--spot-color': glowColor,
          '--spot-border-color': borderGlowColor,
        } as CSSProperties
      }
      className={`spotlight-card overflow-hidden ${className}`}
    >
      <div className="spotlight-glow-bg z-0" aria-hidden="true" />
      <div className="spotlight-glow-border z-20" aria-hidden="true" />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
