import React, { type ChangeEvent, useState } from 'react';
import Modal from './components/Modal';



interface UploadModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose,  }) => {
    const [resumeURL, setResumeURL] = useState<string | null>(null);

    const handleInputedResume = (input: ChangeEvent<HTMLInputElement>) => {
        const files = input.target.files;

        if (files) {
            const resume = files[0];
            const url = URL.createObjectURL(resume);
            setResumeURL(url);
        };
    };


    return (

        <>

            <Modal isOpen={isOpen} onClose={onClose}>
                <label id="dropArea">
                    Drop to upload
                    <input id='fileUpload' type='file' onChange={handleInputedResume}></input>
                </label>

                <h1>UPLOAD THE FILE</h1>

                <div id="uploadedResume">
                    {resumeURL && <embed id="pdfView" className="pdfViewer" src={resumeURL} type="application/pdf" />}
                </div>
            </Modal>

          

        </>

    );
}
export default UploadModal;

