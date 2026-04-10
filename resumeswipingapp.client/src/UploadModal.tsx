import React, { type ChangeEvent, useEffect, useState } from 'react';
import Modal from './components/XLModal';
import NocClassificationPicker from './components/NocClassificationPicker';
import ResumeManagementService from './services/ResumeManagementService';
import type { NocClassificationSearchResultDto } from './types/noc-classification-search-result-dto';
import type ResumeStats from './types/resume-stats';
import { apiFetch } from "./utils/api";

interface UploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    onUploadComplete?: (input: string) => void;
}

const formatFileSize = (bytes: number) => `${bytes.toLocaleString()} bytes`;
const MAX_FILE_SIZE = 1000000; // 1,000,000 bytes

const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onUploadComplete }) => {
    const [resumeFile, setResumeFile] = useState<File | null>(null);
    const [resumeURL, setResumeURL] = useState<string | null>(null);
    const [uploadedResume, setUploadedResume] = useState<ResumeStats | null>(null);
    const [fileInputKey, setFileInputKey] = useState(0);

    // minimal feedback state
    const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
    const [uploadMessage, setUploadMessage] = useState<string>('');

    const [friendlyNameInput, setFriendlyNameInput] = useState('');
    const [selectedNoc, setSelectedNoc] = useState<NocClassificationSearchResultDto | null>(null);
    const [isSavingDetails, setIsSavingDetails] = useState(false);
    const [isDeletingResume, setIsDeletingResume] = useState(false);
    const [detailsMessage, setDetailsMessage] = useState('');

    const resetUploadState = () => {
        if (resumeURL) {
            URL.revokeObjectURL(resumeURL);
        }

        setResumeFile(null);
        setResumeURL(null);
        setUploadedResume(null);
        setUploadState('idle');
        setUploadMessage('');
        setFriendlyNameInput('');
        setSelectedNoc(null);
        setIsSavingDetails(false);
        setIsDeletingResume(false);
        setDetailsMessage('');
        setFileInputKey((currentKey) => currentKey + 1);
    };

    const handleClose = () => {
        resetUploadState();
        onClose();
    };

    // get the uploaded resume by its id
    const getUploadedResume = async (id: string) => {
        try {
            const resume = await apiFetch<ResumeStats>(`api/stats/getSingleResumeStats/${id}`);
            setUploadedResume(resume);
        }
        catch (error) {
            console.error("Error fetching resume stats from upload page:", error);
        }
    };

    const handleInputedResume = (input: ChangeEvent<HTMLInputElement>) => {
        const files = input.target.files;
        if (!files || files.length === 0) {
            return;
        }

        const resume = files[0];

        // size check: only accept files up to MAX_FILE_SIZE bytes
        if (resume.size > MAX_FILE_SIZE) {
            // if there was a previous preview URL revoke it
            if (resumeURL) {
                URL.revokeObjectURL(resumeURL);
            }

            setResumeFile(null);
            setResumeURL(null);
            setUploadedResume(null);
            setUploadState('error');
            setUploadMessage(`File too large. Maximum allowed is ${formatFileSize(MAX_FILE_SIZE)}.`);
            setDetailsMessage('');
            // reset file input so user can re-select same file if desired
            setFileInputKey((currentKey) => currentKey + 1);
            return;
        }

        if (resumeURL) {
            URL.revokeObjectURL(resumeURL);
        }

        setResumeURL(URL.createObjectURL(resume));
        setResumeFile(resume);
        setUploadedResume(null);
        setUploadState('idle');
        setUploadMessage('');
        setDetailsMessage('');
    };

    const uploadResume = async () => {
        if (resumeFile == null) {
            setUploadState('error');
            setUploadMessage('Please select a file first.');
            return;
        }

        // final size check before uploading
        if (resumeFile.size > MAX_FILE_SIZE) {
            setUploadState('error');
            setUploadMessage(`File too large. Maximum allowed is ${formatFileSize(MAX_FILE_SIZE)}.`);
            return;
        }

        setUploadState('uploading');
        setUploadMessage('Uploading resume...');

        try {
            const uploadedResumeID = await ResumeManagementService.uploadResume(resumeFile);
            const id = uploadedResumeID.id;

            onUploadComplete?.(id);

            const queuedFriendlyName = friendlyNameInput;
            const queuedSelectedNoc = selectedNoc;
            const hasQueuedFriendlyName = queuedFriendlyName.trim().length > 0;
            const hasQueuedNoc = queuedSelectedNoc != null;
            let autoSaveFailed = false;

            // allow pre-upload details to be applied right after upload
            if (hasQueuedFriendlyName || hasQueuedNoc) {
                try {
                    if (hasQueuedFriendlyName) {
                        await ResumeManagementService.updateResumeFriendlyName(id, queuedFriendlyName.slice(0, 100));
                    }

                    if (hasQueuedNoc) {
                        await ResumeManagementService.updateResumeNoc(id, queuedSelectedNoc?.code ?? null);
                    }
                } catch {
                    autoSaveFailed = true;
                    setDetailsMessage('Upload completed, but auto-save failed. Press Save to retry.');
                }
            }

            await getUploadedResume(id);

            if (autoSaveFailed) {
                // keep user-entered values so they can press Save again
                setFriendlyNameInput(queuedFriendlyName);
                setSelectedNoc(queuedSelectedNoc);
            }

            setUploadState('success');
            setUploadMessage('Upload successful.');
        }
        catch {
            setUploadState('error');
            setUploadMessage('Upload failed. Please try again.');
        }
    };

    useEffect(() => {
        if (!uploadedResume) return;
        setFriendlyNameInput(uploadedResume.friendlyName ?? '');
        setSelectedNoc(
            uploadedResume.nocCode
                ? { code: uploadedResume.nocCode, title: uploadedResume.nocTitle ?? '' }
                : null
        );
    }, [uploadedResume]);

    const saveUploadedResumeDetails = async () => {
        const normalizedName = friendlyNameInput.slice(0, 100);

        if (!uploadedResume) {
            setDetailsMessage('Details saved.');
            return;
        }

        setIsSavingDetails(true);
        setDetailsMessage('');
        try {
            await ResumeManagementService.updateResumeFriendlyName(uploadedResume.id, normalizedName);
            const nocResult = await ResumeManagementService.updateResumeNoc(uploadedResume.id, selectedNoc?.code ?? null);

            setUploadedResume((current) =>
                current
                    ? {
                        ...current,
                        friendlyName: normalizedName,
                        nocCode: nocResult.nocCode,
                        nocTitle: nocResult.nocTitle,
                    }
                    : current
            );

            setSelectedNoc(
                nocResult.nocCode
                    ? { code: nocResult.nocCode, title: nocResult.nocTitle ?? '' }
                    : null
            );

            setDetailsMessage('Details saved.');
        } catch {
            setDetailsMessage('Failed to save details.');
        } finally {
            setIsSavingDetails(false);
        }
    };

    const deleteUploadedResume = async () => {
        if (!uploadedResume) return;

        setIsDeletingResume(true);
        setDetailsMessage('');
        try {
            await ResumeManagementService.deleteResume(uploadedResume.id);
            resetUploadState();
        } catch {
            setDetailsMessage('Failed to delete resume.');
        } finally {
            setIsDeletingResume(false);
        }
    };

    const isUploading = uploadState === 'uploading';
    const previewTitle = resumeFile
        ? `Preview: ${resumeFile.name}`
        : 'Preview';

    const alertClassName =
        uploadState === 'success'
            ? 'alert-success'
            : uploadState === 'error'
                ? 'alert-danger'
                : uploadState === 'uploading'
                    ? 'alert-primary'
                    : 'alert-secondary';

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            disableClose={isUploading}
            title="Upload Resume"
            subtitle="Please redact personal information before uploading — the preview below is exactly what other users will see. Choose a PDF to preview it before uploading (size limit 1,000,000 bytes). You can edit the targeting occupation and note afterward."
        >
            <div className="container-fluid">
                <div className="row g-4">
                    <div className="col-12 col-lg-7 d-flex flex-column gap-4">
                        <div className="card border-0 bg-body-tertiary">
                            <div className="card-body d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                                <div>
                                    <h3 className="h6 mb-1">Select a file</h3>
                                </div>

                                <div className="d-flex flex-column align-items-md-end gap-2">
                                    <label className="btn btn-outline-primary mb-0">
                                        Browse files
                                        <input
                                            key={fileInputKey}
                                            id="fileUpload"
                                            type="file"
                                            accept=".pdf,application/pdf"
                                            onChange={handleInputedResume}
                                            className="d-none"
                                        />
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="card shadow-sm flex-grow-1 d-flex flex-column">
                            <div className="card-header bg-body-tertiary d-flex justify-content-between align-items-center">
                                <div className="fw-semibold text-truncate flex-grow-1 pe-2" title={previewTitle}>
                                    {previewTitle}
                                </div>
                                {resumeFile && (
                                    <span className="badge text-bg-secondary ms-2 flex-shrink-0">
                                        {formatFileSize(resumeFile.size)}
                                    </span>
                                )}
                            </div>

                            <div className="card-body p-0 flex-grow-1 d-flex overflow-hidden">
                                {resumeURL ? (
                                    <iframe
                                        id="pdfView"
                                        title="Resume preview"
                                        className="border-0 w-100 h-100"
                                        src={resumeURL}
                                        style={{ minHeight: 420 }}
                                    />
                                ) : (
                                    <div className="d-flex align-items-center justify-content-center text-center text-muted p-5 w-100" style={{ minHeight: 420 }}>
                                        <div>
                                            <div className="fw-semibold mb-1">No preview yet</div>
                                            <div className="small">Choose a PDF to see it here.</div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-lg-5">
                        <div className="card shadow-sm h-100">
                            <div className="card-header bg-body-tertiary fw-semibold">
                                Edit Resume Details
                            </div>
                            <div className="card-body d-flex flex-column gap-3">
                                <div>
                                    <label className="form-label mb-1">Note</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={friendlyNameInput}
                                        onChange={(e) => setFriendlyNameInput(e.target.value)}
                                        maxLength={100}
                                        disabled={isSavingDetails || isDeletingResume}
                                    />
                                </div>

                                <div>
                                    <label className="form-label mb-1">Occupation</label>
                                    <NocClassificationPicker
                                        initialSelectedNoc={selectedNoc}
                                        onSelectedNocChange={setSelectedNoc}
                                    />
                                </div>

                                {detailsMessage && (
                                    <div className="alert alert-secondary mb-0 py-2" role="alert">
                                        {detailsMessage}
                                    </div>
                                )}

                                <div className="d-flex gap-2 mt-auto">
                                    <button
                                        type="button"
                                        className="btn btn-primary"
                                        onClick={saveUploadedResumeDetails}
                                        disabled={isSavingDetails || isDeletingResume}
                                    >
                                        {isSavingDetails ? 'Saving...' : 'Save'}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-outline-danger"
                                        onClick={deleteUploadedResume}
                                        disabled={!uploadedResume || isSavingDetails || isDeletingResume}
                                    >
                                        {isDeletingResume ? 'Deleting...' : 'Delete'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mt-4 pt-3 border-top">
                    <div className="flex-grow-1">
                        {uploadMessage && (
                            <div className={`alert ${alertClassName} mb-0 py-2`} role="alert">
                                {isUploading && (
                                    <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                                )}
                                {uploadMessage}
                            </div>
                        )}
                    </div>

                    <div className="d-flex gap-2 justify-content-sm-end ms-sm-auto">
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={handleClose}
                            disabled={isUploading}
                        >
                            Cancel
                        </button>
                        <button
                            className="btn btn-primary"
                            onClick={uploadResume}
                            disabled={isUploading || resumeFile == null}
                        >
                            {isUploading ? 'Uploading...' : 'Upload'}
                        </button>
                    </div>
                </div>
            </div>
        </Modal>
    );
};

export default UploadModal;

