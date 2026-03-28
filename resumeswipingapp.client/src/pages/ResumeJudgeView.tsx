import { useEffect, useRef, useState } from 'react';
import { useResumeJudge } from '../hooks/useResumeJudge';
import { pdfjs, Document, Page } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { useSelectedNocCode } from '../contexts/SelectedNocCodeContext';
import NocClassificationPickerWithContext from '../components/NocClassificationPickerWithContext';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const ResumeJudgeView = () => {
    const {
        resumeId,
        resumeUrl,
        isBusy,
        lastError,
        isQueueEmpty,
        numPages,
        setNumPages,
        loadNextResume,
        submitFeedback,
    } = useResumeJudge();

    const { selectedNocCode, selectedNocTitle } = useSelectedNocCode();

    // Do not call Date.now() during render to satisfy the react-hooks/purity rule.
    // Initialize the value on mount and update when a new resume is loaded.
    const viewStartedAtRef = useRef<number>(0);

    useEffect(() => {
        // Initialize start time on mount
        viewStartedAtRef.current = Date.now();
    }, []);

    const scrollDistanceRef = useRef<number>(0);

    useEffect(() => {
        void loadNextResume(selectedNocCode);
    }, [selectedNocCode, loadNextResume]);

    useEffect(() => {
        if (resumeId) {
            viewStartedAtRef.current = Date.now();
            scrollDistanceRef.current = 0;
        }
    }, [resumeId]);

    const handleJudge = async (opinion: boolean) => {
        if (!resumeId) return;
        const pdfViewer = document.getElementById("pdfViewer");
        if (pdfViewer == null) return;
        const viewDurationSeconds = Math.max(1, Math.round((Date.now() - viewStartedAtRef.current) / 1000));
        const scrollPercent = (scrollDistanceRef.current / (pdfViewer.scrollHeight - pdfViewer.clientHeight)) * 100;

        await submitFeedback({
            resumeId,
            opinion,
            viewDuration: viewDurationSeconds,
            viewDistance: scrollPercent,
        });
        await loadNextResume(selectedNocCode);
    };

    const handleDownload = () => {
        if (!resumeUrl) return;
        const a = document.createElement('a');
        a.href = resumeUrl;
        a.download = `resume-${resumeId ?? 'unknown'}.pdf`;
        a.click();
    };

    function scrollUpdate() {
        const pdfViewer = document.getElementById("pdfViewer");
        if (pdfViewer == null) return;
        if (pdfViewer.scrollTop > scrollDistanceRef.current) {
            scrollDistanceRef.current = pdfViewer.scrollTop;
        }
    }

    return (
        <div className="container-fluid py-4">
            <div className="row g-3 align-items-start">
                <div className="col-12 col-lg-3">
                    <NocClassificationPickerWithContext />
                </div>
                <div className="col-12 col-lg-9">
                    <div className="col-12">
                        {resumeUrl ? (
                            <>
                            <div className="ratio ratio-4x3 border rounded shadow-sm">
                                <div id="pdfViewer" className="pdfViewer" style={{ overflowY: 'scroll' }} onScrollEnd={scrollUpdate}>
                                    <Document file={resumeUrl} onLoadSuccess={({ numPages }) => { setNumPages(numPages); }}>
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
                            </>
                        ) : isBusy ? (
                            <div className="text-center py-5">
                                <div className="spinner-border text-primary mb-3" role="status" />
                                <p>Loading resume...</p>
                            </div>
                        ) : isQueueEmpty ? (
                            <div className="alert alert-info text-center py-4 mb-0">
                                <h5 className="mb-2">No resumes to review</h5>
                                <p className="mb-3">Once someone uploads resumes, they will appear here automatically.</p>
                                <button className="btn btn-outline-primary" onClick={() => {
                                    loadNextResume(selectedNocCode);
                                    console.log('Selected NOC code: ' + selectedNocCode);
                                }}>
                                    Check again
                                </button>
                            </div>
                        ) : (
                            <div className="text-center py-5">
                                <p>No resume loaded.</p>
                            </div>
                        )}
                    </div>

                    {lastError && (
                        <div className="row justify-content-center mb-3">
                            <div className="col-12">
                                <div className="alert alert-warning mb-0">{lastError}</div>
                            </div>
                        </div>
                    )}

                    <div className="row justify-content-center">
                        <div className="col-auto">
                            <button id="toss" className="btn btn-danger mx-3" onClick={() => void handleJudge(false)} disabled={isBusy || !resumeId}>
                                Toss
                            </button>
                            <button className="btn btn-sm btn-outline-secondary mx-3" onClick={handleDownload}>
                                Download PDF
                            </button>
                            <button id="pass" className="btn btn-success mx-3" onClick={() => void handleJudge(true)} disabled={isBusy || !resumeId}>
                                Pass
                            </button>
                        </div>
                        {/*<p className="mt-2 mb-0">
                            <strong>Filtering NOC code:</strong>{" "}
                            {selectedNocCode
                                ? `${selectedNocCode}${selectedNocTitle ? ` - ${selectedNocTitle}` : ''}`
                                : 'None'}
                        </p>*/}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResumeJudgeView;
