import { apiFetch } from '../utils/api';

export type SubmitFeedbackRequest = {
    resumeId: string;
    opinion: boolean;
    viewDuration: number;
    viewDistance: number;
};

class FeedbackService {
    static async submit(input: SubmitFeedbackRequest): Promise<void> {
        await apiFetch('/api/feedback/submit', {
            method: 'POST',
            body: JSON.stringify({
                ResumeId: input.resumeId,
                Opinion: input.opinion,
                ViewDuration: input.viewDuration,
                ViewDistance: input.viewDistance,
            }),
        });
    }

    static async resetFeedbackHistory(): Promise<{ feedbacksCleared: number }> {
        return await apiFetch('/api/feedback/reset', {
            method: 'POST',
        });
    }
}

export default FeedbackService;