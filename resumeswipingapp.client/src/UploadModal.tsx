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
    // const [resumeID, setResumeID] = useState<string | null>(null);
    const [resumeURL, setResumeURL] = useState<string | null>(null);
    const [uploadedResume, setUploadedResume] = useState<ResumeStats | null>(null);

    // minimal feedback state
    const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
    const [uploadMessage, setUploadMessage] = useState<string>('');

    const resetUseSates = () =>
    {
        setResumeFile(null);
        // setResumeID(null);
        setResumeURL(null);
        setUploadedResume(null);
        setUploadState('idle');
        setUploadMessage('');
        onClose();
    }

    // get the uploaded resume by its id
    const getUploadedResume = async (id: string) => {
        try {
            const resume = await apiFetch<ResumeStats>(`api/stats/getSingleResumeStats/${id}`);
            setUploadedResume(resume);
            console.log(id);
        }
        catch (error) {
            console.error("Error fetching resume stats from upload page:", error);
            console.log(id);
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
            setUploadState('idle');
            setUploadMessage('');
        };
    };

    // upload the resume to database if we have a file
    const uploadResume = async () =>
    {
        if (resumeFile == null) {
            setUploadState('error');
            setUploadMessage('Please select a file first.');
            return;
        }

        setUploadState('uploading');
        setUploadMessage('Uploading...');

        try {
            const uploadedResumeID = await ResumeManagementService.uploadResume(resumeFile);
            const id = uploadedResumeID.id;

            // setResumeID(id);
            uploadedResumeId(id);
            await getUploadedResume(id);

            setUploadState('success');
            setUploadMessage('Upload successful.');
        }
        catch {
            console.log("Upload Failed - Resume Upload Page");
            // setResumeID(null);
            setUploadState('error');
            setUploadMessage('Upload failed. Please try again.');
        }
    }

    return (
        <>
            <Modal isOpen={isOpen} onClose={resetUseSates}>
                <label id="dropArea">
                    Select a file
                    <input id='fileUpload' type='file' onChange={handleInputedResume}></input>
                </label>
                <div className="mb-2">
                    <button className="uploadButton btn btn-primary" onClick={uploadResume} disabled={uploadState === 'uploading'}>
                        {uploadState === 'uploading' ? 'Uploading...' : 'Upload'}
                    </button>
                </div>

                {uploadMessage && (
                    <div className={`mb-2 small ${uploadState === 'success' ? 'text-success' : uploadState === 'error' ? 'text-danger' : 'text-muted'}`}>
                        {uploadMessage}
                    </div>
                )}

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

