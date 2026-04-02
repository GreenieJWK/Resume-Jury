export default interface ResumeStats {
    id: string;
    fileName: string;
    friendlyName: string;
    uploadedAt: string;
    nocCode: string | null;
    nocTitle: string | null;
    totalView: number;
    totalLikes: number;
    totalDislikes: number;
    averageViewingSeconds: number;
    averageViewingDistance: number;
    hasNewFeedback: boolean;
}