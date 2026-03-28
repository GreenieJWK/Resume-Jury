export interface StatDto {
  resumeID: string;
  viewTotal: number;
  likeTotal: number;
  dislikeTotal: number;
  timeAverage: number;
  distanceAverage: number;
}

export interface ResumeSummaryDto {
  id: string;
  fileName: string;
  uploadedAt: string;
  friendlyName: string;
  nocCode: string | null;
  nocTitle: string | null;
  stats: StatDto;
}