import type { VideoPlayer as VideoPlayerType } from "@zoom/videosdk";
import { forwardRef } from "react";

const VideoPlayer = forwardRef<VideoPlayerType>((_, ref) => {
  return (
    // @ts-expect-error - Custom elements required for Zoom Video SDK are not recognized by TypeScript: https://developers.zoom.us/docs/video-sdk/web/video/
    <video-player
      ref={ref}
      style={{
        height: "auto",
        width: "100%",
        aspectRatio: "16/9",
      }}
    />
  );
});

export default VideoPlayer;
