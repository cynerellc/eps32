import { useState, useEffect } from 'react';

export default function AudioControls({ isRecording, isConnected, onStartRecording, onStopRecording }) {
  const [audioLevel, setAudioLevel] = useState(0);

  // Simulate audio level meter when recording
  useEffect(() => {
    if (isRecording) {
      const interval = setInterval(() => {
        setAudioLevel(Math.random() * 100);
      }, 100);
      return () => clearInterval(interval);
    } else {
      setAudioLevel(0);
    }
  }, [isRecording]);

  return (
    <div style={{
      background: '#0f0f23',
      padding: '20px',
      borderRadius: '8px',
      border: '1px solid #333'
    }}>
      <h3 style={{ marginTop: 0, color: '#61dafb' }}>Audio Controls</h3>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        marginBottom: '15px'
      }}>
        <span style={{ marginRight: '10px' }}>Status:</span>
        <span style={{
          color: isRecording ? '#4CAF50' : '#666',
          fontWeight: 'bold'
        }}>
          {isRecording ? '🔴 Recording' : '⭕ Idle'}
        </span>
      </div>

      {/* Audio Level Meter */}
      <div style={{
        marginBottom: '15px'
      }}>
        <div style={{
          fontSize: '0.9rem',
          marginBottom: '5px',
          opacity: 0.8
        }}>
          Audio Level
        </div>
        <div style={{
          width: '100%',
          height: '20px',
          background: '#222',
          borderRadius: '10px',
          overflow: 'hidden',
          position: 'relative'
        }}>
          <div style={{
            width: `${audioLevel}%`,
            height: '100%',
            background: `linear-gradient(90deg,
              #4CAF50 0%,
              #4CAF50 60%,
              #FFC107 80%,
              #f44336 100%)`,
            transition: 'width 0.1s',
            borderRadius: '10px'
          }} />
        </div>
      </div>

      <div style={{
        display: 'flex',
        gap: '10px',
        marginBottom: '15px'
      }}>
        <button
          onClick={onStartRecording}
          disabled={!isConnected || isRecording}
          style={{
            flex: 1,
            padding: '12px',
            background: isRecording ? '#333' : '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: !isConnected || isRecording ? 'not-allowed' : 'pointer',
            opacity: !isConnected || isRecording ? 0.5 : 1,
            fontSize: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}
        >
          🎤 Start Recording
        </button>

        <button
          onClick={onStopRecording}
          disabled={!isRecording}
          style={{
            flex: 1,
            padding: '12px',
            background: !isRecording ? '#333' : '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: !isRecording ? 'not-allowed' : 'pointer',
            opacity: !isRecording ? 0.5 : 1,
            fontSize: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}
        >
          ⏹️ Stop Recording
        </button>
      </div>

      <div style={{
        fontSize: '0.85rem',
        opacity: 0.7,
        padding: '10px',
        background: '#1a1a2e',
        borderRadius: '4px',
        border: '1px solid #333'
      }}>
        <strong>Audio Format:</strong><br />
        Input: PCM 16-bit, 16kHz mono<br />
        Output: PCM 16-bit, 24kHz mono
      </div>
    </div>
  );
}