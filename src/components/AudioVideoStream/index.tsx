import { useEffect } from "react";
import { loadDevices } from "../../util/zoom/devices";
import AudioStream from "./AudioStream";
import VideoStream from "./VideoStream";

export default function AudioVideoStream() {
  useEffect(() => {
    // Triggers permissions prompt for camera and microphone
    loadDevices();
  }, []);

  return (
    <>
      <AudioStream />
      <VideoStream />
    </>
  );
}
