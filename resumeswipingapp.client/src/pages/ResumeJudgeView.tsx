import { useEffect, useRef } from 'react';
import { useResumeJudge } from '../hooks/useResumeJudge';

const ResumeJudgeView = () => {
    const {
        resumeId,
        resumeUrl,
        isBusy,
        lastError,
        isQueueEmpty,
        loadNextResume,
        submitFeedback,
    } = useResumeJudge();

    // Do not call Date.now() during render to satisfy the react-hooks/purity rule.
    // Initialize the value on mount and update when a new resume is loaded.
    const viewStartedAtRef = useRef<number>(0);

    useEffect(() => {
        // Initialize start time on mount
        viewStartedAtRef.current = Date.now();
    }, []);

    useEffect(() => {
        void loadNextResume();
    }, [loadNextResume]);

    useEffect(() => {
        if (resumeId) {
            viewStartedAtRef.current = Date.now();
        }
    }, [resumeId]);

    const handleJudge = async (opinion: boolean) => {
        if (!resumeId) return;

        const viewDurationSeconds = Math.max(1, Math.round((Date.now() - viewStartedAtRef.current) / 1000));

        await submitFeedback({
            resumeId,
            opinion,
            viewDuration: viewDurationSeconds,
            viewDistance: 2.5,
        });

        await loadNextResume();
    };

    const handleDownload = () => {
        if (!resumeUrl) return;
        const a = document.createElement('a');
        a.href = resumeUrl;
        a.download = `resume-${resumeId ?? 'unknown'}.pdf`;
        a.click();
    };

    return (
        <div className="container py-4">
                <div className="col-12 col-md-10 col-lg-8">
                    {resumeUrl ? (
                        <>
                            <div className="ratio ratio-4x3 border rounded shadow-sm">
                                <iframe
                                    id="pdfView"
                                    src={resumeUrl}
                                    title="Resume PDF"
                                    style={{ width: '100%', height: '100%', border: 'none' }}
                                />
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
                            <button className="btn btn-outline-primary" onClick={() => void loadNextResume()}>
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
                    <div className="col-12 col-md-10 col-lg-8">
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
            </div>
        </div>
    );
};

export default ResumeJudgeView;
