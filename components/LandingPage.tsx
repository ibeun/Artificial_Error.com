import { useState, useEffect, useRef } from 'react';
import { MouseCoordinatesHUD } from './MouseCoordinatesHUD';

interface Particle {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  size: number;
  baseX: number;
  baseY: number;
}

interface LandingPageProps {
  onStart: (position: { x: number; y: number }) => void;
}

export function LandingPage({ onStart }: LandingPageProps) {
  const [isHovering, setIsHovering] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>();
  const mouseRef = useRef({ x: 0, y: 0 });
  const isFormedRef = useRef(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleStartClick = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Use the actual mouse click position, not canvas center
    onStart({ x: mouseRef.current.x, y: mouseRef.current.y });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    if (canvas.width === 0 || canvas.height === 0) return;

    // Create text to get particle positions
    ctx.font = 'bold 120px Space Mono';
    ctx.fillStyle = '#F26800';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    ctx.fillText('Start', centerX, centerY);

    // Get pixel data to create particles
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    const particles: Particle[] = [];
    
    // Sample pixels to create particles (every 4th pixel with random skipping)
    for (let y = 0; y < canvas.height; y += 4) {
      for (let x = 0; x < canvas.width; x += 4) {
        const index = (y * canvas.width + x) * 4;
        const alpha = pixels[index + 3];
        
        // Randomly skip some particles to create organic gaps (15% skip rate)
        if (alpha > 128 && Math.random() > 0.15) {
          // Random start position from far away in random direction
          const angle = Math.random() * Math.PI * 2;
          const distance = 1000 + Math.random() * 500;
          const startX = x + Math.cos(angle) * distance;
          const startY = y + Math.sin(angle) * distance;
          
          // Increased random jitter for organic, scattered distribution
          const jitterAmount = 6 + Math.random() * 3; // 6-9 pixels of jitter
          const jitterX = (Math.random() - 0.5) * jitterAmount;
          const jitterY = (Math.random() - 0.5) * jitterAmount;
          
          particles.push({
            x: startX,
            y: startY,
            targetX: x + jitterX,
            targetY: y + jitterY,
            baseX: x + jitterX,
            baseY: y + jitterY,
            vx: 0,
            vy: 0,
            size: Math.random() * 2 + 0.8,
          });
        }
      }
    }

    particlesRef.current = particles;

    // Animation loop
    let frameCount = 0;
    const animate = () => {
      frameCount++;
      ctx.fillStyle = '#0D0D0D';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      let allFormed = true;

      particlesRef.current.forEach((particle) => {
        // Normal mode: convergence and interaction
        const dxToBase = particle.baseX - particle.x;
        const dyToBase = particle.baseY - particle.y;
        const distanceToBase = Math.sqrt(dxToBase * dxToBase + dyToBase * dyToBase);
        
        if (distanceToBase > 2) {
          allFormed = false;
        }

        // After particles are formed, add subtle mouse attraction
        if (isFormedRef.current) {
          // Calculate distance from particle's base position to mouse
          const dxToMouse = mouseRef.current.x - particle.baseX;
          const dyToMouse = mouseRef.current.y - particle.baseY;
          const distanceToMouse = Math.sqrt(dxToMouse * dxToMouse + dyToMouse * dyToMouse);
          
          // Only attract particles within a larger radius for more visible effect
          const attractionRadius = 150;
          
          if (distanceToMouse < attractionRadius) {
            // Stronger magnetic attraction - particles move noticeably
            const influence = 0.15 * (1 - distanceToMouse / attractionRadius);
            const maxDisplacement = 25; // Allow particles to move further
              
            let offsetX = dxToMouse * influence;
            let offsetY = dyToMouse * influence;
              
            // Clamp the offset to prevent excessive movement
            const offsetMagnitude = Math.sqrt(offsetX * offsetX + offsetY * offsetY);
            if (offsetMagnitude > maxDisplacement) {
              offsetX = (offsetX / offsetMagnitude) * maxDisplacement;
              offsetY = (offsetY / offsetMagnitude) * maxDisplacement;
            }
              
            particle.targetX = particle.baseX + offsetX;
            particle.targetY = particle.baseY + offsetY;
          } else {
            // Gently return to base position - VERY SOFT anchor
            particle.targetX = particle.baseX;
            particle.targetY = particle.baseY;
          }
        } else {
          // During initial formation
          particle.targetX = particle.baseX;
          particle.targetY = particle.baseY;
        }

        // Smooth movement towards target
        const dx = particle.targetX - particle.x;
        const dy = particle.targetY - particle.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0.1) {
          // Stronger acceleration for more visible movement
          particle.vx += dx * 0.004;
          particle.vy += dy * 0.004;
          
          // Lighter damping for more fluid, visible motion
          particle.vx *= 0.88;
          particle.vy *= 0.88;
          
          particle.x += particle.vx;
          particle.y += particle.vy;
        } else {
          // Completely stop when close enough - no constant jitter
          particle.x = particle.targetX;
          particle.y = particle.targetY;
          particle.vx = 0;
          particle.vy = 0;
        }

        // Draw particle
        const baseOpacity = (isHovering ? 1 : 0.9);
        
        ctx.fillStyle = `rgba(242, 104, 0, ${baseOpacity})`;
        ctx.fillRect(
          Math.floor(particle.x),
          Math.floor(particle.y),
          particle.size,
          particle.size
        );
        
        // Add subtle glow for depth
        ctx.fillStyle = `rgba(242, 104, 0, ${baseOpacity * 0.3})`;
        ctx.fillRect(
          Math.floor(particle.x - 0.5),
          Math.floor(particle.y - 0.5),
          particle.size + 1,
          particle.size + 1
        );
      });

      // Check if all particles have formed the text
      if (allFormed && frameCount > 180) {
        isFormedRef.current = true;
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, []); // Remove isHovering dependency to prevent reloading

  return (
    <div className="fixed inset-0">
      {/* Particle Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0"
        style={{ background: '#0D0D0D' }}
      />

      {/* Invisible button overlay for click detection */}
      <button
        onClick={handleStartClick}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer bg-transparent border-0 outline-none"
        style={{
          width: '400px',
          height: '150px',
        }}
        aria-label="Start"
      />

      {/* Mouse Coordinates HUD */}
      <MouseCoordinatesHUD />
    </div>
  );
}