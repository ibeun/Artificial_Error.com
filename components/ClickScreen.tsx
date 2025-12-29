import { MouseCoordinatesHUD } from './MouseCoordinatesHUD';

interface ClickScreenProps {
  onClickCoordinate: (x: number, y: number) => void;
}

export function ClickScreen({ onClickCoordinate }: ClickScreenProps) {
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const x = e.clientX;
    const y = e.clientY;
    onClickCoordinate(x, y);
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100vh',
        backgroundColor: '#0D0D0D',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        cursor: 'crosshair',
      }}
      onClick={handleClick}
    >
      {/* Click 텍스트 중앙에 표시 */}
      <div
        style={{
          fontFamily: 'Space Mono, monospace',
          fontSize: '70px',
          fontWeight: 'bold',
          color: '#F26800',
          cursor: 'crosshair',
        }}
      >
        Click
      </div>

      {/* 마우스 좌표 HUD */}
      <MouseCoordinatesHUD />
    </div>
  );
}