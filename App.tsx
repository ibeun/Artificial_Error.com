import { useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { DrawingCanvas } from './components/DrawingCanvas';
import { AnalysisScreen } from './components/AnalysisScreen';
import { ClickScreen } from './components/ClickScreen';
import { SecondDrawingCanvas } from './components/SecondDrawingCanvas';
import { SecondAnalysisScreen } from './components/SecondAnalysisScreen';
import { EndingSequence1 } from './components/EndingSequence1';
import { EndingSequence2 } from './components/EndingSequence2';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'landing' | 'drawing' | 'analysis' | 'click' | 'secondDrawing' | 'secondAnalysis' | 'ending1' | 'ending2'>('landing');
  const [clickPosition, setClickPosition] = useState<{ x: number; y: number } | null>(null);
  const [secondClickPosition, setSecondClickPosition] = useState<{ x: number; y: number } | null>(null);
  const [firstCircleRadius, setFirstCircleRadius] = useState(150);
  const [pathData, setPathData] = useState<{ 
    path: { x: number; y: number }[]; 
    diffPercent: number 
  } | null>(null);
  const [secondPathData, setSecondPathData] = useState<{ 
    path: { x: number; y: number }[]; 
    diffPercent: number 
  } | null>(null);

  const handleStart = (position: { x: number; y: number }) => {
    setClickPosition(position);
    setCurrentScreen('drawing');
  };

  const handleCommit = (
    path: { x: number; y: number }[], 
    diffPercent: number
  ) => {
    // Calculate the radius of the first circle
    if (path.length > 0) {
      const centerX = path.reduce((sum, p) => sum + p.x, 0) / path.length;
      const centerY = path.reduce((sum, p) => sum + p.y, 0) / path.length;
      const avgRadius = path.reduce((sum, p) => {
        const dx = p.x - centerX;
        const dy = p.y - centerY;
        return sum + Math.sqrt(dx * dx + dy * dy);
      }, 0) / path.length;
      setFirstCircleRadius(avgRadius);
    }
    
    setPathData({ path, diffPercent });
    setCurrentScreen('analysis');
  };

  const handleNext = () => {
    setCurrentScreen('click');
  };

  const handleClickCoordinate = (x: number, y: number) => {
    setSecondClickPosition({ x, y });
    setCurrentScreen('secondDrawing');
  };

  const handleSecondDrawingComplete = () => {
    // For now, just log completion
    console.log('Second drawing complete!');
  };

  const handleSecondCommit = (
    path: { x: number; y: number }[], 
    diffPercent: number
  ) => {
    setSecondPathData({ path, diffPercent });
    setCurrentScreen('secondAnalysis');
  };

  const handleSecondAnalysisNext = () => {
    setCurrentScreen('ending1');
  };

  const handleEnding1Next = () => {
    setCurrentScreen('ending2');
  };

  return (
    <div className="size-full">
      {currentScreen === 'landing' && (
        <LandingPage onStart={handleStart} />
      )}
      {currentScreen === 'drawing' && (
        <DrawingCanvas guideCirclePosition={clickPosition} onCommit={handleCommit} />
      )}
      {currentScreen === 'analysis' && pathData && (
        <AnalysisScreen 
          currentPath={pathData.path} 
          diffPercent={pathData.diffPercent}
          onNext={handleNext}
        />
      )}
      {currentScreen === 'click' && (
        <ClickScreen onClickCoordinate={handleClickCoordinate} />
      )}
      {currentScreen === 'secondDrawing' && secondClickPosition && (
        <SecondDrawingCanvas 
          clickedPosition={secondClickPosition}
          firstCircleRadius={firstCircleRadius}
          onComplete={handleSecondCommit}
        />
      )}
      {currentScreen === 'secondAnalysis' && secondPathData && (
        <SecondAnalysisScreen 
          currentPath={secondPathData.path} 
          diffPercent={secondPathData.diffPercent}
          onNext={handleSecondAnalysisNext}
        />
      )}
      {currentScreen === 'ending1' && (
        <EndingSequence1 onNext={handleEnding1Next} />
      )}
      {currentScreen === 'ending2' && (
        <EndingSequence2 />
      )}
    </div>
  );
}