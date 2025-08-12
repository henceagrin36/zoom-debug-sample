import type { Participant, Stream, VideoPlayerContainer } from "@zoom/videosdk";
import { VideoQuality } from "@zoom/videosdk";
import { create } from "zustand";
import { getClient } from "./client";

type SessionStore = {
  sessionState:
    | "disconnecting"
    | "disconnected"
    | "connecting"
    | "connected"
    | "ending"
    | "ended"
    | "error";
};

// Tracks the state of the zoom session in a way that React components can subscribe to.
export const useSessionState = create<SessionStore>(() => ({
  sessionState: "disconnected",
}));

// Add cleanup handler for page unload. This stops errors on a page refresh.
if (typeof window !== "undefined") {
  window.addEventListener("beforeunload", () => {
    const { sessionState } = useSessionState.getState();
    if (sessionState === "connected") {
      // Use void to explicitly ignore the Promise
      void (async () => {
        try {
          const client = await getClient();
          const stream = client.getMediaStream();
          if (stream) {
            await Promise.all([
              stream.stopVideo(),
              stream.stopAudio(),
              stream.stopShareScreen(),
            ]);
            await client.leave();
          }
        } catch {
          console.error("Error during page unload cleanup on refresh.");
        }
      })();
    }
  });
}

// Define the setter here rather than in the store so we don't have to add it to hook dependencies
export function setSessionState(sessionState: SessionStore["sessionState"]) {
  useSessionState.setState({ sessionState });
}

// Session

// sessionOp ensures that session operations are queued and executed one at a time
let sessionOp = Promise.resolve();
function queueSessionOp(fn: () => Promise<void>) {
  sessionOp = sessionOp.then(fn).catch((err) => {
    console.error("Error in session operation", err);
    useSessionState.setState({ sessionState: "error" });
  });
  return sessionOp;
}

// NOTE: This is a simplified version for the sample - you'll need to implement your own JWT generation
export function joinSession({
  sessionName,
  jwt,
  role,
}: {
  sessionName: string;
  jwt: string;
  role: "host" | "attendee";
}) {
  return queueSessionOp(async () => {
    if (useSessionState.getState().sessionState !== "disconnected") {
      return;
    }

    useSessionState.setState({ sessionState: "connecting" });
    const client = await getClient();
    await client.join(sessionName, jwt, role);
    useSessionState.setState({ sessionState: "connected" });
  });
}

export function leaveSession() {
  return queueSessionOp(async () => {
    if (useSessionState.getState().sessionState !== "connected") {
      return;
    }

    useSessionState.setState({ sessionState: "disconnecting" });
    const client = await getClient();
    await client.leave();
    useSessionState.setState({ sessionState: "disconnected" });
  });
}

export function endSession() {
  return queueSessionOp(async () => {
    if (useSessionState.getState().sessionState !== "connected") {
      return;
    }

    useSessionState.setState({ sessionState: "ending" });
    const client = await getClient();
    // Only the host can end the session
    if (client.getCurrentUserInfo().isHost) {
      await client.leave(true);
      useSessionState.setState({ sessionState: "ended" });
    } else {
      throw new Error("Only the host can end the session");
    }
  });
}

// Stream

export async function getStream(): Promise<typeof Stream | null> {
  const client = await getClient();
  if (useSessionState.getState().sessionState === "connected") {
    return client.getMediaStream();
  }
  console.warn("Unable to get stream because session is not connected.");
  return null;
}

// Video

// videoOp ensures that video operations are queued and executed one at a time
let videoOp = Promise.resolve();
function queueVideoOp(fn: () => Promise<void>) {
  videoOp = videoOp
    .then(async () => {
      // Wait for any pending session operations to complete
      await sessionOp;
      return fn();
    })
    .catch((err) => {
      console.error("Error in video operation", err);
    });
  return videoOp;
}

export function startVideo() {
  return queueVideoOp(async () => {
    const stream = await getStream();
    await stream?.startVideo();
  });
}

export function stopVideo() {
  return queueVideoOp(async () => {
    const stream = await getStream();
    await stream?.stopVideo();
  });
}

export function attachVideo(
  userId: Participant["userId"],
  container: VideoPlayerContainer
) {
  return queueVideoOp(async () => {
    const stream = await getStream();
    const videoQuality = await getVideoQuality();
    await stream?.attachVideo(userId, videoQuality).then((userVideo) => {
      if (!("errorCode" in userVideo)) {
        // Zoom Video SDK only invalidates previous video player when attaching a new one but does not remove it
        const videoPlayer = container.querySelector("video-player");
        if (videoPlayer) {
          container.replaceChild(videoPlayer, userVideo);
        } else {
          container.appendChild(userVideo);
        }
      }
    });
  });
}

export function detachVideo(
  userId: Participant["userId"],
  container: VideoPlayerContainer
) {
  return queueVideoOp(async () => {
    const stream = await getStream();
    await stream?.detachVideo(userId).then(() => {
      // Zoom Video SDK only invalidates previous video player when attaching a new one but does not remove it
      const videoPlayer = container.querySelector("video-player");
      if (videoPlayer) {
        container.removeChild(videoPlayer);
      }
    });
  });
}

export function mirrorVideo(mirror: boolean) {
  return queueVideoOp(async () => {
    const stream = await getStream();
    await stream?.mirrorVideo(mirror);
  });
}

async function getVideoQuality() {
  const stream = await getStream();
  // 9 means the system can handle more than one HD video
  if (stream?.isSupportHDVideo() && stream?.getMaxRenderableVideos() >= 9) {
    return VideoQuality.Video_720P;
  }
  return VideoQuality.Video_360P;
}

// Audio

// audioOp ensures that audio operations are queued and executed one at a time
let audioOp = Promise.resolve();
function queueAudioOp(fn: () => Promise<void>) {
  audioOp = audioOp
    .then(async () => {
      // Wait for any pending session operations to complete
      await sessionOp;
      return fn();
    })
    .catch((err) => {
      console.error("Error in audio operation", err);
    });
  return audioOp;
}

export function startAudio() {
  return queueAudioOp(async () => {
    const stream = await getStream();
    await stream?.startAudio();
  });
}

export function stopAudio() {
  return queueAudioOp(async () => {
    const stream = await getStream();
    await stream?.stopAudio();
  });
}

export function muteAudio() {
  return queueAudioOp(async () => {
    const stream = await getStream();
    await stream?.muteAudio();
  });
}

export function unmuteAudio() {
  return queueAudioOp(async () => {
    const stream = await getStream();
    await stream?.unmuteAudio();
  });
}

// Devices

export function switchCamera(cameraId: string) {
  return queueVideoOp(async () => {
    const stream = await getStream();
    await stream?.switchCamera(cameraId);
  });
}

export function switchMicrophone(microphoneId: string) {
  return queueAudioOp(async () => {
    const stream = await getStream();
    await stream?.switchMicrophone(microphoneId);
  });
}

export function switchSpeaker(speakerId: string) {
  return queueAudioOp(async () => {
    const stream = await getStream();
    await stream?.switchSpeaker(speakerId);
  });
}
