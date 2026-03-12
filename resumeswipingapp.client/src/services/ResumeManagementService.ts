import type ResumeStats from "../types/resume-stats";
import type { ResumeSummaryDto } from "../types/resume-summary-dto";
import { authenticatedFetch } from "../utils/api";

// Specific error type for the "no resumes available" case.
export class NoResumeAvailableError extends Error {
    constructor(message = "No resumes available.") {
        super(message);
        this.name = "NoResumeAvailableError";
    }
}

class ResumeManagementService {
    static async fetchAllResumeStats(): Promise<ResumeStats[]> {
        const summaries = await authenticatedFetch<ResumeSummaryDto[]>(`/api/stats`);

        return summaries.map((s) => ({
            id: s.id,
            fileName: s.fileName,
            friendlyName: s.friendlyName,
            uploadedAt: s.uploadedAt,
            totalView: s.stats.viewTotal,
            totalLikes: s.stats.likeTotal,
            totalDislikes: s.stats.dislikeTotal,
            averageViewingSeconds: s.stats.timeAverage,
            averageViewingDistance: s.stats.distanceAverage,
        }));
    }

    static async updateResumeFriendlyName(resumeId: string, newName: string): Promise<void> {
        await fetch(`/api/resumes/${resumeId}/friendlyName`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ friendlyName: newName }),
        });
    }

    static async uploadResume(file: File): Promise<any> {
        const formData = new FormData();
        formData.append('file', file);
        const response = await fetch('/api/resumes/upload', {
            method: 'POST',
            body: formData
        });
        if (!response.ok) throw new Error('Upload failed');
        return response.json();
    }

    static async downloadResume(id: string): Promise<Blob> {
        const response = await fetch(`/api/resumes/download/${id}`);
        if (!response.ok) throw new Error('Download failed');
        const blob = await response.blob();
        return blob;
    }

    static async downloadRandomResume(): Promise<{ id: string; blob: Blob }> {
        // Get random resume ID from metadata endpoint.
        const metadataResponse = await fetch(`/api/resumes/random`);

        // 404 means there are currently no resumes to judge.
        if (metadataResponse.status === 404) {
            throw new NoResumeAvailableError("No resumes available.");
        }

        if (!metadataResponse.ok) throw new Error('Failed to get random resume');
        const { id } = await metadataResponse.json();

        // Download the blob using the existing method.
        const blob = await this.downloadResume(id);

        return { id, blob };
    }
}

export default ResumeManagementService;