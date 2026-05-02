export const REPORT_QUEUE = 'report-queue';

export const JOBS = {
  GENERATE_REPORT: 'generate_report',
} as const;

export interface GenerateReportPayload {
  userId: string;
}

export interface GenerateReportResult {
  reportId: string;
  userId: string;
  generatedAt: string;
  data: {
    summary: string;
    recordCount: number;
  };
}