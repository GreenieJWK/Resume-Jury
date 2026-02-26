// Takes a PDF of a resume.
// Display the PDF in browser's built in PDF viewer.
import React, { useState, useEffect } from 'react';

interface ResumeDisplayProps {
    pdf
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