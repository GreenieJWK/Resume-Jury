import { useState, useCallback } from 'react';
import UploadModal from './UploadModal';
import ResumeDetail from './components/ResumeDetail'
import ResumeStats from './types/resume-stats'




const UploadResumePage = () => {
  

    const [showUpload, setShowUpload] = useState(false);
    const [resumeID, setResumeId] = useState<string | null>();

    const handleSentResumeID = useCallback((resume: string) => {
       

        setResumeId(resume);
       
    }, []);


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

            <ResumeDetail/>

        </>

    );
}
export default UploadResumePage;

