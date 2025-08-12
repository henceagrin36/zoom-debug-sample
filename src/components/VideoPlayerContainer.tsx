import type { VideoPlayerContainer as VideoPlayerContainerType } from "@zoom/videosdk";
import { forwardRef, type ReactElement } from "react";
import type VideoPlayer from "./VideoPlayer";

interface VideoPlayerContainerProps {
  children?: ReactElement<typeof VideoPlayer>;
}

const VideoPlayerContainer = forwardRef<
  VideoPlayerContainerType,
  VideoPlayerContainerProps
>(({ children }, ref) => {
  return (
    // @ts-expect-error - Custom elements required for Zoom Video SDK are not recognized by TypeScript: https://developers.zoom.us/docs/video-sdk/web/video/
    <video-player-container
      ref={ref}
      style={{
        height: "100%",
        width: "100%",
      }}
    >
      {children}
      {/* @ts-expect-error - Custom elements required for Zoom Video SDK are not recognized by TypeScript: https://developers.zoom.us/docs/video-sdk/web/video/ */}
    </video-player-container>
  );
});

export default VideoPlayerContainer;
