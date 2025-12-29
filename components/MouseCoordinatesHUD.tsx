import { useEffect, useState } from 'react';

export function MouseCoordinatesHUD() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        fontFamily: 'Space Mono, monospace',
        fontSize: '12px',
        color: '#EBF7FF',
        lineHeight: '1.2',
        pointerEvents: 'none',
        zIndex: 1000,
      }}
    >
      <div>x: {mousePos.x}</div>
      <div>y: {mousePos.y}</div>
    </div>
  );
}
