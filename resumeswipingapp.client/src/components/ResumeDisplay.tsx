// Takes the resume id.
// Uses the resume id to request the resume from api/resumes/download/{id}
// Display the PDF in browser's built in PDF viewer.
// Provides a button to display the PDF in a new tab.

import React, { useEffect, useState } from 'react';

interface ResumeDisplayProps {
    resumeId: string;
}

async function downloadResume(resumeId: string): Promise<string | undefined> {
    try {
        const response = await fetch(`/api/resumes/download/${resumeId}`);

        if (!response.ok) {
            console.error('Failed to download resume:', response.statusText);
            return undefined;
        }

        const blob = await response.blob();
        return URL.createObjectURL(blob);
    } catch (error) {
        console.error('Error downloading resume:', error);
        return undefined;
    }
}

const ResumeDisplay: React.FC<ResumeDisplayProps> = ({ resumeId }) => {
    const [resumeUrl, setResumeUrl] = useState<string | undefined>(undefined);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    useEffect(() => {
        let isMounted = true;
        let objectUrlToCleanup: string | undefined;

        const getResume = async () => {
            setIsLoading(true);

            const url = await downloadResume(resumeId);

            if (!isMounted) {
                if (url) URL.revokeObjectURL(url);
                return;
            }

            objectUrlToCleanup = url;
            setResumeUrl(url);
            setIsLoading(false);
        };

        void getResume();

        return () => {
            isMounted = false;
            if (objectUrlToCleanup) {
                URL.revokeObjectURL(objectUrlToCleanup);
            }
        };
    }, [resumeId]);

    return (
        <div className="container">
            {isLoading ? (
                <p>Loading...</p>
            ) : resumeUrl ? (
                <embed
                    id="pdfView"
                    className="pdfViewer"
                    src={resumeUrl}
                    type="application/pdf"
                    style={{ width: '100%', height: '100%' }}
                />
            ) : (
                <p>Unable to display resume.</p>
            )}
        </div>
    );
};

export default ResumeDisplay;