import { useRef, useState } from 'react';
import { useFileManagement } from '../hooks/useFileManagement';

// This component provides UI for uploading single or multiple PDF files.
function FileManagement() {
    const {
        selectedFile,
        isBusy,
        lastError,
        selectFile,
        uploadSelectedResume,
        uploadMultipleResumes
    } = useFileManagement();

    // Refs for hidden file input elements
    // Hidden file inputs are used to trigger the native file picker dialog when buttons are clicked.
    const singleFileInputRef = useRef<HTMLInputElement>(null);
    const multiFileInputRef = useRef<HTMLInputElement>(null);

    const [selectedMultiFiles, setSelectedMultiFiles] = useState<File[]>([]);
    const [uploadStatus, setUploadStatus] = useState<string | null>(null);

    // Handle changes in the multi-file input
    const onMultiFileChange = (files: FileList | null) => {
        if (!files) {
            setSelectedMultiFiles([]);
            return;
        }

        const pdfFiles = Array.from(files).filter(
            (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
        );

        setSelectedMultiFiles(pdfFiles);
    };

    // Handle single file upload
    const onUploadSingle = async () => {
        if (!selectedFile) {
            setUploadStatus('Select a file first.');
            return;
        }

        setUploadStatus('Uploading...');
        try {
            const result = await uploadSelectedResume();
            setUploadStatus(`Uploaded. Id: ${result.id}`);

            if (singleFileInputRef.current) {
                singleFileInputRef.current.value = '';
            }
        } catch {
            setUploadStatus('Upload failed.');
        }
    };

    // Handle multiple file upload
    const onUploadMultiple = async () => {
        if (selectedMultiFiles.length === 0) {
            return;
        }

        setUploadStatus(`Uploading ${selectedMultiFiles.length} file(s)...`);

        try {
            const result = await uploadMultipleResumes(selectedMultiFiles);
            setUploadStatus(`Done. Success: ${result.successCount}, Failed: ${result.failCount}`);
            setSelectedMultiFiles([]);

            if (multiFileInputRef.current) {
                multiFileInputRef.current.value = '';
            }
        } catch {
            setUploadStatus('Batch upload failed.');
        }
    };

    return (
        <div className="mb-3 text-center">
            {/* Single file input */}
            <input
                ref={singleFileInputRef}
                type="file"
                hidden
                accept="application/pdf,.pdf"
                onChange={(e) => selectFile(e.target.files?.[0] ?? null)}
            />

            {/* Multi file input */}
            <input
                ref={multiFileInputRef}
                type="file"
                hidden
                multiple
                accept="application/pdf,.pdf"
                onChange={(e) => onMultiFileChange(e.target.files)}
            />

            {/* Single file upload row */}
            <div className="mb-2 d-flex flex-column align-items-center">
                <div className="btn-group" role="group" aria-label="Single file upload">
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => singleFileInputRef.current?.click()}
                        disabled={isBusy}
                    >
                        Choose file
                    </button>
                    <button
                        type="button"
                        className="btn btn-success"
                        onClick={onUploadSingle}
                        disabled={!selectedFile || isBusy}
                    >
                        Upload
                    </button>
                </div>
                {selectedFile && <span className="mt-1">{selectedFile.name}</span>}
            </div>

            {/* Multiple file upload row */}
            <div className="mb-2 d-flex flex-column align-items-center">
                <div className="btn-group" role="group" aria-label="Multiple file upload">
                    <button
                        type="button"
                        className="btn btn-outline-primary"
                        onClick={() => multiFileInputRef.current?.click()}
                        disabled={isBusy}
                    >
                        Upload multiple PDFs
                    </button>
                    <button
                        type="button"
                        className="btn btn-outline-success"
                        onClick={onUploadMultiple}
                        disabled={selectedMultiFiles.length === 0 || isBusy}
                    >
                        Upload selected PDFs
                    </button>
                </div>
                {selectedMultiFiles.length > 0 && (
                    <span className="mt-1">
                        <strong>{selectedMultiFiles.length}</strong> PDF(s) selected for batch upload.
                    </span>
                )}
            </div>

            {uploadStatus && <div className="mt-2 alert alert-info p-2">{uploadStatus}</div>}
            {lastError && <div className="mt-2 alert alert-warning p-2">{lastError}</div>}
        </div>
    );
}

export default FileManagement;
