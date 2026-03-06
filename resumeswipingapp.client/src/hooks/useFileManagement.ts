import { useRef, useState } from 'react';
import ResumeManagementService from '../services/ResumeManagementService';

export function useFileManagement() {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploadStatus, setUploadStatus] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const selectFile = (file: File | null) => setSelectedFile(file);

    const uploadResume = async () => {
        if (!selectedFile) {
            setUploadStatus('Select a file first.');
            return;
        }
        setUploadStatus('Uploading...');
        try {
            const result = await ResumeManagementService.uploadResume(selectedFile);
            setUploadStatus(`Uploaded. Id: ${result.id}`);
            setSelectedFile(null);
        } catch {
            setUploadStatus('Upload failed.');
        }
    };

    const uploadMultipleResumes = async (files: File[]) => {
        setUploadStatus(`Uploading ${files.length} file(s)...`);

        const results = await Promise.allSettled(
            files.map((file) => ResumeManagementService.uploadResume(file))
        );

        const successCount = results.filter(r => r.status === 'fulfilled').length;
        const failCount = results.length - successCount;

        setUploadStatus(`Done. Success: ${successCount}, Failed: ${failCount}`);
    };

    const downloadResume = async (id: string) => {
        try {
            const blob = await ResumeManagementService.downloadResume(id);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'resume_downloaded.pdf';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch {
            // Optionally handle error
        }
    };

    const downloadRandomResume = async () => {
        try {
            const blob = await ResumeManagementService.downloadRandomResume();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'resume_random.pdf';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch {
            // Optionally handle error
        }
    };

    const openResumeInNewTab = async (id: string) => {
        try {
            const blob = await ResumeManagementService.downloadResume(id);
            const url = window.URL.createObjectURL(blob);
            window.open(url, '_blank');
        } catch {
            // Optionally handle error
        }
    };

    return {
        fileInputRef,
        selectedFile,
        uploadStatus,
        selectFile,
        uploadResume,
        downloadResume,
        downloadRandomResume,
        openResumeInNewTab,
        uploadMultipleResumes
    };
}