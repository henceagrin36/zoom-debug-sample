# Zoom Sample - Video Call Frontend

## Getting Started

1. Install dependencies:

   ```bash
   yarn install
   ```

2. Start the development server:

   ```bash
   yarn dev
   ```

3. Open your browser to the displayed URL (http://localhost:3001/)

## What's Included

### Core Zoom Functionality

- **Zoom Video SDK Integration**: Complete client initialization and session management
- **Video/Audio Streams**: Local and remote video/audio handling
- **Device Management**: Camera, microphone, and speaker management with permissions
- **Picture-in-Picture**: Support for opening video in separate windows
- **Session State Management**: Connection state handling and cleanup

### Components

- `VideoPlayer` & `VideoPlayerContainer`: Zoom SDK video element wrappers
- `ParticipantVideo`: Video participant display wrapper
- `AudioStream`: Audio stream management
- `VideoStream`: Video stream management with PiP support
- `AudioVideoStream`: Combined audio/video stream component

### Utilities

- `client.ts`: Zoom client initialization and management
- `session.ts`: Session state management and video/audio operations
- `devices.ts`: Device management and permissions
- `popoutWindow.tsx`: Video pop-out functionality
