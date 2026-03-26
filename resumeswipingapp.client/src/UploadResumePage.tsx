import { useState, useCallback } from 'react';
import UploadModal from './UploadModal';
import ResumeDetail from './components/ResumeDetail'
import { ApiError, apiFetch } from "./utils/api";
import type  ResumeStats  from './types/resume-stats'
import { resume } from 'react-dom/server';




const UploadResumePage = () => {
  

    const [showUpload, setShowUpload] = useState(false);
    const [resumeID, setResumeId] = useState<string | null>();
    const [uploadedResume, setuploadedResume] = useState<ResumeStats[]>([]);
    const [loading, setLoading] = useState(true);



    const handleSentResumeID = (resume: string) => {
        setResumeId(resume);
       
    };

    const getUploadedResume = async () =>
    {
        
            try {
                const resume = await apiFetch<ResumeStats[]>(`/api/stats/${resumeID}`);
                setuploadedResume(resume);
                console.log(uploadedResume[0].totalView);
                setLoading(false);
            }
            catch (error) {
                console.error("Error fetching resume stats from upload page:", error);
                console.log(resumeID?.toString());
               
            }
            finally {
                setShowUpload(false);
            }
        
    }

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

           
            <div className="row g-2">
                {uploadedResume.map((resume) => (
                    <div className="col-12 col-md-6" key={resume.id}>
                        <ResumeDetail {...resume}/>
                    </div>
                ))}
            </div>
      
        </>

    );
}
export default UploadResumePage;

