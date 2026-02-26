import React from "react";
import ResumeThumbnail from "./ResumeThumbnail";

interface ResumePreviewProps {
    passCount: number;
    tossCount: number;
    // resumeId, thumbnailUrl, etc.
}

const ResumePreview: React.FC<ResumePreviewProps> = ({ passCount, tossCount }) => {
    return (
        <div className= "d-flex flex-column align-items-center m-2" style = {{ width: 140 }
}>
    <ResumeThumbnail />
    < div className = "mt-3 w-100 text-center" >
        <div>
        <span className="fw-semibold text-success" > Pass: </span>
            < span > { passCount } </span>
            </div>
            < div >
            <span className="fw-semibold text-danger" > Toss: </span>
                < span > { tossCount } </span>
                </div>
                </div>
                </div>
  );
};

export default ResumePreview;