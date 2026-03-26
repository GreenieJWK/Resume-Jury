import React, { type ChangeEvent, useState } from 'react';
import Modal from './components/Modal';
import ResumeManagementService from './services/ResumeManagementService';
import { resume } from 'react-dom/server';



interface UploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    uploadedResumeId: (input: string) => void;
}

const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, uploadedResumeId }) => {

  

    const [resumeFile, setResumeFile] = useState<File | null>(null);
    const [resumeID, setResumeID] = useState<string | null>(null);
    const [resumeURL, setResumeURL] = useState<string | null>(null);

    const handleInputedResume = (input: ChangeEvent<HTMLInputElement>) => {
        const files = input.target.files;
        if (files) {
            const resume = files[0];
            const resumeURL = URL.createObjectURL(resume);
            setResumeURL(resumeURL);
            setResumeFile(resume);
        };
    };

    const uploadResume = async () =>
    {
        if (resumeFile != null) {


            try {
                const uploadedResumeID = await ResumeManagementService.uploadResume(resumeFile);

                setResumeID(uploadedResumeID.id);
                uploadedResumeId(uploadedResumeID.id);
            }
            catch {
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

                <button className="uploadButton btn btn-primary" onClick={uploadResume}>Upload</button>

                <div id="uploadedResume">
                    {resumeURL && <embed id="pdfView" className="pdfViewer" src={resumeURL} type="application/pdf" />}
                </div>
            </Modal>

          

        </>

    );
}
export default UploadModal;

