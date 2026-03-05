// Takes the resume id.
// Uses the resume id to request the resume from api/resumes/download/{id}
// Display the PDF in browser's built in PDF viewer.
// Provides a button to display the PDF in a new tab.

import React, { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api';
import type ResumePDF from '../types/resume-pdf';

interface ResumeDisplayProps {
    resumeId: string;
}

async function downloadResume(resumeId: string): Promise<string | undefined> {
    try {
        const response = await apiFetch(`api/resumes/download/${resumeId}`);
        if (response.ok) {
            //const blob = await response.blob();
            const data: ResumePDF = await response.json();
            return URL.createObjectURL(blob);
        } else {
            console.error('Failed to download resume:', response.statusText);
            return undefined;
        }
    } catch (error) {
        console.error('Error downloading resume:', error);
        return undefined;
    }
}

const ResumeDisplay = () => {
    const [resumeURL, setResumeURL] = useState<string | undefined>(undefined);

    useEffect(() => {
        const getResume = async () => {
            const url = await downloadResume()
            if (url) setResumeURL(url)
        }
        getResume()
        return () => {
            if (resumeURL) URL.revokeObjectURL(resumeURL)
        }
    }, [])
    return (
        <div className="container">
            {resumeURL ? (<embed id="pdfView" className="pdfViewer" src={resumeURL} type="application/pdf" />) : (<p>Loading</p>)}
        </div >
    )
}

export default ResumeDisplay;