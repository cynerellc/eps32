export default function ConnectionStatus({ status, sessionId, deviceId, onConnect, onDisconnect }) {
  const getStatusColor = () => {
    switch (status) {
      case 'connected': return '#4CAF50';
      case 'connecting': return '#FFC107';
      case 'handshaking': return '#2196F3';
      case 'error': return '#f44336';
      default: return '#666';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'connected': return 'Connected';
      case 'connecting': return 'Connecting...';
      case 'handshaking': return 'Handshaking...';
      case 'error': return 'Connection Error';
      default: return 'Disconnected';
    }
  };

  return (
    <div style={{
      background: '#0f0f23',
      padding: '20px',
      borderRadius: '8px',
      border: '1px solid #333'
    }}>
      <h3 style={{ marginTop: 0, color: '#61dafb' }}>Connection Status</h3>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        marginBottom: '15px'
      }}>
        <div style={{
          width: '12px',
          height: '12px',
          borderRadius: '50%',
          backgroundColor: getStatusColor(),
          marginRight: '10px',
          animation: status === 'connecting' || status === 'handshaking' ? 'pulse 1s infinite' : 'none'
        }} />
        <span style={{ fontSize: '1.1rem' }}>{getStatusText()}</span>
      </div>

      <div style={{ fontSize: '0.9rem', opacity: 0.8, marginBottom: '5px' }}>
        <strong>Device ID:</strong> {deviceId}
      </div>

      {sessionId && (
        <div style={{ fontSize: '0.9rem', opacity: 0.8, marginBottom: '15px' }}>
          <strong>Session ID:</strong> {sessionId}
        </div>
      )}

      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={onConnect}
          disabled={status === 'connected' || status === 'connecting'}
          style={{
            padding: '8px 16px',
            background: status === 'connected' ? '#333' : '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: status === 'connected' ? 'not-allowed' : 'pointer',
            opacity: status === 'connected' || status === 'connecting' ? 0.5 : 1
          }}
        >
          Connect
        </button>

        <button
          onClick={onDisconnect}
          disabled={status === 'disconnected'}
          style={{
            padding: '8px 16px',
            background: status === 'disconnected' ? '#333' : '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: status === 'disconnected' ? 'not-allowed' : 'pointer',
            opacity: status === 'disconnected' ? 0.5 : 1
          }}
        >
          Disconnect
        </button>
      </div>

      <style jsx>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}