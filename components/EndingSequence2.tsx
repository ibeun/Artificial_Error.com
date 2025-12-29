import { useState, useEffect } from 'react';
import { MouseCoordinatesHUD } from './MouseCoordinatesHUD';

interface EndingSequence2Props {}

export function EndingSequence2({}: EndingSequence2Props) {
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

    // Show third message after 6 seconds (3s + 3s)
    const timer2 = setTimeout(() => {
      setOpacity(0);
      setTimeout(() => {
        setCurrentStep(3);
        setTimeout(() => setOpacity(1), 100);
      }, 500);
    }, 6000);

    // Final message stays on screen (no auto-complete)

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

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
                Error is born from your own hand.
              </div>
              <div
                style={{
                  fontFamily: 'Ssarakche, sans-serif',
                  fontSize: '14px',
                  letterSpacing: '0.02em',
                  color: '#737373',
                }}
              >
                오차는 당신의 손에서만 나옵니다.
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
                Don't fear it.
              </div>
              <div
                style={{
                  fontFamily: 'Ssarakche, sans-serif',
                  fontSize: '14px',
                  letterSpacing: '0.02em',
                  color: '#737373',
                }}
              >
                두려워하지 마세요
              </div>
            </>
          )}

          {currentStep === 3 && (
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
                <span style={{ color: '#F26800' }}>Artificial error</span> is your unique <span style={{ color: '#F26800' }}>Originality</span>.
              </div>
              <div
                style={{
                  fontFamily: 'Ssarakche, sans-serif',
                  fontSize: '14px',
                  letterSpacing: '0.02em',
                  color: '#737373',
                }}
              >
                인위적인 오차는 당신만의 <span style={{ color: '#F26800' }}>Originality</span>입니다.
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}