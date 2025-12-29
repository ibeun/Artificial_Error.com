import { useRef, useEffect, useState } from 'react';
import { MouseCoordinatesHUD } from './MouseCoordinatesHUD';

interface SecondDrawingCanvasProps {
  clickedPosition: { x: number; y: number };
  firstCircleRadius: number;
  onComplete: (currentPath: { x: number; y: number }[], diffPercent: number) => void;
}

export function SecondDrawingCanvas({ clickedPosition, firstCircleRadius, onComplete }: SecondDrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [closedPathDetected, setClosedPathDetected] = useState(false);
  const [showUndoMessage, setShowUndoMessage] = useState(false);
  const strokeStartPoint = useRef<{ x: number; y: number } | null>(null);
  const strokeLastPoint = useRef<{ x: number; y: number } | null>(null);
  const pathPoints = useRef<{ x: number; y: number }[]>([]);
  // Always use 1.7x of the first guide circle (150px), not the user's drawn circle
  const guideCircleRadius = 150 * 1.7; // 255px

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

    // Draw guide circle at clicked position with 1.3x size
    ctx.strokeStyle = '#DBDBD8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(
      clickedPosition.x,
      clickedPosition.y,
      guideCircleRadius,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }, [clickedPosition, guideCircleRadius, showGrid]);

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
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!isDrawing) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();

    strokeLastPoint.current = { x, y };
    pathPoints.current.push({ x, y });
  };

  const handleMouseUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    // Check if path is closed (close to start point)
    if (strokeStartPoint.current && strokeLastPoint.current) {
      const dx = strokeStartPoint.current.x - strokeLastPoint.current.x;
      const dy = strokeStartPoint.current.y - strokeLastPoint.current.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      // If the end is close enough to the start, hide grid and show buttons
      if (distance < 30) {
        setClosedPathDetected(true);
      }
    }

    strokeStartPoint.current = null;
    strokeLastPoint.current = null;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#0D0D0D';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Redraw grid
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
    ctx.strokeStyle = '#DBDBD8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(
      clickedPosition.x,
      clickedPosition.y,
      guideCircleRadius,
      0,
      Math.PI * 2
    );
    ctx.stroke();

    // Reset path and state
    pathPoints.current = [];
    setClosedPathDetected(false);
    setShowGrid(true);
    
    // Show undo message
    setShowUndoMessage(true);
    
    // Hide message after 3 seconds
    setTimeout(() => {
      setShowUndoMessage(false);
    }, 3000);
  };

  const handleCommit = async () => {
    // Save second circle path to localStorage
    const secondCirclePath = pathPoints.current;
    localStorage.setItem('secondCirclePath', JSON.stringify(secondCirclePath));
    
    // Save to Google Sheets (second circles database)
    try {
      const SHEET_ID = '1Y7bejIjDG90VgqcAZ-vKz2oERTtOVd0nfczrDJf7WRk';
      const SHEET_NAME = 'SecondCircles'; // Different sheet for second circles
      const API_KEY = 'AIzaSyDl-jxbIf0Oj64tNAEDkJlz1r_KlbG1TJY';
      
      // Calculate center of the drawn circle
      let sumX = 0;
      let sumY = 0;
      secondCirclePath.forEach(point => {
        sumX += point.x;
        sumY += point.y;
      });
      const centerX = sumX / secondCirclePath.length;
      const centerY = sumY / secondCirclePath.length;
      
      // Calculate radius
      let sumDist = 0;
      secondCirclePath.forEach(point => {
        const dx = point.x - centerX;
        const dy = point.y - centerY;
        sumDist += Math.sqrt(dx * dx + dy * dy);
      });
      const radius = sumDist / secondCirclePath.length;
      
      const timestamp = new Date().toISOString();
      
      // Append data to Google Sheets
      await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${SHEET_NAME}!A:E:append?valueInputOption=RAW&key=${API_KEY}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            values: [
              [
                timestamp,
                centerX.toFixed(2),
                centerY.toFixed(2),
                radius.toFixed(2),
                JSON.stringify(secondCirclePath),
              ],
            ],
          }),
        }
      );
    } catch (error) {
      console.error('Failed to save second circle to Google Sheets:', error);
    }
    
    // Calculate difference percentage
    const firstCirclePath = JSON.parse(localStorage.getItem('firstCirclePath') || '[]');
    const diffPercent = calculateDifferencePercentage(firstCirclePath, secondCirclePath);
    
    // Call completion handler
    onComplete(secondCirclePath, diffPercent);
  };

  const calculateDifferencePercentage = (path1: { x: number; y: number }[], path2: { x: number; y: number }[]): number => {
    if (path1.length !== path2.length) return 100; // If lengths are different, consider as 100% different

    let totalDistance = 0;
    for (let i = 0; i < path1.length; i++) {
      const dx = path1[i].x - path2[i].x;
      const dy = path1[i].y - path2[i].y;
      totalDistance += Math.sqrt(dx * dx + dy * dy);
    }

    const averageDistance = totalDistance / path1.length;
    const maxDistance = Math.sqrt(canvasRef.current!.width * canvasRef.current!.width + canvasRef.current!.height * canvasRef.current!.height);
    return (averageDistance / maxDistance) * 100;
  };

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
        style={{ background: '#0D0D0D' }}
      />

      {/* Bottom-right Mouse Coordinates */}
      <MouseCoordinatesHUD />

      {/* Bilingual Instructions (hidden when closed path detected) */}
      {!closedPathDetected && !showUndoMessage && (
        <div
          className="absolute bottom-24 left-1/2 -translate-x-1/2 pointer-events-none text-center"
          style={{ zIndex: 10 }}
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
            Draw your own circle again.
          </div>
          <div
            style={{
              fontFamily: 'Ssarakche, sans-serif',
              fontSize: '14px',
              letterSpacing: '0.02em',
              color: '#737373',
            }}
          >
            다시 당신만의 원을 그리세요
          </div>
        </div>
      )}

      {/* Undo and Commit buttons (shown when closed path detected) */}
      {closedPathDetected && !showUndoMessage && (
        <div
          className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-8 pointer-events-auto"
          style={{ zIndex: 10 }}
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