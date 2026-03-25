import { useCallback, useEffect, useRef, useState } from 'react';
import ResumeManagementService, { NoResumeAvailableError } from '../services/ResumeManagementService';
import FeedbackService from '../services/FeedbackService';

// This type defines the structure of the input for submitting feedback on a resume,
// including the resume ID, the user's opinion (like/dislike), and metrics about how long and how far they viewed the resume.
type SubmitFeedbackInput = {
    resumeId: string;
    opinion: boolean;
    viewDuration: number;
    viewDistance: number;
};

// The useResumeJudge hook encapsulates state and functions related to loading resumes for judgment and submitting feedback.
export function useResumeJudge() {
    const [resumeId, setResumeId] = useState<string | null>(null);
    const [resumeUrl, setResumeUrl] = useState<string | null>(null);
    const [isBusy, setIsBusy] = useState(false);
    const [lastError, setLastError] = useState<string | null>(null);
    const [isQueueEmpty, setIsQueueEmpty] = useState(false);
    const [numPages, setNumPages] = useState<number>(0);

    // This ref holds the current object URL for the loaded resume PDF. It allows us to revoke the URL when it's no longer needed to free up memory.
    const currentObjectUrlRef = useRef<string | null>(null);

    const revokeCurrentObjectUrl = useCallback(() => {
        if (currentObjectUrlRef.current) {
            URL.revokeObjectURL(currentObjectUrlRef.current);
            currentObjectUrlRef.current = null;
        }
    }, []);

    // This function loads the next resume for judgment by fetching a random resume from the server,
    // creating an object URL for it, and updating the state accordingly.
    // It also handles errors and manages the busy state.
    const loadNextResume = useCallback(async (category: string|null) => {
        setIsBusy(true);
        setLastError(null);

        try {
            if (category == '')
                category = '0'
            const { id, blob } = await ResumeManagementService.downloadRandomResume(category);
            const objectUrl = URL.createObjectURL(blob);

            revokeCurrentObjectUrl();

            currentObjectUrlRef.current = objectUrl;
            setResumeId(id);
            setResumeUrl(objectUrl);
            setIsQueueEmpty(false);
        } catch (error) {
            revokeCurrentObjectUrl();
            setResumeId(null);
            setResumeUrl(null);

            if (error instanceof NoResumeAvailableError) {
                setIsQueueEmpty(true);
                return;
            }

            const message = error instanceof Error ? error.message : 'Failed to load resume.';
            setLastError(message);
        } finally {
            setIsBusy(false);
        }
    }, [revokeCurrentObjectUrl]);

    // This function submits feedback for a resume by sending a POST request to the server with the feedback data.
    const submitFeedback = useCallback(async (input: SubmitFeedbackInput) => {
        setIsBusy(true);
        setLastError(null);

        try {
            await FeedbackService.submit(input);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to submit feedback.';
            setLastError(message);
        } finally {
            setIsBusy(false);
        }
    }, []);

    useEffect(() => {
        return () => {
            revokeCurrentObjectUrl();
        };
    }, [revokeCurrentObjectUrl]);

    return {
        resumeId,
        resumeUrl,
        isBusy,
        lastError,
        isQueueEmpty,
        numPages,
        setNumPages,
        loadNextResume,
        submitFeedback,
    };
}