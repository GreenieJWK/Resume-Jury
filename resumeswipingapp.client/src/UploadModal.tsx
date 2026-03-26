import React, { type ChangeEvent, useState} from 'react';
import Modal from './components/Modal';
import ResumeManagementService from './services/ResumeManagementService';
import ResumeDetail from './components/ResumeDetail'
import type ResumeStats from './types/resume-stats'
import { apiFetch } from "./utils/api";


interface UploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    uploadedResumeId: (input: string) => void;
}

const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, uploadedResumeId }) => {

  

    const [resumeFile, setResumeFile] = useState<File | null>(null);
    const [resumeID, setResumeID] = useState<string | null>(null);
    const [resumeURL, setResumeURL] = useState<string | null>(null);
    const [uploadedResume, setuploadedResume] = useState<ResumeStats>();

    const handleClose = () => {
        setResumeID(null);
        onClose();
    }

    const getUploadedResume = async () => {


        try {
            if (resumeID) {
                const resume = await apiFetch<ResumeStats>(`api/stats/getSingleResumeStats/${resumeID}`);
                setuploadedResume(resume);
            }
           
        }
        catch (error) {
            console.error("Error fetching resume stats from upload page:", error);
            console.log(resumeID?.toString());

        }
    }

    //when resume is inputed 
    const handleInputedResume = (input: ChangeEvent<HTMLInputElement>) => {
        const files = input.target.files;
        if (files) {
            const resume = files[0];
            const resumeURL = URL.createObjectURL(resume);
            setResumeURL(resumeURL);
            setResumeFile(resume);
        };
    };

    // upload the resume to database if we have a file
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

            finally {
                getUploadedResume();
            }
        }
           
    }

   

  
   

    return (

        <>

            <Modal isOpen={isOpen} onClose={handleClose}>
                <label id="dropArea">
                    Select a file
                    <input id='fileUpload' type='file' onChange={handleInputedResume}></input>
                </label>

                <button className="uploadButton btn btn-primary" onClick={uploadResume}>Upload</button>

                <div id="uploadedResume">
                    {resumeURL && <embed id="pdfView" className="pdfViewer" src={resumeURL} type="application/pdf" />}
                </div>

                <div className="row g-2">
                    {uploadedResume &&
                        <div className="col-12 col-md-6">
                            <ResumeDetail {...uploadedResume} />
                        </div>
                    }
                </div>
            </Modal>

          

        </>

    );
}
export default UploadModal;

