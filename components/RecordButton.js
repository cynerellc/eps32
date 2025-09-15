'use client';

import { useState, useEffect, useRef } from 'react';

export default function RecordButton({ onStart, onStop, isActive }) {
  const [isAnimating, setIsAnimating] = useState(false);
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const audioLevelRef = useRef(0);

  // Update audio level for animation
  const updateAudioLevel = (level) => {
    audioLevelRef.current = level;
  };

  // Animation loop for visual feedback
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    let time = 0;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background glow effect when active
      if (isActive) {
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 150);
        const pulseIntensity = Math.sin(time * 0.002) * 0.3 + 0.7;
        gradient.addColorStop(0, `rgba(220, 38, 38, ${0.2 * pulseIntensity})`);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Draw ripple effects when recording
      if (isActive && isAnimating) {
        const numRipples = 3;
        for (let i = 0; i < numRipples; i++) {
          const rippleTime = (time * 0.001 + i * 0.5) % 2;
          if (rippleTime < 1) {
            ctx.beginPath();
            ctx.arc(centerX, centerY, 40 + rippleTime * 60, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(220, 38, 38, ${(1 - rippleTime) * 0.5})`;
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        }

        // Audio level visualization
        const audioScale = 1 + audioLevelRef.current * 0.3;
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.scale(audioScale, audioScale);

        // Draw speaking animation bars
        const barCount = 12;
        for (let i = 0; i < barCount; i++) {
          const angle = (i / barCount) * Math.PI * 2;
          const barHeight = 10 + Math.sin(time * 0.01 + i) * 5 * audioLevelRef.current;
          const x = Math.cos(angle) * 50;
          const y = Math.sin(angle) * 50;

          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle);
          ctx.fillStyle = `rgba(220, 38, 38, ${0.6 + audioLevelRef.current * 0.4})`;
          ctx.fillRect(-2, 0, 4, barHeight);
          ctx.restore();
        }
        ctx.restore();
      }

      time += 16;
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive, isAnimating]);

  // Handle button click
  const handleClick = () => {
    if (isActive) {
      setIsAnimating(false);
      onStop();
    } else {
      setIsAnimating(true);
      onStart();
    }
  };

  return (
    <div style={{
      position: 'relative',
      width: '200px',
      height: '200px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      {/* Canvas for animations */}
      <canvas
        ref={canvasRef}
        width={200}
        height={200}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          pointerEvents: 'none'
        }}
      />

      {/* Main button */}
      <button
        onClick={handleClick}
        style={{
          width: '80px',
          height: '80px',
          borderRadius: isActive ? '15px' : '50%',
          background: isActive
            ? 'linear-gradient(135deg, #1a1a2e 0%, #0f0f23 100%)'
            : 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
          border: '2px solid rgba(255, 255, 255, 0.1)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: isActive ? 'scale(0.95)' : 'scale(1)',
          boxShadow: isActive
            ? 'inset 0 4px 20px rgba(0, 0, 0, 0.3), 0 0 40px rgba(220, 38, 38, 0.3)'
            : '0 4px 20px rgba(0, 0, 0, 0.2), 0 0 30px rgba(220, 38, 38, 0.2)',
          position: 'relative',
          zIndex: 10
        }}
        onMouseEnter={(e) => {
          e.target.style.transform = isActive ? 'scale(0.9)' : 'scale(1.05)';
        }}
        onMouseLeave={(e) => {
          e.target.style.transform = isActive ? 'scale(0.95)' : 'scale(1)';
        }}
      >
        <svg
          viewBox="0 0 100 100"
          width="32"
          height="32"
          style={{
            transition: 'all 0.3s ease'
          }}
        >
          {isActive ? (
            // Stop icon (square)
            <rect
              x="25"
              y="25"
              width="50"
              height="50"
              rx="8"
              fill="#ffffff"
            />
          ) : (
            // Start icon (circle)
            <circle
              cx="50"
              cy="50"
              r="35"
              fill="#ffffff"
            />
          )}
        </svg>
      </button>

      {/* Status text */}
      <div style={{
        position: 'absolute',
        bottom: '-30px',
        left: '50%',
        transform: 'translateX(-50%)',
        color: isActive ? '#dc2626' : '#666',
        fontSize: '14px',
        fontWeight: 'bold',
        letterSpacing: '1px',
        textTransform: 'uppercase',
        transition: 'all 0.3s ease'
      }}>
        {isActive ? 'Recording' : 'Ready'}
      </div>
    </div>
  );
}