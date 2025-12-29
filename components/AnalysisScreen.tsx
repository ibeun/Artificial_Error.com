import { useRef, useEffect, useState } from 'react';
import { MouseCoordinatesHUD } from './MouseCoordinatesHUD';

interface AnalysisScreenProps {
  currentPath: { x: number; y: number }[];
  diffPercent: number;
  onNext?: () => void;
}

export function AnalysisScreen({ currentPath, diffPercent, onNext }: AnalysisScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [textOpacity, setTextOpacity] = useState(0);
  const [showNext, setShowNext] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingDots, setLoadingDots] = useState(0);

  // Loading dots animation
  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setLoadingDots((prev) => (prev + 1) % 4); // 0, 1, 2, 3 순환
    }, 400); // 400ms마다 점 하나씩 추가/제거

    return () => clearInterval(interval);
  }, [isLoading]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#0D0D0D';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Load previous paths from Google Sheets API
    const loadAndDrawPaths = async () => {
      const API_URL = "https://script.google.com/macros/s/AKfycbx9P5wYHXM8lzr53ceuIUYfXoeK_zxM5UZ0lYjaZzC74OFryfB4blr7MInJxH0Jq81h/exec";
      
      let previousPaths = [];
      try {
        const response = await fetch(API_URL, {
          method: 'GET',
          mode: 'cors',
          cache: 'no-cache'
        });
        if (response.ok) {
          const data = await response.json();
          previousPaths = data.paths || [];
        } else {
          // Fallback to localStorage
          const storedPaths = localStorage.getItem('userPaths');
          previousPaths = storedPaths ? JSON.parse(storedPaths) : [];
        }
      } catch (error) {
        // Silently fallback to localStorage
        const storedPaths = localStorage.getItem('userPaths');
        previousPaths = storedPaths ? JSON.parse(storedPaths) : [];
      }

      // Define darker colors for previous paths
      const darkColors = ['#505050', '#3A3A3A', '#2A2A2A'];

      // Draw all previous paths (except the current one, which is the last one)
      if (previousPaths.length > 1) {
        for (let i = 0; i < previousPaths.length - 1; i++) {
          const path = previousPaths[i];
          const color = darkColors[Math.floor(Math.random() * darkColors.length)]; // Random layer
          
          if (path && path.length > 0) {
            ctx.beginPath();
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            
            ctx.moveTo(path[0].x, path[0].y);
            for (let j = 1; j < path.length; j++) {
              ctx.lineTo(path[j].x, path[j].y);
            }
            ctx.stroke();
          }
        }
      }

      // Draw the current user's path on top with highlighted color
      if (currentPath && currentPath.length > 0) {
        ctx.beginPath();
        ctx.strokeStyle = '#F26800'; // 주황색으로 표시
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        ctx.moveTo(currentPath[0].x, currentPath[0].y);
        for (let i = 1; i < currentPath.length; i++) {
          ctx.lineTo(currentPath[i].x, currentPath[i].y);
        }
        ctx.stroke();
      }

      // 로딩 완료
      setIsLoading(false);
    };

    loadAndDrawPaths();

    // Fade in text animation
    const startTime = Date.now();
    const duration = 1200; // 1.2 seconds

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      setTextOpacity(progress);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    animate();

    // Show "Next" button after 3 seconds
    const timer = setTimeout(() => {
      setShowNext(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, [currentPath]);

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Canvas displaying the user's path */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0"
        style={{ background: '#0D0D0D' }}
      />

      {/* Mouse Coordinates HUD */}
      <MouseCoordinatesHUD />

      {/* Analysis Text - Positioned at bottom-center (same as second screen instructions) */}
      <div
        className="absolute bottom-24 left-1/2 -translate-x-1/2 pointer-events-none text-center"
        style={{
          zIndex: 10,
          opacity: textOpacity,
        }}
      >
        <div
          style={{
            fontFamily: 'Space Mono, monospace',
            fontSize: '20px',
            letterSpacing: '0.05em',
            marginBottom: '8px',
            color: '#DBDBD8',
          }}
        >
          Your circle differs from<br />other users' circles by {(100 - diffPercent).toFixed(1)}%.
        </div>
        <div
          style={{
            fontFamily: 'Ssarakche, sans-serif',
            fontSize: '14px',
            letterSpacing: '0.02em',
            color: '#737373',
            marginBottom: '24px',
          }}
        >
          당신의 원은 다른 사용자의 원과 {(100 - diffPercent).toFixed(1)}% 유사하지 않습니다
        </div>
        
        {/* Next button appears after 3 seconds */}
        {showNext && (
          <div
            style={{
              fontFamily: 'Space Mono, monospace',
              fontSize: '18px',
              letterSpacing: '0.05em',
              color: '#F26800',
              cursor: 'pointer',
              transition: 'opacity 0.2s ease',
              pointerEvents: 'auto',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.7')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            onClick={() => {
              // Add your "Next" button logic here
              console.log('Next button clicked');
              // For now, reload to landing page
              if (onNext) {
                onNext();
              } else {
                window.location.reload();
              }
            }}
          >
            Next
          </div>
        )}
      </div>

      {/* Loading indicator */}
      {isLoading && (
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none text-center"
          style={{
            zIndex: 11,
            color: '#DBDBD8',
            fontFamily: 'Space Mono, monospace',
            fontSize: '24px',
            letterSpacing: '0.05em',
          }}
        >
          Loading{Array(loadingDots).fill('.').join('')}
        </div>
      )}
    </div>
  );
}