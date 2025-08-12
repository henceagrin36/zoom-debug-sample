import type { PropsWithChildren } from "react";

export default function ParticipantVideoWrapper({
  children,
}: PropsWithChildren) {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "auto",
        aspectRatio: "16/9",
        backgroundColor: "#f5f5f5",
        borderRadius: "4px",
        overflow: "hidden",
        border: "2px solid #e0e0e0",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          color: "#999",
        }}
      >
        <div style={{ fontSize: "12px", textAlign: "center" }}>Camera off</div>
      </div>
      {children}
    </div>
  );
}
