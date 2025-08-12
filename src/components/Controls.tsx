import { useDeviceStore } from "../util/zoom/devices";

export default function Header() {
  const {
    cameraDisabled,
    setCameraDisabled,
    microphoneDisabled,
    setMicrophoneDisabled,
    cameraPermissionGranted,
    microphonePermissionGranted,
  } = useDeviceStore();

  return (
    <div style={{ display: "flex", gap: "10px" }}>
      <button
        onClick={() => {
          void setMicrophoneDisabled(!microphoneDisabled);
        }}
        disabled={!microphonePermissionGranted}
      >
        {microphoneDisabled ? "Mic off" : "Mic on"}
      </button>

      <button
        onClick={() => {
          void setCameraDisabled(!cameraDisabled);
        }}
        disabled={!cameraPermissionGranted}
      >
        {cameraDisabled ? "Camera off" : "Camera on"}
      </button>
    </div>
  );
}
