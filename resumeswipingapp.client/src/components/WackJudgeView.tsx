import '../styles/ResumeJudgeView.css';
import React, { useState, useEffect, useRef } from 'react';
import { pdfjs, Document, Page } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const ResumeJudgeView = () => {
    const [resumeURL, setResumeURL] = useState<string | undefined>(undefined);
    const [numPages, setNumPages] = useState<number>();
    const [viewStart, setViewStart] = useState<Date | undefined>(undefined);
    const [furthestScroll, setFurthestScroll] = useState<number>(0);
    // this should never have a meaningful value, just changed to get a new resume to judge
    const [resumeFlag, setResumeFlag] = useState(true);


    useEffect(() => {
        const getResume = async () => {
            const url = await downloadResume()
            if (url) setResumeURL(url)
        }
        getResume()
        setViewStart(new Date())
        setFurthestScroll(0)
        return () => {
            if (resumeURL) URL.revokeObjectURL(resumeURL)
        }
    }, [resumeFlag])


    // this is attached to the pdfViewer's onScrollEnd event, it updates the furthestScroll value when
    // the pdf is scrolled further than the current value
    function scrollTrack() {
        const pdfViewer = document.getElementById("pdfViewer");
        if (pdfViewer.scrollTop > furthestScroll) {
            setFurthestScroll(pdfViewer.scrollTop);
            
        }
    }


    async function handleToss() {
        // get the current time as the end of the viewing
        const viewEnd = new Date();

        const timeViewed = Math.round((viewEnd.getTime() - viewStart.getTime()) / 1000);

        // getting scrolling data
        const pdfViewer = document.getElementById("pdfViewer");

        // scrollHeight - clientHeight = how far the pdf can scroll
        // divide furthestScroll by that value to get percentage scrolled
        const scrollPercent = (furthestScroll / (pdfViewer.scrollHeight - pdfViewer.clientHeight)) * 100
        
        const response = await fetch('api/feedback/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                //ResumeID: "resID placeholder",
                Opinion: false,
                ViewDuration: timeViewed,
                ViewDistance: scrollPercent,
            }),
        })
            .then((res) => {
                if (res.status === 400) {
                    console.log(res.text());
                }
            });
        console.log("Toss button clicked");
        setResumeFlag(!resumeFlag);
    }


    async function handlePass() {
        // get the current time as the end of the viewing
        const viewEnd = new Date();

        const timeViewed = Math.round((viewEnd.getTime() - viewStart.getTime()) / 1000);

        // getting scrolling data
        const pdfViewer = document.getElementById("pdfViewer");

        // scrollHeight - clientHeight = how far the pdf can scroll
        // divide furthestScroll by that value to get percentage scrolled
        const scrollPercent = (furthestScroll / (pdfViewer.scrollHeight - pdfViewer.clientHeight)) * 100

        const response = await fetch('api/feedback/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                //ResumeID: "resID placeholder",
                Opinion: true,
                ViewDuration: timeViewed,
                ViewDistance: scrollPercent,
            }),
        })
            .then((res) => {
                if (res.status === 400) {
                    console.log(res.text());
                }
            });
        console.log("Pass button clicked");
        setResumeFlag(!resumeFlag);
    }


    return (
        <div className="container">
            {/* old  resume display */}
            {/*{resumeURL ? (<embed id="pdfView" className="pdfViewer" src={resumeURL} type="application/pdf" />) : (<p>Loading</p>)}*/}
            <div id="pdfViewer" className="pdfViewer" style={{ overflowY: 'scroll' }} onScrollEnd={scrollTrack}>
                <div className="resumeDisplay">
                    <Document file={resumeURL} onLoadSuccess={({ numPages }) => { setNumPages(numPages); }}>
                        {/* this loads all the pages of the pdf */}
                        {Array.from(new Array(numPages), (_el, index) => (
                            <Page
                                key={`page_${index + 1}`}
                                pageNumber={index + 1}
                            />
                        ))}
                    </Document>
                </div>
            </div>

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


export default ResumeJudgeView;
