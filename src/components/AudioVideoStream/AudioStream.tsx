import type { PropsWithChildren } from "react";
import { useEffect } from "react";
import { useDeviceStore } from "../../util/zoom/devices";
import {
  muteAudio,
  startAudio,
  stopAudio,
  switchMicrophone,
  switchSpeaker,
  unmuteAudio,
  useSessionState,
} from "../../util/zoom/session";

export default function AudioStream({ children }: PropsWithChildren) {
  const { sessionState } = useSessionState();
  const { microphoneDisabled, activeMicrophoneId, activeSpeakerId } =
    useDeviceStore();

  useEffect(() => {
    // Handle starting the audio stream when the session is connected
    if (sessionState === "connected") {
      void startAudio();
    }

    return () => {
      if (sessionState === "connected") {
        void stopAudio();
      }
    };
  }, [sessionState]);

  useEffect(() => {
    if (sessionState === "connected") {
      if (microphoneDisabled) {
        void muteAudio();
      } else {
        void unmuteAudio();
      }
    }
  }, [microphoneDisabled, sessionState]);

  useEffect(() => {
    if (sessionState === "connected") {
      void switchMicrophone(activeMicrophoneId);
    }
  }, [activeMicrophoneId, sessionState]);

  useEffect(() => {
    if (sessionState === "connected") {
      void switchSpeaker(activeSpeakerId);
    }
  }, [activeSpeakerId, sessionState]);

  return <>{children}</>;
}
