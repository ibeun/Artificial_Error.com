import { useState, useEffect } from 'react';
import { MouseCoordinatesHUD } from './MouseCoordinatesHUD';

interface EndingSequence1Props {
  onNext: () => void;
}

export function EndingSequence1({ onNext }: EndingSequence1Props) {
  const [currentStep, setCurrentStep] = useState(1);
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    // Fade in first message
    setTimeout(() => setOpacity(1), 100);

    // Show second message after 3 seconds
    const timer1 = setTimeout(() => {
      setOpacity(0);
      setTimeout(() => {
        setCurrentStep(2);
        setTimeout(() => setOpacity(1), 100);
      }, 500);
    }, 3000);

    // Go to next sequence after 6 seconds (3s + 3s)
    const timer2 = setTimeout(() => {
      onNext();
    }, 6000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [onNext]);

  return (
    <div className="relative w-full h-screen overflow-hidden" style={{ background: '#0D0D0D' }}>
      {/* Mouse Coordinates HUD */}
      <MouseCoordinatesHUD />

      {/* Message Display */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div 
          className="text-center"
          style={{
            opacity: opacity,
            transition: 'opacity 0.5s ease',
          }}
        >
          {currentStep === 1 && (
            <>
              <div
                style={{
                  fontFamily: 'Space Mono, monospace',
                  fontSize: '24px',
                  letterSpacing: '0.05em',
                  marginBottom: '8px',
                  color: '#EBF7FF',
                }}
              >
                How do you think about your error?
              </div>
              <div
                style={{
                  fontFamily: 'Ssarakche, sans-serif',
                  fontSize: '14px',
                  letterSpacing: '0.02em',
                  color: '#737373',
                }}
              >
                당신의 오차를 어떻게 생각하시나요?
              </div>
            </>
          )}

          {currentStep === 2 && (
            <>
              <div
                style={{
                  fontFamily: 'Space Mono, monospace',
                  fontSize: '24px',
                  letterSpacing: '0.05em',
                  marginBottom: '8px',
                  color: '#EBF7FF',
                }}
              >
                Does it make you feel embarrassed?
              </div>
              <div
                style={{
                  fontFamily: 'Ssarakche, sans-serif',
                  fontSize: '14px',
                  letterSpacing: '0.02em',
                  color: '#737373',
                }}
              >
                그 오차가 당신을 불안하게 만들었나요?
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}