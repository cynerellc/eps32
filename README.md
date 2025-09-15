# Bodhika Emulator

ESP32 emulator for testing Bodhika AI Science Teacher without physical hardware.

## Configuration

The emulator is configured to connect to the hosted backend on Google Cloud Run.

### Environment Variables

Create a `.env.local` file to configure the backend URLs:

```bash
# For production (Cloud Run)
NEXT_PUBLIC_WS_URL=wss://bodhika-755964475699.asia-south1.run.app
NEXT_PUBLIC_API_URL=https://bodhika-755964475699.asia-south1.run.app

# For local development (uncomment to use)
# NEXT_PUBLIC_WS_URL=ws://localhost:3001
# NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Running the Emulator

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open the emulator in your browser:
   ```
   http://localhost:3002
   ```

## Using the Emulator

1. **Connect**: Click the "Connect" button to establish WebSocket connection with the backend
2. **Start Recording**: Click "Start Recording" to begin audio input simulation
3. **Monitor**: View the debug console for real-time connection status and messages

## Backend Status

The emulator is configured to connect to:
- **Production Backend**: https://bodhika-755964475699.asia-south1.run.app (Cloud Run)
- **WebSocket**: wss://bodhika-755964475699.asia-south1.run.app

Current backend status: ✅ Online

## Switching Between Local and Production

To switch between local and production backends:

1. **For Production** (default):
   - Uses the Cloud Run hosted backend
   - No changes needed, already configured

2. **For Local Development**:
   - Edit `.env.local` and uncomment the local URLs
   - Comment out the production URLs
   - Restart the development server

## Troubleshooting

- **Connection Failed**: Check if the backend is running and accessible
- **Audio Issues**: Ensure microphone permissions are granted in browser
- **WebSocket Errors**: Verify the backend URL is correct in `.env.local`