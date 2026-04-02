import React, { type ChangeEvent, useState } from 'react';
import Modal from './components/XLModal';
import ResumeManagementService from './services/ResumeManagementService';
import ResumeDetail from './components/ResumeDetail'
import type ResumeStats from './types/resume-stats'
import { apiFetch } from "./utils/api";

interface UploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    onUploadComplete?: (input: string) => void;
}

const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onUploadComplete }) => {



    const [resumeFile, setResumeFile] = useState<File | null>(null);
    // const [resumeID, setResumeID] = useState<string | null>(null);
    const [resumeURL, setResumeURL] = useState<string | null>(null);
    const [uploadedResume, setUploadedResume] = useState<ResumeStats | null>(null);
    const [fileInputKey, setFileInputKey] = useState(0);

    const resetUseSates = () => {
        setResumeFile(null);
        // setResumeID(null);
        setResumeURL(null);
        setUploadedResume(null);
        setUploadState('idle');
        setUploadMessage('');
        setFileInputKey((currentKey) => currentKey + 1);
    };

    const resetUseSates = () =>
    {
        resetUploadState();
        onClose();
    }

    const handleUploadedResumeDeleted = () => {
        resetUploadState();
    };

    // get the uploaded resume by its id
    const getUploadedResume = async (id: string) => {
        try {

            if (resumeID) {
                const resume = await apiFetch<ResumeStats>(`api/stats/getSingleResumeStats/${resumeID}`);
                setuploadedResume(resume);
                console.log(resumeID);
            }

        }
        catch (error) {
            console.error("Error fetching resume stats from upload page:", error);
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
            setUploadState('idle');
            setUploadMessage('');
        };
    };

    // upload the resume to database if we have a file
    const uploadResume = async () => {
        if (resumeFile != null) {

        try {
            const uploadedResumeID = await ResumeManagementService.uploadResume(resumeFile);
            const id = uploadedResumeID.id;

            onUploadComplete?.(id);
            await getUploadedResume(id);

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
                                <div className="col-12 col-md-6 m-2" >
                                    <div className="embed-responsive embed-responsive-21by9">
                                        <iframe id="pdfView" className="embed-responsive-item" height="450vh" width="650vh" src={resumeURL} />
                                    </div>
                                </div>
                            )}

                      

                       
                            {uploadedResume && (
                                <div className="col-12 col-md-4 m-2 ms-auto">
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

