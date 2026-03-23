import { authenticatedFetch } from '../utils/api';

export type SubmitFeedbackRequest = {
    resumeId: string;
    opinion: boolean;
    viewDuration: number;
    viewDistance: number;
};

class FeedbackService {
    static async submit(input: SubmitFeedbackRequest): Promise<void> {
        await authenticatedFetch('/api/feedback/submit', {
            method: 'POST',
            body: JSON.stringify({
                ResumeId: input.resumeId,
                Opinion: input.opinion,
                ViewDuration: input.viewDuration,
                ViewDistance: input.viewDistance,
            }),
        });
    }
}

export default FeedbackService;