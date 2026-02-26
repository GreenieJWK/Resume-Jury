import React from "react";
import ResumePreview from "../components/ResumePreview";

// Placeholder data for resumes
const resumes = [
  { id: 1, passCount: 5, tossCount: 2 },
  { id: 2, passCount: 3, tossCount: 1 },
  { id: 3, passCount: 7, tossCount: 0 },
  { id: 4, passCount: 2, tossCount: 4 },
];

const ResumeManagementPage: React.FC = () => {
  return (
    <div className="container mt-4">
      <div className="row g-5">
        {resumes.map((resume) => (
          <div className="col-6 col-sm-4 col-md-3" key={resume.id}>
            <ResumePreview passCount={resume.passCount} tossCount={resume.tossCount} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ResumeManagementPage;