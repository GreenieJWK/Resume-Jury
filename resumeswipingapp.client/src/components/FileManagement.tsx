import React, { useRef, useState } from 'react';
import { useFileManagement } from '../hooks/useFileManagement';

function FileManagement() {
    const {
        fileInputRef,
        selectedFile,
        uploadStatus,
        selectFile,
        uploadResume,
        uploadMultipleResumes
    } = useFileManagement();

    const multiFileInputRef = useRef<HTMLInputElement>(null);
    const [selectedMultiFiles, setSelectedMultiFiles] = useState<File[]>([]);

    const onMultiFileChange = (files: FileList | null) => {
        if (!files) {
            setSelectedMultiFiles([]);
            return;
        }

        const pdfFiles = Array.from(files).filter(
            f => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
        );

        setSelectedMultiFiles(pdfFiles);
    };

    const onUploadMultiple = async () => {
        if (selectedMultiFiles.length === 0) return;
        await uploadMultipleResumes(selectedMultiFiles);
        setSelectedMultiFiles([]);
        if (multiFileInputRef.current) {
            multiFileInputRef.current.value = '';
        }
    };

    return (
        <div className="mb-3">
            {/* Single file input */}
            <input
                ref={fileInputRef}
                type="file"
                hidden
                accept="application/pdf,.pdf"
                onChange={e => selectFile(e.target.files?.[0] ?? null)}
            />

            {/* Multi file input */}
            <input
                ref={multiFileInputRef}
                type="file"
                hidden
                multiple
                accept="application/pdf,.pdf"
                onChange={e => onMultiFileChange(e.target.files)}
            />

            {/* Single file upload row */}
            <div className="mb-2">
                <div className="btn-group" role="group" aria-label="Single file upload">
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        Choose file
                    </button>
                    <button
                        type="button"
                        className="btn btn-success"
                        onClick={uploadResume}
                        disabled={!selectedFile}
                    >
                        Upload
                    </button>
                </div>
                {selectedFile && <span className="ms-2">{selectedFile.name}</span>}
            </div>

            {/* Multiple file upload row */}
            <div className="mb-2">
                <div className="btn-group" role="group" aria-label="Multiple file upload">
                    <button
                        type="button"
                        className="btn btn-outline-primary"
                        onClick={() => multiFileInputRef.current?.click()}
                    >
                        Upload multiple PDFs
                    </button>
                    <button
                        type="button"
                        className="btn btn-outline-success"
                        onClick={onUploadMultiple}
                        disabled={selectedMultiFiles.length === 0}
                    >
                        Upload selected PDFs
                    </button>
                </div>
                {selectedMultiFiles.length > 0 && (
                    <span className="ms-2">
                        <strong>{selectedMultiFiles.length}</strong> PDF(s) selected for batch upload.
                    </span>
                )}
            </div>

            {uploadStatus && (
                <div className="mt-2 alert alert-info p-2">{uploadStatus}</div>
            )}
        </div>
    );
}

export default FileManagement;
