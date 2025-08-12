import { type RefObject, useEffect, useRef, useState } from "react";
import Draggable from "react-draggable";
import AudioVideoStream from "./components/AudioVideoStream";
import {
  joinSession,
  leaveSession,
  useSessionState,
} from "./util/zoom/session";
import {
  isElementOpenInPopoutWindow,
  openElementInPopoutWindow,
  usePopoutWindowState,
} from "./util/popoutWindow";
import Controls from "./components/Controls";

export default function App() {
  const { sessionState } = useSessionState();
  const [sessionName, setSessionName] = useState("test");
  const [jwt, setJwt] = useState("");
  const [role, setRole] = useState<"host" | "attendee">("host");

  const handleJoinSession = () => {
    if (sessionName && jwt) {
      void joinSession({ sessionName, jwt, role });
    }
  };

  const handleLeaveSession = () => {
    void leaveSession();
  };

  const draggableRef = useRef<HTMLDivElement>(null);
  const popoutElementRef = useRef<HTMLDivElement>(null);
  const elementIsOpenInPopoutWindow = usePopoutWindowState(
    isElementOpenInPopoutWindow(popoutElementRef)
  );

  // Zoom support recommended suppressing these errors
  useEffect(() => {
    const suppressionHandler = (e: ErrorEvent) => {
      const msg = e.message || "";
      if (
        msg.includes("getCurrentMediaSDK is not a function") ||
        msg.includes("getCanvas is not a function") ||
        msg.includes("initRender is not a function")
      ) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    };

    window.addEventListener("error", suppressionHandler, true);
    return () => {
      window.removeEventListener("error", suppressionHandler, true);
    };
  }, []);

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h1>Zoom Video Call Sample</h1>

      {sessionState === "disconnected" ? (
        <div style={{ marginBottom: "20px" }}>
          <h2>Join Session</h2>
          <div style={{ marginBottom: "10px" }}>
            <label>
              Session Name:
              <input
                type="text"
                value={sessionName}
                onChange={(e) => setSessionName(e.target.value)}
                placeholder="Enter session name"
                style={{ marginLeft: "10px", padding: "5px" }}
              />
            </label>
          </div>
          <div style={{ marginBottom: "10px" }}>
            <label>
              JWT Token:
              <input
                type="text"
                value={jwt}
                onChange={(e) => setJwt(e.target.value)}
                placeholder="Enter JWT token"
                style={{ marginLeft: "10px", padding: "5px", width: "300px" }}
              />
            </label>
          </div>
          <div style={{ marginBottom: "10px" }}>
            <label>
              Role:
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as "host" | "attendee")}
                style={{ marginLeft: "10px", padding: "5px" }}
              >
                <option value="attendee">Attendee</option>
                <option value="host">Host</option>
              </select>
            </label>
          </div>
          <button
            onClick={handleJoinSession}
            disabled={!sessionName || !jwt}
            style={{
              padding: "10px 20px",
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Join Session
          </button>
        </div>
      ) : (
        <div style={{ marginBottom: "20px" }}>
          <h2>Session Status: {sessionState}</h2>
          <button
            onClick={handleLeaveSession}
            style={{
              padding: "10px 20px",
              backgroundColor: "#dc3545",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Leave Session
          </button>
        </div>
      )}

      {sessionState === "connected" && (
        <div>
          <h2>Video Call Started</h2>
          <Controls />
          <Draggable
            nodeRef={draggableRef as RefObject<HTMLDivElement>}
            defaultPosition={{ x: 24, y: 24 }}
            bounds="body"
          >
            <div
              ref={draggableRef}
              style={{
                aspectRatio: "16/9",
                display: elementIsOpenInPopoutWindow ? "none" : "block",
                maxWidth: "100%",
                position: "absolute",
                width: "25%",
                zIndex: 100,
              }}
            >
              <div ref={popoutElementRef}>
                <AudioVideoStream />
              </div>
              <div
                style={{
                  position: "absolute",
                  top: "16px",
                  right: "16px",
                  zIndex: "100",
                }}
              >
                <button
                  onClick={() => {
                    void openElementInPopoutWindow({
                      popoutElementRef,
                      parentElementRef: draggableRef,
                    });
                  }}
                >
                  Pop out
                </button>
              </div>
            </div>
          </Draggable>
        </div>
      )}
    </div>
  );
}
