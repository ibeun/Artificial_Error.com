import { useRef, useEffect, useState } from 'react';
import { MouseCoordinatesHUD } from './MouseCoordinatesHUD';

interface DrawingCanvasProps {
  guideCirclePosition: { x: number; y: number } | null;
  onCommit: (currentPath: { x: number; y: number }[], diffPercent: number) => void;
}

export function DrawingCanvas({ guideCirclePosition, onCommit }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [closedPathDetected, setClosedPathDetected] = useState(false);
  const [showUndoMessage, setShowUndoMessage] = useState(false);
  const guideCircleRadiusRef = useRef(150);
  const initializedRef = useRef(false);
  const strokeStartPoint = useRef<{ x: number; y: number } | null>(null);
  const strokeLastPoint = useRef<{ x: number; y: number } | null>(null);
  const pathPoints = useRef<{ x: number; y: number }[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear background
    ctx.fillStyle = '#0D0D0D';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid if enabled
    if (showGrid) {
      ctx.strokeStyle = 'rgba(115, 115, 115, 0.12)';
      ctx.lineWidth = 1;
      
      const gridSize = 50;
      
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
    }

    // Draw guide circle once
    if (guideCirclePosition && !initializedRef.current) {
      ctx.strokeStyle = '#DBDBD8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        guideCirclePosition.x,
        guideCirclePosition.y,
        guideCircleRadiusRef.current,
        0,
        Math.PI * 2
      );
      ctx.stroke();
      initializedRef.current = true;
    }
  }, [guideCirclePosition, showGrid]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDrawing(true);

    ctx.strokeStyle = '#F26800';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);

    strokeStartPoint.current = { x, y };
    strokeLastPoint.current = { x, y };
    pathPoints.current = [{ x, y }];
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    if (isDrawing) {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.lineTo(x, y);
      ctx.stroke();

      strokeLastPoint.current = { x, y };
      pathPoints.current.push({ x, y });

      // Check if the path is closed
      if (strokeStartPoint.current && strokeLastPoint.current) {
        const distance = Math.sqrt(
          Math.pow(strokeStartPoint.current.x - strokeLastPoint.current.x, 2) +
          Math.pow(strokeStartPoint.current.y - strokeLastPoint.current.y, 2)
        );
        if (distance < 10) {
          setClosedPathDetected(true);
        }
      }
    }
  };

  const handleMouseUp = () => {
    // Check for closed path when mouse is released
    if (strokeStartPoint.current && strokeLastPoint.current) {
      const distance = Math.sqrt(
        Math.pow(strokeStartPoint.current.x - strokeLastPoint.current.x, 2) +
        Math.pow(strokeStartPoint.current.y - strokeLastPoint.current.y, 2)
      );
      
      const threshold = 25; // 20-30 pixels threshold
      if (distance < threshold) {
        setClosedPathDetected(true);
      }
    }
    
    setIsDrawing(false);
    strokeStartPoint.current = null;
    strokeLastPoint.current = null;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0D0D0D';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Redraw grid if enabled
    if (showGrid) {
      ctx.strokeStyle = 'rgba(115, 115, 115, 0.12)';
      ctx.lineWidth = 1;
      
      const gridSize = 50;
      
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
    }

    // Redraw guide circle
    if (guideCirclePosition) {
      ctx.strokeStyle = '#DBDBD8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        guideCirclePosition.x,
        guideCirclePosition.y,
        guideCircleRadiusRef.current,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }

    setClosedPathDetected(false);
  };

  const handleUndo = () => {
    handleClear();
    setShowUndoMessage(true);
    setTimeout(() => setShowUndoMessage(false), 3000);
  };

  const handleCommit = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Capture the canvas as an image
    const imageData = canvas.toDataURL();
    
    // Get previous circles from Google Sheets API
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
    
    // Calculate circle metrics for difference calculation
    const circleMetrics = calculateCircleMetrics(pathPoints.current);
    
    // Calculate difference percentage
    const diffPercent = calculateDifference(circleMetrics, previousPaths.map(p => calculateCircleMetrics(p)));
    
    // Save the new path to Google Sheets
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        mode: 'cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: pathPoints.current })
      });
      
      // If API fails or returns error, save to localStorage
      if (!response.ok) {
        previousPaths.push(pathPoints.current);
        localStorage.setItem('userPaths', JSON.stringify(previousPaths));
      }
    } catch (error) {
      // Silently fallback to localStorage
      previousPaths.push(pathPoints.current);
      localStorage.setItem('userPaths', JSON.stringify(previousPaths));
    }
    
    // Call the parent component's onCommit handler
    onCommit(pathPoints.current, diffPercent);
  };

  // Calculate circle metrics from path points
  const calculateCircleMetrics = (points: { x: number; y: number }[]) => {
    if (points.length === 0) return { centerX: 0, centerY: 0, radius: 0, area: 0 };
    
    // Calculate center (average of all points)
    const centerX = points.reduce((sum, p) => sum + p.x, 0) / points.length;
    const centerY = points.reduce((sum, p) => sum + p.y, 0) / points.length;
    
    // Calculate average radius
    const radius = points.reduce((sum, p) => {
      const dist = Math.sqrt(Math.pow(p.x - centerX, 2) + Math.pow(p.y - centerY, 2));
      return sum + dist;
    }, 0) / points.length;
    
    // Calculate area
    const area = Math.PI * radius * radius;
    
    return { centerX, centerY, radius, area };
  };

  // Calculate difference percentage compared to previous circles
  const calculateDifference = (
    currentMetrics: { centerX: number; centerY: number; radius: number; area: number },
    previousCircles: { centerX: number; centerY: number; radius: number; area: number }[]
  ): number => {
    if (previousCircles.length === 0) {
      // First circle - return a random percentage between 60-90%
      return Math.random() * 30 + 60;
    }
    
    // Calculate average difference from all previous circles
    const totalDiff = previousCircles.reduce((sum, prev) => {
      // Difference in area (normalized)
      const areaDiff = Math.abs(currentMetrics.area - prev.area) / Math.max(currentMetrics.area, prev.area);
      
      // Difference in radius (normalized)
      const radiusDiff = Math.abs(currentMetrics.radius - prev.radius) / Math.max(currentMetrics.radius, prev.radius);
      
      // Difference in center position (normalized by canvas diagonal)
      const canvasRef = document.querySelector('canvas');
      const diagonal = canvasRef ? Math.sqrt(canvasRef.width ** 2 + canvasRef.height ** 2) : 1000;
      const centerDiff = Math.sqrt(
        Math.pow(currentMetrics.centerX - prev.centerX, 2) + 
        Math.pow(currentMetrics.centerY - prev.centerY, 2)
      ) / diagonal;
      
      // Combined difference (weighted average)
      return sum + (areaDiff * 0.4 + radiusDiff * 0.3 + centerDiff * 0.3);
    }, 0);
    
    const avgDiff = totalDiff / previousCircles.length;
    
    // Convert to percentage (0-100) and clamp
    const diffPercent = Math.min(100, avgDiff * 100);
    
    return diffPercent;
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'g' || e.key === 'G') {
        setShowGrid(prev => !prev);
      } else if (e.key === 'c' || e.key === 'C') {
        handleClear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showGrid, guideCirclePosition]);

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Canvas */}
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="absolute inset-0 cursor-crosshair"
        style={{ background: '#0D0D0D', display: showUndoMessage ? 'none' : 'block' }}
      />

      {/* Bottom-right Mouse Coordinates */}
      <MouseCoordinatesHUD />

      {/* Bilingual Instructions (hidden when closed path detected) */}
      {guideCirclePosition && !closedPathDetected && !showUndoMessage && (
        <div
          className="absolute bottom-24 left-1/2 -translate-x-1/2 pointer-events-none text-center"
          style={{
            zIndex: 10,
          }}
        >
          <div
            style={{
              fontFamily: 'Space Mono, monospace',
              fontSize: '24px',
              letterSpacing: '0.05em',
              marginBottom: '8px',
              color: '#DBDBD8',
            }}
          >
            Draw your own circle.
          </div>
          <div
            style={{
              fontFamily: 'Ssarakche, sans-serif',
              fontSize: '14px',
              letterSpacing: '0.02em',
              color: '#737373',
            }}
          >
            당신만의 원을 그려보세요
          </div>
        </div>
      )}

      {/* Undo and Commit buttons (shown when closed path detected) */}
      {closedPathDetected && !showUndoMessage && (
        <div
          className="absolute bottom-24 left-1/2 -translate-x-1/2 flex gap-8 pointer-events-auto"
          style={{
            zIndex: 10,
          }}
        >
          <button
            onClick={handleUndo}
            style={{
              fontFamily: 'Space Mono, monospace',
              fontSize: '18px',
              letterSpacing: '0.05em',
              color: '#EBF7FF',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '8px 16px',
              transition: 'color 0.2s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#F26800')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#EBF7FF')}
          >
            Undo
          </button>
          <button
            onClick={handleCommit}
            style={{
              fontFamily: 'Space Mono, monospace',
              fontSize: '18px',
              letterSpacing: '0.05em',
              color: '#EBF7FF',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '8px 16px',
              transition: 'color 0.2s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#F26800')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#EBF7FF')}
          >
            Commit
          </button>
        </div>
      )}

      {/* Undo Message (fullscreen like loading page) */}
      {showUndoMessage && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{
            background: '#0D0D0D',
            zIndex: 10,
          }}
        >
          <div className="text-center">
            <div
              style={{
                fontFamily: 'Space Mono, monospace',
                fontSize: '24px',
                letterSpacing: '0.05em',
                marginBottom: '8px',
                color: '#EBF7FF',
              }}
            >
              Do you think your circle isn't perfect?
            </div>
            <div
              style={{
                fontFamily: 'Ssarakche, sans-serif',
                fontSize: '14px',
                letterSpacing: '0.02em',
                color: '#737373',
              }}
            >
              당신의 원이 완벽하지 않다고 생각하나요?
            </div>
          </div>
        </div>
      )}
    </div>
  );
}