
import UploadModal from './UploadModal';
import { useState, useCallback, useRef } from 'react';
import { useFileManagement } from './hooks/useFileManagement'



const UploadResumePage = () => {
    const {
        selectedFile,
        uploadSelectedResume,
    } = useFileManagement();

    const [showUpload, setShowUpload] = useState(false);
    const [inputedResume, setInputedResume] = useState<string | null>(null);
    const singleFileInputRef = useRef<HTMLInputElement>(null);

    const [uploadStatus, setUploadStatus] = useState<string | null>(null);



    const handleSentResumeURL = useCallback((resume: string) => {
        setInputedResume(resume);
        setShowUpload(false);
    }, []);

    const handleSentResumeFile = useCallback((resume: File) => {
       
      
    }, []);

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
    
    return (

        <>
            <UploadModal sentResumeFile={handleSentResumeFile} sentResumeURL={handleSentResumeURL}  isOpen={showUpload} onClose={() => setShowUpload(false)}>

            </UploadModal>

            <div className="mb-3">
            <li id="uploadButton">
                <a
                    href="#"
                    onClick={e => {
                        e.preventDefault();
                        setShowUpload(true);
                    }}
                >
                    Open Uplaod
                </a>
                </li>
            </div>
            <h2>Hey before you upload make sure you REDACT/hide all of your personal infomation!</h2>

            <div id="uploadedResume">
                {inputedResume && <embed id="pdfView" className="pdfViewer" src={inputedResume} type="application/pdf" />}

            </div>
            {uploadStatus && <div className="mt-2 alert alert-info p-2">{uploadStatus}</div>}
        </>

    );
}
export default UploadResumePage;

