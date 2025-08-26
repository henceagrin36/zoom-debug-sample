import type { VideoPlayerContainer as VideoPlayerContainerType } from "@zoom/videosdk";
import { VideoCapturingState } from "@zoom/videosdk";
import { useEffect, useRef } from "react";
import { getClient } from "../../util/zoom/client";
import { useDeviceStore } from "../../util/zoom/devices";
import {
  attachVideo,
  detachVideo,
  mirrorVideo,
  startVideo,
  stopVideo,
  switchCamera,
  useSessionState,
} from "../../util/zoom/session";
import ParticipantVideoWrapper from "../ParticipantVideo";
import VideoPlayerContainer from "../VideoPlayerContainer";

export default function VideoStream() {
  const { activeCameraId, cameraMirrored, cameraDisabled } = useDeviceStore();
  const { sessionState } = useSessionState();
  const videoStreamContainerRef = useRef<HTMLDivElement>(null);
  const localVideoContainerRef = useRef<VideoPlayerContainerType>(null);
  const remoteVideoContainerRef = useRef<VideoPlayerContainerType>(null);

  useEffect(() => {
    // Handle starting the local video stream when the session is connected
    if (!cameraDisabled && sessionState === "connected") {
      void startVideo();
    }

    return () => {
      if (!cameraDisabled && sessionState === "connected") {
        void stopVideo();
      }
    };
  }, [sessionState, cameraDisabled]);

  useEffect(() => {
    // Subscribe to the local video state changes and attach/detach video as necessary
    const localVideoContainer = localVideoContainerRef.current;

    function handleVideoCapturingChange(payload: {
      state: VideoCapturingState;
    }) {
      if (localVideoContainer) {
        void getClient().then((client) => {
          const currentUserInfo = client.getCurrentUserInfo();
          if (!currentUserInfo) {
            // If the current user info is not available, do nothing
            return;
          }
          if (payload.state === VideoCapturingState.Started) {
            void attachVideo(currentUserInfo.userId, localVideoContainer);
          } else if (payload.state === VideoCapturingState.Stopped) {
            void detachVideo(currentUserInfo.userId, localVideoContainer);
          }
        });
      }
    }

    void getClient().then((client) => {
      client.on("video-capturing-change", handleVideoCapturingChange);
    });

    return () => {
      void getClient().then((client) => {
        client.off("video-capturing-change", handleVideoCapturingChange);
      });
    };
  }, []);

  useEffect(() => {
    if (sessionState === "connected") {
      void switchCamera(activeCameraId);
    }
  }, [activeCameraId, sessionState]);

  useEffect(() => {
    if (sessionState === "connected") {
      void mirrorVideo(cameraMirrored);
    }
  }, [sessionState, cameraMirrored]);

  useEffect(() => {
    // Handle attaching existing remote video elements when the session is connected
    const remoteVideoContainer = remoteVideoContainerRef.current;

    if (sessionState === "connected") {
      void getClient().then((client) => {
        client.getAllUser().forEach((user) => {
          if (
            user.userId !== client.getCurrentUserInfo().userId &&
            user.bVideoOn &&
            remoteVideoContainer
          ) {
            void attachVideo(user.userId, remoteVideoContainer);
          }
        });
      });
    }

    return () => {
      if (sessionState === "connected") {
        void getClient().then((client) => {
          client.getAllUser().forEach((user) => {
            if (
              user.userId !== client.getCurrentUserInfo().userId &&
              remoteVideoContainer
            ) {
              void detachVideo(user.userId, remoteVideoContainer);
            }
          });
        });
      }
    };
  }, [sessionState]);

  useEffect(() => {
    // Subscribe to remote video state changes and attach/detach videos as necessary
    const handleRemoteVideoStateChange = (payload: {
      action: "Start" | "Stop";
      userId: number;
    }) => {
      if (remoteVideoContainerRef.current) {
        if (payload.action === "Start") {
          void attachVideo(payload.userId, remoteVideoContainerRef.current);
        } else if (payload.action === "Stop") {
          void detachVideo(payload.userId, remoteVideoContainerRef.current);
        }
      }
    };

    void getClient().then((client) => {
      client.on("peer-video-state-change", handleRemoteVideoStateChange);
    });

    return () => {
      void getClient().then((client) =>
        client.off("peer-video-state-change", handleRemoteVideoStateChange)
      );
    };
  }, []);

  return (
    <div ref={videoStreamContainerRef}>
      <div
        style={{
          width: "100%",
          height: "auto",
          aspectRatio: "16/9",
          position: "relative",
        }}
      >
        {/* <ParticipantVideoWrapper>
          <VideoPlayerContainer ref={remoteVideoContainerRef} />
        </ParticipantVideoWrapper>
        <div
          style={{
            position: "absolute",
            bottom: "16px",
            right: "16px",
            width: "33%",
          }}
        > */}
        <ParticipantVideoWrapper>
          <VideoPlayerContainer ref={localVideoContainerRef} />
        </ParticipantVideoWrapper>
        {/* </div> */}
      </div>
    </div>
  );
}
