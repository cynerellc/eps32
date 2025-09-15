import { useEffect, useRef } from 'react';

export default function DebugConsole({ logs }) {
  const consoleRef = useRef(null);

  // Auto-scroll to bottom when new logs are added
  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [logs]);

  const getLogColor = (type) => {
    switch (type) {
      case 'success': return '#4CAF50';
      case 'error': return '#f44336';
      case 'warning': return '#FFC107';
      case 'info': return '#2196F3';
      case 'send': return '#9C27B0';
      case 'receive': return '#00BCD4';
      case 'audio': return '#FF9800';
      case 'control': return '#795548';
      case 'status': return '#607D8B';
      default: return '#888';
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      fractionalSecondDigits: 3
    });
  };

  const formatData = (data) => {
    if (!data) return '';
    if (typeof data === 'string') return data;
    return JSON.stringify(data, null, 2);
  };

  return (
    <div style={{
      background: '#0f0f23',
      padding: '20px',
      borderRadius: '8px',
      border: '1px solid #333'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '10px'
      }}>
        <h3 style={{ margin: 0, color: '#61dafb' }}>Debug Console</h3>
        <button
          onClick={() => {
            if (logs.length > 0) {
              const logText = logs.map(log =>
                `[${formatTimestamp(log.timestamp)}] [${log.type.toUpperCase()}] ${log.message} ${formatData(log.data)}`
              ).join('\n');

              const blob = new Blob([logText], { type: 'text/plain' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `bodhika-emulator-logs-${Date.now()}.txt`;
              a.click();
              URL.revokeObjectURL(url);
            }
          }}
          style={{
            padding: '6px 12px',
            background: '#333',
            color: '#888',
            border: '1px solid #444',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.85rem'
          }}
        >
          📥 Export Logs
        </button>
      </div>

      <div
        ref={consoleRef}
        style={{
          height: '400px',
          overflowY: 'auto',
          background: '#000',
          padding: '10px',
          borderRadius: '4px',
          fontFamily: 'Consolas, Monaco, monospace',
          fontSize: '0.85rem',
          lineHeight: '1.4'
        }}
      >
        {logs.length === 0 ? (
          <div style={{ color: '#666', textAlign: 'center', padding: '20px' }}>
            No logs yet. Connect to start seeing messages.
          </div>
        ) : (
          logs.map((log, index) => (
            <div key={index} style={{ marginBottom: '8px' }}>
              <span style={{ color: '#666' }}>
                [{formatTimestamp(log.timestamp)}]
              </span>
              {' '}
              <span style={{
                color: getLogColor(log.type),
                fontWeight: 'bold'
              }}>
                [{log.type.toUpperCase()}]
              </span>
              {' '}
              <span style={{ color: '#eee' }}>
                {log.message}
              </span>
              {log.data && (
                <div style={{
                  marginLeft: '20px',
                  marginTop: '4px',
                  color: '#888',
                  fontSize: '0.8rem',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-all'
                }}>
                  {formatData(log.data)}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div style={{
        marginTop: '10px',
        display: 'flex',
        gap: '10px',
        fontSize: '0.75rem',
        opacity: 0.7
      }}>
        <span>Total Logs: {logs.length}</span>
        <span>•</span>
        <span style={{ color: '#4CAF50' }}>● Success</span>
        <span style={{ color: '#f44336' }}>● Error</span>
        <span style={{ color: '#2196F3' }}>● Info</span>
        <span style={{ color: '#00BCD4' }}>● Receive</span>
        <span style={{ color: '#9C27B0' }}>● Send</span>
        <span style={{ color: '#FF9800' }}>● Audio</span>
      </div>
    </div>
  );
}