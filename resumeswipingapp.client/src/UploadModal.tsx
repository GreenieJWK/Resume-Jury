import React, { type ChangeEvent, useState } from 'react';
import Modal from './components/XLModal';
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
    const [uploadedResume, setuploadedResume] = useState<ResumeStats | null>(null);

    const resetUseSates = () => {
        setResumeFile(null);
        setResumeID(null);
        setResumeURL(null);
        setuploadedResume(null);
        onClose();
    }


    // get the uploaded resume by its id
    const getUploadedResume = async () => {


        try {

            if (resumeID) {
                const resume = await apiFetch<ResumeStats>(`api/stats/getSingleResumeStats/${resumeID}`);
                setuploadedResume(resume);
                console.log(resumeID);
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
            setResumeURL(resumeURL + "#view=FitH");
            setResumeFile(resume);
        };
    };

    // upload the resume to database if we have a file
    const uploadResume = async () => {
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

            <Modal isOpen={isOpen} onClose={resetUseSates}>
                <div className="container-fluid">
                    <div className="row">


                        <div className="mb-3">
                            <input className="form-control" id='fileUpload' type='file' onChange={handleInputedResume}></input>
                        </div>

                        
                        <div className="row g-2" id="uploadedResume">
                            {resumeURL && (
                                <div className="col-12 col-md-6">
                                    <div className="embed-responsive embed-responsive-21by9">
                                        <iframe id="pdfView" className="embed-responsive-item" height="500vh" width="600vh" src={resumeURL} />
                                    </div>
                                </div>
                            )}

                        </div>

                        <div className="row g-2">
                            {uploadedResume && (
                                <div className="col-12 col-md-6">
                                    <ResumeDetail {...uploadedResume} />
                                </div>
                            )}
                        </div>

                        <div className="mb-2">
                            <button className="uploadButton btn btn-primary" onClick={uploadResume}>Upload</button>
                        </div>
                    </div>
                </div>
            </Modal>



        </>

    );
}
export default UploadModal;

