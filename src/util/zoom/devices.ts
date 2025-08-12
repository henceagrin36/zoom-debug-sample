import ZoomVideoSDK from "@zoom/videosdk";
import { create } from "zustand";

export type ActiveDeviceKey =
  | "activeCameraId"
  | "activeMicrophoneId"
  | "activeSpeakerId";

type DeviceStore = {
  activeCameraId: string;
  activeMicrophoneId: string;
  activeSpeakerId: string;
  devices: MediaDeviceInfo[];
  cameraMirrored: boolean;
  cameraDisabled: boolean;
  cameraPermissionGranted: boolean;
  microphoneDisabled: boolean;
  microphonePermissionGranted: boolean;
  setDevice: (deviceKey: ActiveDeviceKey, deviceId: string | undefined) => void;
  setCameraMirrored: (cameraMirrored: boolean) => void;
  setCameraDisabled: (cameraDisabled: boolean) => Promise<void>;
  setMicrophoneDisabled: (microphoneDisabled: boolean) => Promise<void>;
};

export const useDeviceStore = create<DeviceStore>((set) => {
  if (navigator.userAgent.includes("Safari")) {
    // There is a bug in Safari where the permission change event is not fired
    // when the user grants permission so we poll the permission state instead
    function pollPermissionsCheck() {
      void Promise.all([
        queryDevicePermission("camera"),
        queryDevicePermission("microphone"),
      ]).then(([cameraPermission, microphonePermission]) => {
        handlePermissionChange("camera", cameraPermission.state);
        handlePermissionChange("microphone", microphonePermission.state);
      });

      window.setTimeout(pollPermissionsCheck, 1000);
    }

    pollPermissionsCheck();
  } else {
    // Set up permission change listeners
    void Promise.all([
      queryDevicePermission("camera"),
      queryDevicePermission("microphone"),
    ]).then(([cameraPermission, microphonePermission]) => {
      // Check initial states
      handlePermissionChange("camera", cameraPermission.state);
      handlePermissionChange("microphone", microphonePermission.state);

      // Set up permission change listeners
      cameraPermission.addEventListener("change", (e) => {
        if ("state" in (e.target as PermissionStatus)) {
          handlePermissionChange(
            "camera",
            (e.target as PermissionStatus).state,
          );
        }
      });
      microphonePermission.addEventListener("change", (e) => {
        if ("state" in (e.target as PermissionStatus)) {
          handlePermissionChange(
            "microphone",
            (e.target as PermissionStatus).state,
          );
        }
      });
    });
  }

  // If we load devices initially here, the user will prematurely get a permissions prompt for
  // the camera and microphone and it will look like the camera is recording for a moment.
  // So we only set up the device change listener here and load the devices when the settings dialog is rendered.
  navigator.mediaDevices.ondevicechange = loadDevices;

  return {
    activeCameraId: "default",
    activeMicrophoneId: "default",
    activeSpeakerId: "default",
    devices: [],
    cameraMirrored: false,
    cameraDisabled: false,
    cameraPermissionGranted: false,
    microphoneDisabled: false,
    microphonePermissionGranted: false,
    setDevice: (deviceKey, deviceId) => {
      set({ [deviceKey]: deviceId });
    },
    setCameraMirrored: (cameraMirrored) => {
      set({ cameraMirrored });
    },
    setCameraDisabled: async (cameraDisabled) => {
      if (cameraDisabled || (await isDevicePermissionGranted("camera"))) {
        set({ cameraDisabled });
      }
    },
    setMicrophoneDisabled: async (microphoneDisabled) => {
      if (
        microphoneDisabled ||
        (await isDevicePermissionGranted("microphone"))
      ) {
        set({ microphoneDisabled });
      }
    },
  };
});

export function loadDevices() {
  void ZoomVideoSDK.getDevices().then((devices) =>
    useDeviceStore.setState({ devices }),
  );
}

function handlePermissionChange(
  name: "camera" | "microphone",
  state: PermissionState,
) {
  if (state === "granted") {
    // Make the user manually toggle on the device after they have granted permission
    if (name === "camera") {
      useDeviceStore.setState({ cameraPermissionGranted: true });
    } else if (name === "microphone") {
      useDeviceStore.setState({ microphonePermissionGranted: true });
    }
    // NOTE: Removed toaster dependency for the sample
    console.log(`${name} permission granted`);
  } else {
    // If the user has not granted access to the camera or microphone, we disable the respective device
    if (name === "camera") {
      useDeviceStore.setState({
        cameraDisabled: true,
        cameraPermissionGranted: false,
      });
    } else if (name === "microphone") {
      useDeviceStore.setState({
        microphoneDisabled: true,
        microphonePermissionGranted: false,
      });
    }

    const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1);
    // NOTE: Removed toaster dependency for the sample
    console.warn(
      `${capitalizedName} access required. ${capitalizedName} access is required for your video call. Please enable it in your browser settings.`,
    );
  }
}

function queryDevicePermission(name: "camera" | "microphone") {
  return navigator.permissions.query({ name: name as PermissionName });
}

async function isDevicePermissionGranted(name: "camera" | "microphone") {
  const permission = await queryDevicePermission(name);
  return permission.state === "granted";
}
