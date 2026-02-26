import '../styles/ResumeJudgeView.css';
import React, { useState, useEffect } from 'react';


const ResumeJudgeView = () => {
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
    return(
      <div className="container">
            {resumeURL ? (<embed id="pdfView" className="pdfViewer" src={resumeURL} type="application/pdf" />) : (<p>Loading</p>)}
          
          <button id="toss" className="button" onClick={handleToss}>Toss</button>
          <button id="pass" className="button" onClick={handlePass}>Pass</button>
      </div >
  )
}

// downloadRandomResume
// for testing ONLY
// fetch api/resumes/random with GET
// then download it
async function downloadResume() {
    const response = await fetch(`api/resumes/random`);
    try {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        return url;
    }
    catch(err) {
        console.error(err)
    }
}
function handleToss() {
    console.log("Toss button clicked");
}
function handlePass() {
    console.log("Pass button clicked");
}

export default ResumeJudgeView;
