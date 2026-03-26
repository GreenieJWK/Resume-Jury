import { useState } from 'react';
import UploadModal from './UploadModal';
import ResumeDetail from './components/ResumeDetail'
import { apiFetch } from "./utils/api";
import type  ResumeStats  from './types/resume-stats'





const UploadResumePage = () => {
  

    const [showUpload, setShowUpload] = useState(false);
    const [resumeID, setResumeId] = useState<string | null>();
    const [uploadedResume, setuploadedResume] = useState<ResumeStats>();


    // set the resumeID to use later
    const handleSentResumeID = (resume: string) => {
        setResumeId(resume);
    };

    //get the uploaded resume's stats by id
    const getUploadedResume = async () =>
    {
        
        
            try {
                const resume = await apiFetch<ResumeStats>(`api/stats/getSingleResumeStats/${resumeID}`);
                setuploadedResume(resume);
            }
            catch (error) {
                console.error("Error fetching resume stats from upload page:", error);
                console.log(resumeID?.toString());
               
            }
            finally {
                setShowUpload(false);
            }
        
    }

    //when the modal is closed do this
    const handleModalClose = () =>
    {
        setShowUpload(false);
        getUploadedResume();
    }

    return (

        <>
            <UploadModal isOpen={showUpload} onClose={handleModalClose} uploadedResumeId={handleSentResumeID}>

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

           
 
        </>

    );
}
export default UploadResumePage;

