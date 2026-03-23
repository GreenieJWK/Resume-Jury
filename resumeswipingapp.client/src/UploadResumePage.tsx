import { useState, useCallback } from 'react';
import UploadModal from './UploadModal';
import ResumeDetail from './components/ResumeDetail'
import ResumeManagementService from "./services/ResumeManagementService";
import type ResumeStats from './types/resume-stats'




const UploadResumePage = () => {
  

    const [showUpload, setShowUpload] = useState(false);
    const [resumeID, setResumeId] = useState<string | null>();
    const [resume, setResume] = useState<ResumeStats>();



    const handleSentResumeID = useCallback((resume: string) => {
        setResumeId(resume);
       
    }, []);

    const getUploadedResume = async () =>
    {
        if (resumeID != null) {
            const uploadedResume = await ResumeManagementService.downloadResume(resumeID);
            setResume(uploadedResume);
        }
    }
    getUploadedResume();

    return (

        <>
            <UploadModal isOpen={showUpload} onClose={() => setShowUpload(false)} uploadedResumeId={handleSentResumeID}>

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

           
                <div className="col-12 col-md-6" key={resume.id}>
                    <ResumeDetail {...resume} onDelete={handleDeleteResume} />
                </div>
      
        </>

    );
}
export default UploadResumePage;

