import React from 'react';
import { useFileManagement } from '../hooks/useFileManagement';

function FileManagement() {
    const {
        fileInputRef,
        selectedFile,
        uploadStatus,
        selectFile,
        uploadResume,
        //downloadRandomResume
    } = useFileManagement();

    return (
        <div className="mb-3">
            <input
                ref={fileInputRef}
                type="file"
                hidden
                onChange={e => selectFile(e.target.files?.[0] ?? null)}
            />
            <div className="btn-group" role="group" aria-label="File actions">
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
                {/*<button*/}
                {/*    type="button"*/}
                {/*    className="btn btn-secondary"*/}
                {/*    onClick={downloadRandomResume}*/}
                {/*>*/}
                {/*    Download Random Resume*/}
                {/*</button>*/}
            </div>
            {selectedFile && (
                <span className="ms-2">{selectedFile.name}</span>
            )}
            {uploadStatus && (
                <div className="mt-2 alert alert-info p-2">{uploadStatus}</div>
            )}
        </div>
    );
}

export default FileManagement;
