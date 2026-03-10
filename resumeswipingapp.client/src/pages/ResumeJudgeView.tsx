import '../styles/ResumeJudgeView.css';
import React, { useState, useEffect, useRef } from 'react';
import { pdfjs, Document, Page } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const ResumeJudgeView = () => {
    const [resumeURL, setResumeURL] = useState<string | undefined>(undefined);
    const [numPages, setNumPages] = useState<number>();
    const [pageNumber, setPageNumber] = useState(1);
    const [viewStart, setViewStart] = useState<Date | undefined>(undefined);

    useEffect(() => {
        const getResume = async () => {
            const url = await downloadResume()
            if (url) setResumeURL(url)
        }
        getResume()
        setViewStart(new Date())
        return () => {
            if (resumeURL) URL.revokeObjectURL(resumeURL)
        }
    }, [])


    async function handleToss() {
        // get the current time as the end of the viewing
        const viewEnd = new Date();

        const timeViewed = Math.round((viewEnd.getTime() - viewStart.getTime()) / 1000);
        console.log("timeViewed is " + timeViewed);

        // still need to set up getting scrolling data
        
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


    return (
        <div className="container">
            {/* old  resume display */}
            {/*{resumeURL ? (<embed id="pdfView" className="pdfViewer" src={resumeURL} type="application/pdf" />) : (<p>Loading</p>)}*/}

            <Document file={resumeURL} onLoadSuccess={({ numPages }) => { setNumPages(numPages); } }>
                {Array.from(new Array(numPages), (_el, index) => (
                    <Page
                        key={`page_${index + 1}`}
                        pageNumber={index + 1}
                        // still need to figure out how this part works
                        //width={containerWidth ? Math.min(containerWidth, maxWidth) : maxWidth} 
                    />
                ))}
            </Document>

            <button id="toss" className="button" onClick={handleToss}>Toss</button>
            <button id="pass" className="button" onClick={handlePass}>Pass</button>
        </div >
    );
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


//async function handleToss() {
//    // get the current time as the end of the viewing
//    const viewEnd = new Date();
    
//    const timeViewed = viewEnd.getTime() - viewStart.getTime
//    const response = await fetch('api/feedback/submit', {
//        method: 'POST',
//        headers: {
//            'Content-Type': 'application/json',
//        },
//        body: JSON.stringify({
//            //ResumeID: "resID placeholder",
//            Opinion: false,
//            ViewDuration: timeViewed,
//            ViewDistance: 2.5,
//        }),
//    })
//        .then((res) => {
//            if (res.status === 400) {
//                console.log(res.text());
//            }
//        });
//    console.log("Toss button clicked");
//}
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
