import type ResumeStats from "../types/resume-stats";
import type { ResumeSummaryDto } from "../types/resume-summary-dto";
import { authenticatedFetch } from "../utils/api";

class ResumeManagementService {
  static async fetchAllResumeStats(): Promise<ResumeStats[]> {
    const summaries = await authenticatedFetch<ResumeSummaryDto[]>(`api/resumes/all-stats`);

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
    const response = await fetch('api/resumes/upload', {
      method: 'POST',
      body: formData
    });
    if (!response.ok) throw new Error('Upload failed');
    return response.json();
  }

  static async downloadResume(id: string): Promise<Blob> {
    const response = await fetch(`api/resumes/download/${id}`);
    if (!response.ok) throw new Error('Download failed');
    return response.blob();
  }

  static async downloadRandomResume(): Promise<Blob> {
    const response = await fetch(`api/resumes/random`);
    if (!response.ok) throw new Error('Download failed');
    return response.blob();
  }
}

export default ResumeManagementService;