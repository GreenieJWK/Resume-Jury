import {useCallback, useState, useEffect } from 'react'
import FeedbackService from '../services/FeedbackService'

export function useBanner() {
    const [newFeedbackCount, setNewFeedbackCount] = useState<number | null>(null)

    const getFeedbackCount = useCallback(async () => {
        try {
            const feedbackCount = await FeedbackService.NewFeedbackCount();
            setNewFeedbackCount(feedbackCount);
        }
        catch (error) {
            console.error("getFeedbackCount :" + error)
        }
    }, [])

    
    // Refresh when:
    // The component mounts
    // The window regains focus
    // The page becomes visible again (e.g. after switching tabs)
    // Every 30 seconds while the component is mounted
    useEffect(() => {
        const refreshOnVisibility = () => {
            if (document.visibilityState === 'visible') {
                void getFeedbackCount();
            }
        };

        const initialRefreshId = window.setTimeout(() => {
            void getFeedbackCount();
        }, 0);

        window.addEventListener('focus', getFeedbackCount);
        document.addEventListener('visibilitychange', refreshOnVisibility);

        const intervalId = window.setInterval(() => {
            void getFeedbackCount();
        }, 30000);

        return () => {
            window.clearTimeout(initialRefreshId);
            window.removeEventListener('focus', getFeedbackCount);
            document.removeEventListener('visibilitychange', refreshOnVisibility);
            window.clearInterval(intervalId);
        };
    }, [getFeedbackCount])

    return newFeedbackCount
}