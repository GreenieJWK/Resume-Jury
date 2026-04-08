import React, { useState } from "react";
import type ResumeStats from "../types/resume-stats";
import type { NocClassificationSearchResultDto } from "../types/noc-classification-search-result-dto";
import { useFileManagement } from "../hooks/useFileManagement";
import ResumeManagementService from "../services/ResumeManagementService";
import Modal from "./Modal";
import NocClassificationPicker from "./NocClassificationPicker";

const FRIENDLY_NAME_INPUT_MAX = 100;

interface ResumeDetailProps extends ResumeStats {
    onDelete?: (id: string) => void;
}

const ResumeDetail: React.FC<ResumeDetailProps> = ({
    id,
    fileName,
    friendlyName,
    uploadedAt,
    nocCode,
    nocTitle,
    totalView,
    totalLikes,
    totalDislikes,
    averageViewingSeconds,
    averageViewingDistance,
    hasNewFeedback,
    onDelete,
}) => {
    const { openResumeInNewTab } = useFileManagement();

    const [isEditing, setIsEditing] = useState(false);
    const [editedName, setEditedName] = useState(friendlyName.slice(0, FRIENDLY_NAME_INPUT_MAX));
    const [currentFriendlyName, setCurrentFriendlyName] = useState(friendlyName.slice(0, FRIENDLY_NAME_INPUT_MAX));
    const [isSavingFriendlyName, setIsSavingFriendlyName] = useState(false);

    const [isNocModalOpen, setIsNocModalOpen] = useState(false);
    const [pendingNocCode, setPendingNocCode] = useState<string | null>(nocCode);
    const [pendingNocTitle, setPendingNocTitle] = useState<string | null>(nocTitle);
    const [currentNocCode, setCurrentNocCode] = useState<string | null>(nocCode);
    const [currentNocTitle, setCurrentNocTitle] = useState<string | null>(nocTitle);
    const [isSavingNoc, setIsSavingNoc] = useState(false);

    const [error, setError] = useState<string | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleViewResume = async () => {
        setError(null);

        try {
            await openResumeInNewTab(id);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to open resume.");
        }
    };

    const handleEditClick = () => {
        setIsEditing(true);
        setEditedName(currentFriendlyName.slice(0, FRIENDLY_NAME_INPUT_MAX));
        setError(null);
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditedName(currentFriendlyName);
        setError(null);
    };

    const handleSaveEdit = async () => {
        setIsSavingFriendlyName(true);
        setError(null);

        try {
            const normalizedName = editedName.slice(0, FRIENDLY_NAME_INPUT_MAX);
            await ResumeManagementService.updateResumeFriendlyName(id, normalizedName);
            setCurrentFriendlyName(normalizedName);
            setIsEditing(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setIsSavingFriendlyName(false);
        }
    };

    const handleOpenNocModal = () => {
        setPendingNocCode(currentNocCode);
        setPendingNocTitle(currentNocTitle);
        setError(null);
        setIsNocModalOpen(true);
    };

    const handleCloseNocModal = () => {
        if (isSavingNoc) return;
        setIsNocModalOpen(false);
    };

    const handlePickerNocChange = (noc: NocClassificationSearchResultDto | null) => {
        setPendingNocCode(noc?.code ?? null);
        setPendingNocTitle(noc?.title ?? null);
    };

    const handleSaveNoc = async () => {
        setIsSavingNoc(true);
        setError(null);

        try {
            const result = await ResumeManagementService.updateResumeNoc(id, pendingNocCode);
            setCurrentNocCode(result.nocCode);
            setCurrentNocTitle(result.nocTitle);
            setIsNocModalOpen(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setIsSavingNoc(false);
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
            await ResumeManagementService.deleteResume(id);

            if (onDelete) {
                onDelete(id);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
            setIsDeleting(false);
            setShowDeleteConfirm(false);
        }
    };

    return (
        // If hasNewFeedback is true, add a blue border to indicate new feedback is available border border-info border-5
        <div className={"card h-100 " + (hasNewFeedback ? "border border-info border-5" : "")}>
            <div className="card-body">
                <div><strong>File Name:</strong> {fileName}</div>

                <div className="d-flex align-items-center gap-2 my-2">
                    <strong className="flex-shrink-0">Friendly Name:</strong>
                    {isEditing ? (
                        <>
                            <input
                                type="text"
                                className="form-control form-control-sm"
                                value={editedName}
                                onChange={(e) => setEditedName(e.target.value.slice(0, FRIENDLY_NAME_INPUT_MAX))}
                                disabled={isSavingFriendlyName}
                                maxLength={FRIENDLY_NAME_INPUT_MAX}
                                style={{ maxWidth: "300px" }}
                            />
                            <button
                                className="btn btn-sm btn-success"
                                onClick={handleSaveEdit}
                                disabled={isSavingFriendlyName}
                            >
                                {isSavingFriendlyName ? "Saving..." : "Save"}
                            </button>
                            <button
                                className="btn btn-sm btn-secondary"
                                onClick={handleCancelEdit}
                                disabled={isSavingFriendlyName}
                            >
                                Cancel
                            </button>
                        </>
                    ) : (
                        <>
                            <span
                                className="text-truncate d-inline-block flex-grow-1"
                                style={{ minWidth: 0 }}
                                title={currentFriendlyName}
                            >
                                {currentFriendlyName || "(Not set)"}
                            </span>
                            <button
                                className="btn btn-sm btn-outline-primary flex-shrink-0"
                                onClick={handleEditClick}
                            >
                                Edit
                            </button>
                        </>
                    )}
                </div>

                <div className="d-flex align-items-center gap-2 my-2">
                    <strong>NOC:</strong>
                    <span>
                        {currentNocCode ? `${currentNocCode}${currentNocTitle ? ` - ${currentNocTitle}` : ""}` : "None"}
                    </span>
                    <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={handleOpenNocModal}
                    >
                        Edit NOC
                    </button>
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
                                {isDeleting ? "Deleting..." : "Yes, Delete"}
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
                            onClick={() => void handleViewResume()}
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

                <Modal isOpen={isNocModalOpen} onClose={handleCloseNocModal} disableClose={false}>
                    <h2 className="h5 mb-3">Edit NOC classification</h2>

                    <NocClassificationPicker
                        onSelectedNocChange={handlePickerNocChange}
                        initialSelectedNoc={
                            pendingNocCode
                                ? { code: pendingNocCode, title: pendingNocTitle ?? "" }
                                : null
                        }
                    />

                    <div className="small text-muted mt-3 mb-2">
                        Pending selection: {pendingNocCode ? `${pendingNocCode}${pendingNocTitle ? ` - ${pendingNocTitle}` : ""}` : "None"}
                    </div>

                    <div className="d-flex gap-2">
                        <button
                            type="button"
                            className="btn btn-success btn-sm"
                            onClick={() => void handleSaveNoc()}
                            disabled={isSavingNoc}
                        >
                            {isSavingNoc ? "Saving..." : "Save NOC"}
                        </button>
                        <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm"
                            onClick={() => handlePickerNocChange(null)}
                            disabled={isSavingNoc}
                        >
                            Clear
                        </button>
                        <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={handleCloseNocModal}
                            disabled={isSavingNoc}
                        >
                            Cancel
                        </button>
                    </div>
                </Modal>
            </div>
        </div>
    );
};

export default ResumeDetail;