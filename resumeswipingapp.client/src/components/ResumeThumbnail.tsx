import React from "react";

interface ResumeThumbnailProps {
  // resumeId, thumbnailUrl, etc.
}

const ResumeThumbnail: React.FC<ResumeThumbnailProps> = () => {
  return (
    <div
      style={{
        width: 120,
        height: 160,
        backgroundColor: "#e0e0e0",
        borderRadius: 8,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#888",
        fontSize: 14,
        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        margin: 8,
      }}
    >
      PDF Thumbnail
    </div>
  );
};

export default ResumeThumbnail;