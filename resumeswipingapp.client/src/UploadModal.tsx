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

    // minimal feedback state
    const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
    const [uploadMessage, setUploadMessage] = useState<string>('');

    const resetUploadState = () => {
        if (resumeURL) {
            URL.revokeObjectURL(resumeURL);
        }

        setResumeFile(null);
        // setResumeID(null);
        setResumeURL(null);
        setUploadedResume(null);
        setUploadState('idle');
        setUploadMessage('');
        setFileInputKey((currentKey) => currentKey + 1);
    };

    const resetUseSates = () => {
        resetUploadState();
        onClose();
    }

    const handleUploadedResumeDeleted = () => {
        resetUploadState();
    };

    // get the uploaded resume by its id
    const getUploadedResume = async (id: string) => {
        try {
            const resume = await apiFetch<ResumeStats>(`api/stats/getSingleResumeStats/${id}`);
            setUploadedResume(resume);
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
            setResumeURL(resumeURL);
            setResumeFile(resume);
            setUploadState('idle');
            setUploadMessage('');
        };
    };

    // upload the resume to database if we have a file
    const uploadResume = async () => {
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

            onUploadComplete?.(id);
            await getUploadedResume(id);

            setUploadState('success');
            setUploadMessage('Upload successful.');
        }
        catch {
            setUploadState('error');
            setUploadMessage('Upload failed. Please try again.');
        }
    }

    return (
        <>
            <Modal isOpen={isOpen} onClose={resetUseSates}>
                <div className="container-fluid">
                    <div className="row">
                <label id="dropArea">
                    Select a file
                    <input key={fileInputKey} id='fileUpload' type='file' onChange={handleInputedResume}></input>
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
                            <ResumeDetail {...uploadedResume} onDelete={handleUploadedResumeDeleted} />
                        </div>
                    )}
                    </div>
                    </div>
                </div>
            </Modal>
        </>
    );
}
export default UploadModal;

