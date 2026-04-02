import { useState } from 'react';
import ResumeManagementService from '../services/ResumeManagementService';

// This hook provides functionality for managing file uploads and downloads.
type UploadSingleResult = {
    id: string;
};

// This type represents the result of a batch upload operation, including counts of total, successful, and failed uploads.
type UploadBatchResult = {
    total: number;
    successCount: number;
    failCount: number;
};

// The useFileManagement hook encapsulates state and functions related to file selection, uploading, and downloading resumes.
export function useFileManagement() {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isBusy, setIsBusy] = useState(false);
    const [lastError, setLastError] = useState<string | null>(null);

    const selectFile = (file: File | null) => {
        setSelectedFile(file);
    };

    const uploadSelectedResume = async (): Promise<UploadSingleResult> => {
        if (!selectedFile) {
            throw new Error('No file selected.');
        }

        setIsBusy(true);
        setLastError(null);

        try {
            const result = await ResumeManagementService.uploadResume(selectedFile);
            setSelectedFile(null);
            return { id: result.id };
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Upload failed.';
            setLastError(message);
            throw error;
        } finally {
            setIsBusy(false);
        }
    };

    const uploadMultipleResumes = async (files: File[]): Promise<UploadBatchResult> => {
        if (files.length === 0) {
            return { total: 0, successCount: 0, failCount: 0 };
        }

        setIsBusy(true);
        setLastError(null);

        try {
            const results = await Promise.allSettled(
                files.map((file) => ResumeManagementService.uploadResume(file))
            );

            const successCount = results.filter((r) => r.status === 'fulfilled').length;
            const failCount = results.length - successCount;

            return {
                total: results.length,
                successCount,
                failCount
            };
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Batch upload failed.';
            setLastError(message);
            throw error;
        } finally {
            setIsBusy(false);
        }
    };

    const getResumeBlob = async (id: string): Promise<Blob> => {
        return ResumeManagementService.downloadResume(id);
    };

    // const getRandomResume = async (): Promise<{ id: string; blob: Blob }> => {
    //     return ResumeManagementService.downloadRandomResume();
    // };

    const openResumeInNewTab = async (id: string): Promise<void> => {
        setLastError(null);

        // Open immediately from user gesture context.
        const openedWindow = window.open('', '_blank', 'noopener,noreferrer');
        if (!openedWindow) {
            const message = 'Popup blocked. Allow popups for this site and try again.';
            setLastError(message);
            throw new Error(message);
        }

        try {
            const blob = await getResumeBlob(id);
            const objectUrl = URL.createObjectURL(blob);

            openedWindow.location.href = objectUrl;

            // Cleanup after tab has had time to load.
            setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
        } catch (error) {
            openedWindow.close();
            const message = error instanceof Error ? error.message : 'Failed to open resume.';
            setLastError(message);
            throw error;
        }
    };

    return {
        selectedFile,
        isBusy,
        lastError,
        selectFile,
        uploadSelectedResume,
        uploadMultipleResumes,
        getResumeBlob,
        // getRandomResume,
        openResumeInNewTab
    };
}