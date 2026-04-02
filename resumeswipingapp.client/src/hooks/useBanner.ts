import {useCallback, useState, useEffect } from 'react'
import FeedbackService from '../services/FeedbackService'

export function useBanner() {
    const [newFeedbackCount, setNewFeedbackCount] = useState<number | null>(null)
    const [isBusy, setIsBusy] = useState(false)
    const [lastError, setLastError] = useState<string | null>(null)

    const getFeedbackCount = useCallback(async () => {
        setIsBusy(true)
        setLastError(null)
        try {
            const feedbackCount = await FeedbackService.NewFeedbackCount();
            setNewFeedbackCount(feedbackCount);
        }
        catch (error) {
            console.error("getFeedbackCount :" + error)
        }
        finally {
            setIsBusy(false)
        }
    }, [])

    useEffect(() => {
        getFeedbackCount();
    },[])

    return newFeedbackCount
}