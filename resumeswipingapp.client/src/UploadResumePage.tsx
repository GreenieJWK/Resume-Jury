import React from 'react';
import './UploadResumePage.css';
import UploadModal from './UploadModal';
import { useState, useCallback } from 'react';



const UploadResumePage = () => {
    const [showUpload, setShowUpload] = useState(false);
    const [inputedResume, setInputedResume] = useState<string | null>(null);


    const handleSentResume = useCallback((resume: string) => {


        setInputedResume(resume);
        setShowUpload(false);
    }, []);
    
    return (

        <>
            <UploadModal sentResume={handleSentResume}  isOpen={showUpload} onClose={() => setShowUpload(false)}>

            </UploadModal>

            <li id="uploadButton">
                <a
                    className="nav-link"
                    href="#"
                    onClick={e => {
                        e.preventDefault();
                        setShowUpload(true);
                    }}
                >
                    Upload
                </a>
            </li>

            <div id="uploadedResume">
                {inputedResume && <embed id="pdfView" className="pdfViewer" src={inputedResume} type="application/pdf" />}
            </div>
            
        </>

    );
}
export default UploadResumePage;

