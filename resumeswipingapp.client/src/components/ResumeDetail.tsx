import React from "react";
import type ResumeStats from "../types/resume-stats";
import { useFileManagement } from "../hooks/useFileManagement";

const ResumeDetail: React.FC<ResumeStats> = ({
    id,
    fileName,
    friendlyName,
    uploadedAt,
    totalView,
    totalLikes,
    totalDislikes,
    averageViewingSeconds,
    averageViewingDistance,
}) => {
    const { openResumeInNewTab } = useFileManagement();

    const handleViewResume = () => {
        openResumeInNewTab(id);
    };

    return (
        <div className="card h-100">
            <div className="card-body">
                <div><strong>File Name:</strong> {fileName}</div>
                <div><strong>Friendly Name:</strong> {friendlyName}</div>
                <div><strong>Uploaded At:</strong> {uploadedAt}</div>
                <div><strong>Total Views:</strong> {totalView}</div>
                <div><strong>Total Likes:</strong> {totalLikes}</div>
                <div><strong>Total Dislikes:</strong> {totalDislikes}</div>
                <div><strong>Average Viewing Seconds:</strong> {averageViewingSeconds}</div>
                <div><strong>Average Viewing Distance:</strong> {averageViewingDistance}</div>
                <div>
                    <button
                        className="btn btn-primary my-2"
                        type="button"
                        onClick={handleViewResume}
                    >
                        View Resume PDF
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ResumeDetail;