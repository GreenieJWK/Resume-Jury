import { useEffect, useRef, useState } from 'react';
import { useResumeJudge } from '../hooks/useResumeJudge';
import { pdfjs, Document, Page } from 'react-pdf';
// import 'react-pdf/dist/Page/AnnotationLayer.css';
// import 'react-pdf/dist/Page/TextLayer.css';
import NocClassificationPicker from '../components/NocClassificationPicker';
import type { NocClassificationSearchResultDto } from '../types/noc-classification-search-result-dto';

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

    const [selectedNoc, setSelectedNoc] = useState<NocClassificationSearchResultDto | null>(null);
    const [pendingSelectedNoc, setPendingSelectedNoc] = useState<NocClassificationSearchResultDto | null>(null);
    const [zoom, setZoom] = useState<number>(1);

    const selectedNocCode = selectedNoc?.code ?? null;
    const selectedNocTitle = selectedNoc?.title ?? null;

    const openFilterPanel = () => {
        setPendingSelectedNoc(selectedNoc);
    };

    const confirmFilterSelection = () => {
        setSelectedNoc(pendingSelectedNoc);
    };

    const clearFilterSelection = () => {
        setSelectedNoc(null);
        setPendingSelectedNoc(null);
    };

    // Do not call Date.now() during render to satisfy the react-hooks/purity rule.
    // Initialize the value on mount and update when a new resume is loaded.
    const viewStartedAtRef = useRef<number>(0);
    const scrollDistanceRef = useRef<number>(0);

    useEffect(() => {
        // Initialize start time on mount
        viewStartedAtRef.current = Date.now();
        // reload resume on auth change
        const handleAuthChanged = () => {
            void loadNextResume(selectedNocCode);
        };
        window.addEventListener('auth-changed', handleAuthChanged);
        return () => {
            window.removeEventListener('auth-changed', handleAuthChanged);
        };
        // only want event listener to fire once on mount, disable eslint warning if it stops deployment
    }, []);

    useEffect(() => {
        void loadNextResume(selectedNocCode);
    }, [selectedNocCode, loadNextResume]);

    useEffect(() => {
        if (resumeId) {
            viewStartedAtRef.current = Date.now();
            scrollDistanceRef.current = 0;
        }
    }, [resumeId]);

    // Keep content centered initially while still allowing full left/right scroll on narrow screens.
    useEffect(() => {
        const pdfViewer = document.getElementById('pdfViewer');
        if (!pdfViewer || !resumeUrl) return;

        requestAnimationFrame(() => {
            const maxHorizontalScroll = pdfViewer.scrollWidth - pdfViewer.clientWidth;
            pdfViewer.scrollLeft = maxHorizontalScroll > 0 ? maxHorizontalScroll / 2 : 0;
        });
    }, [resumeUrl, zoom, numPages]);

    const handleJudge = async (opinion: boolean) => {
        if (!resumeId) return;
        const pdfViewer = document.getElementById('pdfViewer');
        if (pdfViewer == null) return;

        const viewDurationSeconds = Math.max(1, Math.round((Date.now() - viewStartedAtRef.current) / 1000));
        const maxScroll = pdfViewer.scrollHeight - pdfViewer.clientHeight;
        const scrollPercent = maxScroll > 0 ? (scrollDistanceRef.current / maxScroll) * 100 : 0;

        await submitFeedback({
            resumeId,
            opinion,
            viewDuration: viewDurationSeconds,
            viewDistance: scrollPercent,
        });

        await loadNextResume(selectedNocCode);
    };

    function scrollUpdate() {
        const pdfViewer = document.getElementById('pdfViewer');
        if (pdfViewer == null) return;
        if (pdfViewer.scrollTop > scrollDistanceRef.current) {
            scrollDistanceRef.current = pdfViewer.scrollTop;
        }
    }

    // zoom in and out with buttons, in 10% increments, between 50% and 250%
    const zoomOut = () => setZoom((z) => Math.max(0.5, Math.round((z - 0.1) * 10) / 10));
    const zoomIn = () => setZoom((z) => Math.min(2.5, Math.round((z + 0.1) * 10) / 10));
    const zoomReset = () => setZoom(1);

    const selectedNocDisplay = selectedNocTitle ?? null;

    return (
        <div className="d-flex flex-column flex-grow-1 m-3" style={{ minHeight: 0 }}>
            <div className="position-relative border rounded shadow-sm overflow-hidden d-flex flex-column flex-grow-1" style={{ minHeight: 0 }}>
                <div className="position-absolute top-0 start-0 end-0 z-3 d-flex justify-content-between align-items-start gap-2 p-2 m-2 pe-none">
                    <div className="d-flex align-items-center flex-wrap gap-2 pe-auto bg-body-tertiary border border-primary-subtle rounded shadow-sm p-2">
                        <button
                            type="button"
                            className="btn btn-sm btn-light border"
                            data-bs-toggle="offcanvas"
                            data-bs-target="#judgeNocFilterPanel"
                            aria-controls="judgeNocFilterPanel"
                            onClick={openFilterPanel}
                        >
                            <i className="bi bi-funnel me-1" aria-hidden="true"></i>
                            Filters
                        </button>

                        {selectedNocDisplay ? (
                            <span className="badge bg-light text-body-secondary border fw-normal">
                                {selectedNocDisplay}
                            </span>
                        ) : (
                            <span className="badge text-bg-light">No Occupation filter</span>
                        )}
                    </div>

                    {resumeUrl && (
                        <div className="d-flex justify-content-end align-items-center gap-2 pe-auto bg-body-tertiary border border-primary-subtle rounded shadow-sm p-2">
                            <button className="btn btn-sm btn-light border" onClick={zoomOut}>-</button>
                            <span className="small">{Math.round(zoom * 100)}%</span>
                            <button className="btn btn-sm btn-light border" onClick={zoomIn}>+</button>
                            <button className="btn btn-sm btn-light border" onClick={zoomReset}>Reset</button>
                        </div>
                    )}
                </div>

                {resumeUrl ? (
                    <div className="d-flex flex-column flex-grow-1" style={{ minHeight: 0 }}>
                        <div
                            id="pdfViewer"
                            className="overflow-auto w-100 flex-grow-1 bg-warning-subtle p-3 bg-gradient"
                            onScroll={scrollUpdate}
                            style={{ minHeight: 0 }}
                        >
                            <div
                                className="d-flex flex-column align-items-start"
                                style={{ width: 'max-content', marginInline: 'auto' }}
                            >
                                <Document file={resumeUrl} onLoadSuccess={({ numPages }) => { setNumPages(numPages); }}>
                                    {/* this loads all the pages of the pdf
                                    not good for performance but necessary for accurate viewing distance*/}
                                    {Array.from(new Array(numPages), (_el, index) => (
                                        <div key={`page_wrap_${index + 1}`} className="mb-3">
                                            <div className="bg-white border shadow-sm p-2">
                                                <Page
                                                    pageNumber={index + 1}
                                                    scale={zoom}
                                                    renderTextLayer={false}
                                                    renderAnnotationLayer={false}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </Document>
                            </div>
                        </div>

                        {resumeId && (
                            <div className="position-absolute bottom-0 start-0 end-0 z-3 d-flex justify-content-center align-items-end gap-3 pb-3 pe-none">
                                <button
                                    id="pass"
                                    className="btn btn-lg btn-success d-inline-flex align-items-center pe-auto"
                                    onClick={() => void handleJudge(true)}
                                    disabled={isBusy}
                                >
                                    <i className="bi bi-hand-thumbs-up me-2" aria-hidden="true"></i>
                                    <span>Nice</span>
                                </button>
                                <button
                                    id="toss"
                                    className="btn btn-lg btn-danger d-inline-flex align-items-center pe-auto"
                                    onClick={() => void handleJudge(false)}
                                    disabled={isBusy}
                                >
                                    <i className="bi bi-hand-thumbs-down me-2" aria-hidden="true"></i>
                                    <span>Poor</span>
                                </button>
                            </div>
                        )}
                    </div>
                ) : isBusy ? (
                    <div className="text-center py-5 bg-body d-flex flex-column justify-content-center align-items-center flex-grow-1" style={{ minHeight: 0 }}>
                        <div className="spinner-border text-primary mb-3" role="status" />
                        <p>Loading resume...</p>
                    </div>
                ) : isQueueEmpty ? (
                    <div className="text-center py-5 bg-warning-subtle d-flex flex-column justify-content-center align-items-center flex-grow-1" style={{ minHeight: 0 }}>
                        <h5 className="mb-2">No resumes to review</h5>
                        <p className="mb-3">Once someone uploads resumes, they will appear here automatically.</p>
                        <button
                            className="btn btn-outline-primary"
                            onClick={() => {
                                void loadNextResume(selectedNocCode);
                                console.log('Selected NOC code: ' + selectedNocCode);
                            }}
                        >
                            Check again
                        </button>
                    </div>
                ) : (
                    <div className="text-center py-5 bg-warning-subtle d-flex flex-column justify-content-center align-items-center flex-grow-1" style={{ minHeight: 0 }}>
                        <p className="mb-0">Please sign in or continue as Guest to review resumes.</p>
                    </div>
                )}
            </div>

            {lastError && (
                <div className="mt-2">
                    <div className="alert alert-warning mb-0">{lastError}</div>
                </div>
            )}

            <div
                id="judgeNocFilterPanel"
                className="offcanvas offcanvas-start"
                tabIndex={-1}
                aria-labelledby="judgeNocFilterPanelLabel"
                data-bs-scroll="false"
                data-bs-backdrop="true"
                data-bs-keyboard="true"
            >
                <div className="offcanvas-header">
                    <h5 className="offcanvas-title" id="judgeNocFilterPanelLabel">Occupation Filter</h5>
                    <button
                        type="button"
                        className="btn-close"
                        aria-label="Close"
                        data-bs-dismiss="offcanvas"
                    />
                </div>
                <div className="offcanvas-body d-flex flex-column">
                    <NocClassificationPicker
                        onSelectedNocChange={setPendingSelectedNoc}
                        initialSelectedNoc={pendingSelectedNoc}
                    />

                    <div className="mt-3 pt-2 border-top d-grid gap-2">
                        <button
                            type="button"
                            className="btn btn-primary w-100"
                            onClick={confirmFilterSelection}
                            data-bs-dismiss="offcanvas"
                        >
                            Select
                        </button>

                        <button
                            type="button"
                            className="btn btn-outline-secondary w-100"
                            onClick={clearFilterSelection}
                            data-bs-dismiss="offcanvas"
                        >
                            Clear filter
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResumeJudgeView;
