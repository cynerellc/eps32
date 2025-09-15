// API Configuration
const config = {
  // Use environment variable if available, otherwise use default
  wsUrl: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001',
  apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
};

// For Cloud Run deployment, WebSocket connects to the same endpoint as HTTP
// The server will handle the upgrade to WebSocket protocol
if (config.wsUrl === 'wss://bodhika-755964475699.asia-south1.run.app') {
  // Cloud Run handles WebSocket upgrade on the same endpoint
  config.wsUrl = 'wss://bodhika-755964475699.asia-south1.run.app';
}

export default config;