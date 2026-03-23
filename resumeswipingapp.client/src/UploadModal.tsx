import React, { type ChangeEvent, useState } from 'react';
import Modal from './components/Modal';
import {useFileManagement} from './hooks/useFileManagement';



interface UploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    uploadedResumeId: (input: string) => void;
}

const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, uploadedResumeId }) => {
    const {
        selectedFile,
        isBusy,
        selectFile,
        uploadSelectedResume,
    } = useFileManagement();



    const [resumeURL, setResumeURL] = useState<string | null>(null);
    const [resumeID, setResumeID] = useState<string | null>(null);

    const handleInputedResume = (input: ChangeEvent<HTMLInputElement>) => {
        const files = input.target.files;
        if (files) {
            const resume = files[0];
            selectFile(resume);
            const url = URL.createObjectURL(resume);
            setResumeURL(url);
        };
    };

    const uploadResume = async () =>
    {
        if (selectedFile && !isBusy) {
            try {
                const uploadedResumeID = await uploadSelectedResume();

                setResumeID(uploadedResumeID.id);
            }
            catch{
                console.log("Upload Failed - Resume Upload Page");
                setResumeID(null);
            }
           
           
        }
    }
   

    return (

        <>

            <Modal isOpen={isOpen} onClose={onClose}>
                <label id="dropArea">
                    Select a file
                    <input id='fileUpload' type='file' onChange={handleInputedResume}></input>
                </label>

                <button className="uploadButton" onClick={uploadResume}></button>

                <div id="uploadedResume">
                    {resumeURL && <embed id="pdfView" className="pdfViewer" src={resumeURL} type="application/pdf" />}
                </div>
            </Modal>

          

        </>

    );
}
export default UploadModal;

