import React, { useState } from "react";
import type ResumeStats from "../types/resume-stats";
import { useFileManagement } from "../hooks/useFileManagement";

interface ResumeDetailProps extends ResumeStats {
    onDelete?: (id: string) => void;
}

const ResumeDetail: React.FC<ResumeDetailProps> = ({
    id,
    fileName,
    friendlyName,
    uploadedAt,
    totalView,
    totalLikes,
    totalDislikes,
    averageViewingSeconds,
    averageViewingDistance,
    onDelete,
}) => {
    const { openResumeInNewTab } = useFileManagement();
    const [isEditing, setIsEditing] = useState(false);
    const [editedName, setEditedName] = useState(friendlyName);
    const [currentFriendlyName, setCurrentFriendlyName] = useState(friendlyName);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleViewResume = () => {
        void openResumeInNewTab(id);
    };

    const handleEditClick = () => {
        setIsEditing(true);
        setEditedName(currentFriendlyName);
        setError(null);
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditedName(currentFriendlyName);
        setError(null);
    };

    const handleSaveEdit = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch(`/api/resumes/${id}/friendly-name`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ friendlyName: editedName }),
            });

            if (!response.ok) {
                throw new Error('Failed to update friendly name');
            }

            setCurrentFriendlyName(editedName);
            setIsEditing(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteClick = () => {
        setShowDeleteConfirm(true);
        setError(null);
    };

    const handleCancelDelete = () => {
        setShowDeleteConfirm(false);
    };

    const handleConfirmDelete = async () => {
        setIsDeleting(true);
        setError(null);

        try {
            const response = await fetch(`/api/resumes/${id}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Failed to delete resume');
            }

            // Call the onDelete callback if provided
            if (onDelete) {
                onDelete(id);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            setIsDeleting(false);
            setShowDeleteConfirm(false);
        }
    };

    return (
        <div className="card h-100">
            <div className="card-body">
                <div><strong>File Name:</strong> {fileName}</div>
                <div className="d-flex align-items-center gap-2 my-2">
                    <strong>Friendly Name:</strong>
                    {isEditing ? (
                        <>
                            <input
                                type="text"
                                className="form-control form-control-sm"
                                value={editedName}
                                onChange={(e) => setEditedName(e.target.value)}
                                disabled={isLoading}
                                style={{ maxWidth: '300px' }}
                            />
                            <button
                                className="btn btn-sm btn-success"
                                onClick={handleSaveEdit}
                                disabled={isLoading}
                            >
                                {isLoading ? 'Saving...' : 'Save'}
                            </button>
                            <button
                                className="btn btn-sm btn-secondary"
                                onClick={handleCancelEdit}
                                disabled={isLoading}
                            >
                                Cancel
                            </button>
                        </>
                    ) : (
                        <>
                            <span>{currentFriendlyName || '(Not set)'}</span>
                            <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={handleEditClick}
                            >
                                Edit
                            </button>
                        </>
                    )}
                </div>
                {error && (
                    <div className="alert alert-danger alert-sm" role="alert">
                        {error}
                    </div>
                )}
                <div><strong>Uploaded At:</strong> {uploadedAt}</div>
                <div><strong>Total Views:</strong> {totalView}</div>
                <div><strong>Total Likes:</strong> {totalLikes}</div>
                <div><strong>Total Dislikes:</strong> {totalDislikes}</div>
                <div><strong>Average Viewing Seconds:</strong> {averageViewingSeconds}</div>
                <div><strong>Average Viewing Distance:</strong> {averageViewingDistance}</div>
                
                {showDeleteConfirm ? (
                    <div className="alert alert-warning my-2" role="alert">
                        <p className="mb-2"><strong>Are you sure you want to delete this resume?</strong></p>
                        <p className="mb-2 small">This action cannot be undone.</p>
                        <div className="d-flex gap-2">
                            <button
                                className="btn btn-danger btn-sm"
                                onClick={handleConfirmDelete}
                                disabled={isDeleting}
                            >
                                {isDeleting ? 'Deleting...' : 'Yes, Delete'}
                            </button>
                            <button
                                className="btn btn-secondary btn-sm"
                                onClick={handleCancelDelete}
                                disabled={isDeleting}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="d-flex gap-2">
                        <button
                            className="btn btn-primary my-2"
                            type="button"
                            onClick={handleViewResume}
                        >
                            View Resume PDF
                        </button>
                        <button
                            className="btn btn-danger my-2"
                            type="button"
                            onClick={handleDeleteClick}
                        >
                            Delete Resume
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ResumeDetail;