'use client';

import { useState, useEffect, useRef } from 'react';
import RecordButton from '../components/RecordButton';
import config from '../config/api';

export default function EmulatorPage() {
  const [isActive, setIsActive] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [debugLogs, setDebugLogs] = useState([]);

  const wsRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioContextRef = useRef(null);
  const scriptProcessorRef = useRef(null);
  const isRecordingRef = useRef(false);
  const playbackContextRef = useRef(null);
  const audioQueueRef = useRef([]);
  const isPlayingRef = useRef(false);
  const nextStartTimeRef = useRef(0);

  const [deviceId] = useState(() => {
    if (typeof window !== 'undefined') {
      return `EMULATOR_${Date.now()}`;
    }
    return 'EMULATOR_DEFAULT';
  });

  const addLog = (type, message, data = null) => {
    const timestamp = new Date().toISOString();
    const log = {
      timestamp,
      type,
      message,
      data
    };
    setDebugLogs(prev => [...prev.slice(-99), log]);

    const colors = {
      info: 'color: #2196F3',
      success: 'color: #4CAF50',
      error: 'color: #f44336',
      warning: 'color: #FFC107',
      audio: 'color: #9C27B0',
      receive: 'color: #00BCD4',
      send: 'color: #FF9800',
      status: 'color: #607D8B',
      control: 'color: #795548'
    };

    console.log(
      `%c[${type.toUpperCase()}] ${timestamp.split('T')[1]} - ${message}`,
      colors[type] || 'color: #666',
      data || ''
    );
  };

  const connect = () => {
    return new Promise((resolve, reject) => {
      addLog('info', 'Connecting to server...');

      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        addLog('warning', 'Already connected');
        resolve();
        return;
      }

      const wsUrl = `${config.wsUrl}?device_id=${deviceId}`;
      addLog('info', `Connecting to: ${wsUrl}`);

      try {
        const ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          addLog('success', 'WebSocket connection opened');

          const handshake = {
            type: 'handshake',
            data: {
              deviceId: deviceId,
              deviceType: 'emulator',
              capabilities: {
                audioFormat: 'pcm16',
                sampleRate: 16000,
                channels: 1
              },
              version: '1.0.0'
            }
          };

          ws.send(JSON.stringify(handshake));
          addLog('send', 'Handshake sent', handshake);
        };

        ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data);

            switch (message.type) {
              case 'handshake_ack':
                setIsConnected(true);
                addLog('success', 'Connected to server');
                resolve();
                break;

              case 'audio_output':
                addLog('audio', 'Audio output received');
                handleAudioOutput(message.data);
                break;

              case 'status':
                addLog('status', message.data.message);
                break;

              case 'error':
                addLog('error', message.data.message);
                break;

              case 'control':
                addLog('control', `Command: ${message.command}`);
                if (message.command === 'interrupted' || message.command === 'turn_complete') {
                  audioQueueRef.current = [];
                  nextStartTimeRef.current = 0;
                }
                break;

              default:
                addLog('info', `Unknown message type: ${message.type}`);
            }
          } catch (error) {
            addLog('error', 'Failed to parse message', error.message);
          }
        };

        ws.onerror = (error) => {
          addLog('error', 'WebSocket error', error.toString());
          reject(error);
        };

        ws.onclose = (event) => {
          addLog('info', 'WebSocket closed', {
            code: event.code,
            reason: event.reason || 'No reason provided'
          });
          setIsConnected(false);
          wsRef.current = null;
        };

        wsRef.current = ws;

      } catch (error) {
        addLog('error', 'Failed to create WebSocket', error.toString());
        reject(error);
      }
    });
  };

  const disconnect = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
      addLog('info', 'Disconnected from server');
    }

    audioQueueRef.current = [];
    isPlayingRef.current = false;
    if (playbackContextRef.current) {
      playbackContextRef.current.close();
      playbackContextRef.current = null;
    }
  };

  const startRecording = async () => {
    try {
      addLog('info', 'Requesting microphone access...');

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          sampleSize: 16,
          echoCancellation: true,
          noiseSuppression: true
        }
      });

      mediaStreamRef.current = stream;

      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)({
        sampleRate: 16000
      });

      const source = audioContextRef.current.createMediaStreamSource(stream);
      const processor = audioContextRef.current.createScriptProcessor(4096, 1, 1);
      let chunkCount = 0;
      let silenceCount = 0;
      const SILENCE_THRESHOLD = 0.01;
      const MAX_SILENCE_CHUNKS = 10;

      processor.onaudioprocess = (e) => {
        if (!isRecordingRef.current) {
          return;
        }

        const inputData = e.inputBuffer.getChannelData(0);
        const maxValue = Math.max(...inputData.map(Math.abs));
        const audioLevel = maxValue * 100;

        if (audioLevel < SILENCE_THRESHOLD * 100) {
          silenceCount++;
          if (silenceCount > MAX_SILENCE_CHUNKS) {
            return;
          }
        } else {
          silenceCount = 0;
        }

        const pcmData = convertFloat32ToInt16(inputData);
        const base64Audio = arrayBufferToBase64(pcmData.buffer);

        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          const message = {
            type: 'audio_input',
            data: {
              audio: base64Audio,
              mimeType: 'audio/pcm;rate=16000',
              timestamp: Date.now()
            }
          };

          wsRef.current.send(JSON.stringify(message));
          chunkCount++;

          if (chunkCount === 1 || chunkCount % 10 === 0) {
            addLog('audio', `Sent chunk #${chunkCount} (level: ${audioLevel.toFixed(1)}%)`);
          }
        }
      };

      source.connect(processor);
      processor.connect(audioContextRef.current.destination);
      scriptProcessorRef.current = processor;

      setIsRecording(true);
      isRecordingRef.current = true;
      addLog('success', 'Recording started');

      if (wsRef.current) {
        wsRef.current.send(JSON.stringify({
          type: 'control',
          command: 'start_session',
          data: { mode: 'conversation' }
        }));
      }

    } catch (error) {
      addLog('error', 'Failed to start recording', error.message);
      throw error;
    }
  };

  const stopRecording = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }

    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    setIsRecording(false);
    isRecordingRef.current = false;
    addLog('info', 'Recording stopped');

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'control',
        command: 'stop_session',
        data: {}
      }));
    }
  };

  const handleStart = async () => {
    try {
      await connect();
      await startRecording();
      setIsActive(true);
    } catch (error) {
      addLog('error', 'Failed to start', error.message);
      setIsActive(false);
    }
  };

  const handleStop = () => {
    stopRecording();
    disconnect();
    setIsActive(false);
  };

  const processAudioQueue = async () => {
    if (isPlayingRef.current || audioQueueRef.current.length === 0) {
      return;
    }

    isPlayingRef.current = true;
    const audioItem = audioQueueRef.current.shift();

    try {
      const currentTime = playbackContextRef.current.currentTime;
      nextStartTimeRef.current = Math.max(nextStartTimeRef.current, currentTime);

      const source = playbackContextRef.current.createBufferSource();
      source.buffer = audioItem.buffer;
      source.connect(playbackContextRef.current.destination);

      source.onended = () => {
        isPlayingRef.current = false;
        processAudioQueue();
      };

      source.start(nextStartTimeRef.current);
      nextStartTimeRef.current += audioItem.buffer.duration;

      addLog('audio', `Playing chunk ${audioItem.id}`);
    } catch (error) {
      addLog('error', `Failed to play audio: ${error.message}`);
      isPlayingRef.current = false;
      processAudioQueue();
    }
  };

  const handleAudioOutput = async (data) => {
    try {
      if (!data.audio) {
        addLog('error', 'No audio data in message');
        return;
      }

      if (!playbackContextRef.current) {
        playbackContextRef.current = new (window.AudioContext || window.webkitAudioContext)({
          sampleRate: 24000
        });
        nextStartTimeRef.current = playbackContextRef.current.currentTime;
        addLog('audio', 'Initialized playback context');
      }

      const audioData = base64ToArrayBuffer(data.audio);
      const int16Array = new Int16Array(audioData);

      const float32Array = new Float32Array(int16Array.length);
      for (let i = 0; i < int16Array.length; i++) {
        float32Array[i] = int16Array[i] / 32768.0;
      }

      const audioBuffer = playbackContextRef.current.createBuffer(1, float32Array.length, 24000);
      audioBuffer.copyToChannel(float32Array, 0);

      const audioId = Date.now();
      audioQueueRef.current.push({
        id: audioId,
        buffer: audioBuffer,
        timestamp: Date.now()
      });

      addLog('audio', `Audio chunk ${audioId} queued`);
      processAudioQueue();

    } catch (error) {
      addLog('error', `Failed to handle audio: ${error.message}`);
    }
  };

  const convertFloat32ToInt16 = (float32Array) => {
    const int16Array = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    return int16Array;
  };

  const arrayBufferToBase64 = (buffer) => {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const base64ToArrayBuffer = (base64) => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  };

  useEffect(() => {
    addLog('info', 'Emulator initialized');
    addLog('info', `Device ID: ${deviceId}`);

    return () => {
      disconnect();
    };
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Title */}
      <h1 style={{
        fontSize: '2.5rem',
        fontWeight: '300',
        letterSpacing: '2px',
        marginBottom: '60px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        textAlign: 'center'
      }}>
        Bodhika ESP32
      </h1>

      {/* Record Button */}
      <RecordButton
        onStart={handleStart}
        onStop={handleStop}
        isActive={isActive}
      />

      {/* Debug Console (Hidden by default, can be toggled with a key) */}
      {process.env.NODE_ENV === 'development' && (
        <div style={{
          position: 'fixed',
          bottom: 20,
          right: 20,
          width: '400px',
          maxHeight: '200px',
          overflow: 'auto',
          background: 'rgba(0, 0, 0, 0.8)',
          padding: '10px',
          borderRadius: '8px',
          fontSize: '10px',
          fontFamily: 'monospace',
          color: '#aaa',
          display: 'none'
        }}>
          {debugLogs.slice(-10).map((log, index) => (
            <div key={index} style={{ marginBottom: '2px' }}>
              [{log.type}] {log.message}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}