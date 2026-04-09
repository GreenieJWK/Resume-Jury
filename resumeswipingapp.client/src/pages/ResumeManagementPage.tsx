import React, { useEffect, useState } from "react";
import FileManagement from "../components/FileManagement";
import ResumeDetail from "../components/ResumeDetail";
import type ResumeStats from "../types/resume-stats";
import ResumeManagementService from "../services/ResumeManagementService";
import AuthService from "../services/AuthService";
import { useAccountType } from '../contexts/AccountTypeContext';
import { useNavigate } from 'react-router-dom';

const ResumeManagementPage: React.FC = () => {
    const [resumes, setResumes] = useState<ResumeStats[]>([]);
    const [loading, setLoading] = useState(true);
    const { accountType } = useAccountType();
    const navigate = useNavigate();

    // If leaving the page after the resume details have been loaded, we update the feedback viewing timestamp.
    useEffect(() => {
        return () => {
            if (!loading) {
                AuthService.updateReview();
            }
        };
    }, [loading]);

    useEffect(() => {
        // Commented out API call
        const fetchResumes = async () => {
            try {
                const data = await ResumeManagementService.fetchAllResumeStats();
                setResumes(data);
                //  if (await !AuthService.updateReview()) {
                //      throw "Update Review failed"
                //  }
            } catch (error) {
                console.error("Error fetching resume stats:", error);
                setResumes([]);
            } finally {
                setLoading(false);
                if (accountType != "User") {
                    navigate('/'); // navigate to JudgeView
                }
            }
        };
        fetchResumes();

        // Use dummy data instead
        //setResumes(dummyResumes);
        setLoading(false);

        // reload resumes on auth change
        const handleAuthChanged = () => {
            fetchResumes();
        };
        window.addEventListener('auth-changed', handleAuthChanged);
        return () => {
            window.removeEventListener('auth-changed', handleAuthChanged);
        };

    }, []);


    const handleDeleteResume = (id: string) => {
        // Remove the deleted resume from the state
        setResumes((prevResumes) => prevResumes.filter((resume) => resume.id !== id));
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container-fluid flex-grow-1 p-3" style={{ minHeight: 0 }}>
            <div className="row g-2 row-cols-1 row-cols-md-2 row-cols-lg-3">
                {resumes.map((resume) => (
                    <div className="col" key={resume.id}>
                        <ResumeDetail {...resume} onDelete={handleDeleteResume} />
                    </div>
                ))}
            </div>

            <div className="row mt-2">
                <div className="col-12">
                    <FileManagement />
                </div>
            </div>
        </div>
    );
};

export default ResumeManagementPage;