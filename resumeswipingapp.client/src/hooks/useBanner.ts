import {useCallback, useState, useEffect } from 'react'
import FeedbackService from '../services/FeedbackService'
import { useLocation } from 'react-router-dom';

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

    const location = useLocation();

    // With return, we will be checking if user is leaving the resumes page. If so, we can clear the badge.
    useEffect(() => {
        return () => {
            console.log('Location changed!', location.pathname);
            if (location.pathname === '/resumes') {
                setNewFeedbackCount(0);
            }
        }
    }, [location, getFeedbackCount]);

    
    // Refresh when:
    // The component mounts
    // The window regains focus
    // The page becomes visible again (e.g. after switching tabs)
    // The user's auth changes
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

        const handleAuthChanged = () => {
            void getFeedbackCount();
        };

        window.addEventListener('auth-changed', handleAuthChanged);
        
        return () => {
            window.clearTimeout(initialRefreshId);
            window.removeEventListener('focus', getFeedbackCount);
            document.removeEventListener('visibilitychange', refreshOnVisibility);
            window.clearInterval(intervalId);
            window.removeEventListener('auth-changed', handleAuthChanged);
        };
    }, [getFeedbackCount])

    return newFeedbackCount
}