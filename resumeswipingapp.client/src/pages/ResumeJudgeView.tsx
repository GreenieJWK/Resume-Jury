//import '../styles/ResumeJudgeView.css';
import React, { useState, useEffect } from 'react';


const ResumeJudgeView = () => {
    const [resumeURL, setResumeURL] = useState<string | undefined>(undefined);

    useEffect(() => {
        const getResume = async () => {
            const url = await downloadResume();
            if (url) setResumeURL(url);
        };
        getResume();
        return () => {
            if (resumeURL) URL.revokeObjectURL(resumeURL);
        };
    }, []);

    return (
        <div className="container py-4">
            <div className="row justify-content-center mb-4">
                <div className="col-12 col-md-10 col-lg-8">
                    {resumeURL ? (
                        <div className="ratio ratio-4x3 border rounded shadow-sm">
                            <embed
                                id="pdfView"
                                src={resumeURL}
                                type="application/pdf"
                                style={{ width: '100%', height: '100%' }}
                            />
                        </div>
                    ) : (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary mb-3" role="status" />
                            <p>Loading...</p>
                        </div>
                    )}
                </div>
            </div>
            <div className="row justify-content-center">
                <div className="col-auto">
                    <button
                        id="toss"
                        className="btn btn-danger me-3"
                        onClick={handleToss}
                    >
                        Toss
                    </button>
                    <button
                        id="pass"
                        className="btn btn-success"
                        onClick={handlePass}
                    >
                        Pass
                    </button>
                </div>
            </div>
        </div>
    );
};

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


async function handleToss() {

    const timeViewed = 90;
    const response = await fetch('api/feedback/submit', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            //ResumeID: "resID placeholder",
            Opinion: false,
            ViewDuration: timeViewed,
            ViewDistance: 2.5,
        }),
    })
        .then((res) => {
            if (res.status === 400) {
                console.log(res.text());
            }
        });
    console.log("Toss button clicked");
}
async function handlePass() {
    
    const timeViewed = 90;
    const response = await fetch('api/feedback/submit', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            //ResumeID: "resID placeholder",
            Opinion: true,
            ViewDuration: timeViewed,
            ViewDistance: 2.5,
        }),
    })
        .then((res) => {
            if (res.status === 400) {
                console.log(res.text());
            }
        });
    console.log("Pass button clicked");
}

export default ResumeJudgeView;
