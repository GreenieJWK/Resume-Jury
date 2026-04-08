import { useCallback, useState, useEffect } from 'react';
import FeedbackService from '../services/FeedbackService';
import { useLocation } from 'react-router-dom';

export function useBanner(accountType: string) {
    const [newFeedbackCount, setNewFeedbackCount] = useState<number>(0);

    // Reset when auth state changes (user signs out).
    // This keeps counts from leaking between sessions.
    useEffect(() => {
        const handleAuthChanged = () => {
            setNewFeedbackCount(0);
        };

        window.addEventListener('auth-changed', handleAuthChanged);
        return () => {
            window.removeEventListener('auth-changed', handleAuthChanged);
        };
    }, []);

    const getFeedbackCount = useCallback(async () => {
        if (accountType !== "User") {
            return;
        }

        try {
            const feedbackCount = await FeedbackService.NewFeedbackCount();
            setNewFeedbackCount(feedbackCount);
        }
        catch (error) {
            console.error("getFeedbackCount :" + error);
        }
    }, [accountType]);

    const location = useLocation();

    // With return, we will be checking if user is leaving the resumes page. If so, we can clear the badge.
    useEffect(() => {
        return () => {
            console.log('Location changed!', location.pathname);
            if (location.pathname === '/resumes') {
                setNewFeedbackCount(0);
            }
        };
    }, [location]);

    // Refresh when:
    // The component mounts
    // The window regains focus
    // The page becomes visible again (e.g. after switching tabs)
    // Every 30 seconds while the component is mounted
    useEffect(() => {
        if (accountType !== "User") {
            return;
        }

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
    }, [accountType, getFeedbackCount]);

    // Return 0 when not a User
    return accountType === 'User' ? newFeedbackCount : 0;
}