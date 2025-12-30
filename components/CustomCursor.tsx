import React, { useEffect, useState } from 'react';

export const CustomCursor: React.FC = () => {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [isHovering, setIsHovering] = useState(false);
  const [isPressing, setIsPressing] = useState(false);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      
      // Check if hovering over an interactive element
      const target = e.target as HTMLElement;
      const isInteractive = 
        target.tagName === 'BUTTON' ||
        target.tagName === 'A' ||
        target.tagName === 'INPUT' ||
        target.closest('button') || 
        target.closest('a') ||
        target.closest('[data-cursor="pointer"]');
      
      setIsHovering(!!isInteractive);
    };

    const onMouseDown = () => setIsPressing(true);
    const onMouseUp = () => setIsPressing(false);

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mouseup', onMouseUp);

    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  if (typeof window === 'undefined') return null;

  return (
    <>
      <style>{`
        @keyframes cursorPulse {
          0% { transform: translate(-50%, -50%) scale(1); }
          50% { transform: translate(-50%, -50%) scale(1.15); }
          100% { transform: translate(-50%, -50%) scale(1); }
        }
        .cursor-hovering .cursor-ring {
          animation: cursorPulse 1.5s infinite ease-in-out;
        }
      `}</style>
      
      <div
        className={`fixed pointer-events-none z-[100] top-0 left-0 mix-blend-difference text-white ${isHovering ? 'cursor-hovering' : ''}`}
        style={{
          transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        }}
      >
        {/* Main Dot */}
        <div className={`
          absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-white
          transition-all duration-300 ease-out
          ${isHovering ? 'w-4 h-4' : 'w-2 h-2'}
          ${isPressing ? 'scale-75' : 'scale-100'}
        `} />
        
        {/* Magnetic Ring */}
        <div className={`
          cursor-ring
          absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-current opacity-60
          transition-all duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]
          ${isHovering ? 'w-12 h-12 border-2 opacity-100' : 'w-6 h-6 opacity-40'}
          ${isPressing ? 'scale-90 border-[3px]' : ''}
        `} />
      </div>
    </>
  );
};