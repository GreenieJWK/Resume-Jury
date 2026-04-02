import type ResumeStats from "../types/resume-stats";
import type { ResumeSummaryDto } from "../types/resume-summary-dto";
import { ApiError, apiFetch } from "../utils/api";

// Specific error type for the "no resumes available" case.
export class NoResumeAvailableError extends Error {
    constructor(message = "No resumes available.") {
        super(message);
        this.name = "NoResumeAvailableError";
    }
}

export interface UpdateResumeNocResponse {
    nocCode: string | null;
    nocTitle: string | null;
}

class ResumeManagementService {
    static async fetchAllResumeStats(): Promise<ResumeStats[]> {
        const summaries = await apiFetch<ResumeSummaryDto[]>(`/api/stats/getAllResumeStats`);
        console.log(summaries);
        return summaries.map((s) => ({
            id: s.id,
            fileName: s.fileName,
            friendlyName: s.friendlyName,
            uploadedAt: s.uploadedAt,
            nocCode: s.nocCode,
            nocTitle: s.nocTitle,
            totalView: s.stats.viewTotal,
            totalLikes: s.stats.likeTotal,
            totalDislikes: s.stats.dislikeTotal,
            averageViewingSeconds: s.stats.timeAverage,
            averageViewingDistance: s.stats.distanceAverage,
            hasNewFeedback: s.stats.isUpdated,
        }));
    }

    static async updateResumeFriendlyName(resumeId: string, newName: string): Promise<void> {
        await apiFetch<void>(`/api/resumes/${resumeId}/friendly-name`, {
            method: 'PATCH',
            body: JSON.stringify({ friendlyName: newName }),
            responseType: 'void',
        });
    }

    static async updateResumeNoc(resumeId: string, nocCode: string | null): Promise<UpdateResumeNocResponse> {
        return await apiFetch<UpdateResumeNocResponse>(`/api/resumes/${resumeId}/noc`, {
            method: 'PATCH',
            body: JSON.stringify({ nocCode }),
        });
    }

    static async deleteResume(resumeId: string): Promise<void> {
        await apiFetch<void>(`/api/resumes/${resumeId}`, {
            method: 'DELETE',
            responseType: 'void',
        });
    }

    static async uploadResume(file: File): Promise<{ id: string }> {
        const formData = new FormData();
        formData.append('file', file);

        return await apiFetch<{ id: string }>('/api/resumes/upload', {
            method: 'POST',
            body: formData
        });
    }

    static async downloadResume(id: string): Promise<Blob> {
        return await apiFetch<Blob>(`/api/resumes/download/${id}`, {
            responseType: 'blob'
        });
    }

    static async downloadRandomResume(noc: string | null): Promise<{ id: string; blob: Blob }> {
        try {
            const { id } = await apiFetch<{ id: string }>(`/api/resumes/randomNew/${noc}`);

            const blob = await this.downloadResume(id);
            return { id, blob };
        } catch (error) {
            if (error instanceof ApiError && error.status === 404) {
                throw new NoResumeAvailableError("No resumes available.");
            }

            throw error;
        }
    }
}

export default ResumeManagementService;