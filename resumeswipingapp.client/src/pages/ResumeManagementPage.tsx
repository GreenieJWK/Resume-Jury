import React, { useEffect, useState } from "react";
import FileManagement from "../components/FileManagement";
import ResumeDetail from "../components/ResumeDetail";
import type ResumeStats from "../types/resume-stats";
import ResumeManagementService from "../services/ResumeManagementService";
import AuthService from "../services/AuthService";

//const dummyResumes: ResumeStats[] = [
//  {
//    id: "1",
//    fileName: "resume1.pdf",
//    friendlyName: "Font size 64",
//    uploadedAt: "2026-03-01T10:00:00Z",
//    totalView: 12,
//    totalLikes: 2,
//    totalDislikes: 10,
//    averageViewingSeconds: 17,
//    averageViewingDistance: 1,
//  },
//  {
//    id: "2",
//    fileName: "resume2.pdf",
//    friendlyName: "12 pages",
//    uploadedAt: "2026-03-02T11:30:00Z",
//    totalView: 20,
//    totalLikes: 1,
//    totalDislikes: 19,
//    averageViewingSeconds: 18,
//    averageViewingDistance: 2.2,
//  },
//  {
//    id: "3",
//    fileName: "resume3.pdf",
//    friendlyName: "copypasta",
//    uploadedAt: "2026-03-03T09:15:00Z",
//    totalView: 7,
//    totalLikes: 7,
//    totalDislikes: 0,
//    averageViewingSeconds: 32,
//    averageViewingDistance: 1,
//  },
//];

const ResumeManagementPage: React.FC = () => {
  const [resumes, setResumes] = useState<ResumeStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Commented out API call
     const fetchResumes = async () => {
       try {
         const data = await ResumeManagementService.fetchAllResumeStats();
           setResumes(data);
           if (await !AuthService.updateReview()) {
               throw "Update Review failed"
           }
       } catch (error) {
           console.error("Error fetching resume stats:", error);
         setResumes([]);
       } finally {
         
         setLoading(false);
       }
     };
     fetchResumes();

    // Use dummy data instead
    //setResumes(dummyResumes);
    setLoading(false);
  }, []);

  const handleDeleteResume = (id: string) => {
    // Remove the deleted resume from the state
    setResumes((prevResumes) => prevResumes.filter((resume) => resume.id !== id));
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container mt-2">
      <div className="row">
        <div className="col-12">
          <FileManagement />
        </div>
      </div>
      <div className="row g-2">
        {resumes.map((resume) => (
          <div className="col-12 col-md-6" key={resume.id}>
            <ResumeDetail {...resume} onDelete={handleDeleteResume} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ResumeManagementPage;