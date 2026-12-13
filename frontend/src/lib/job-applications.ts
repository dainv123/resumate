import api from "./api";

export type JobApplicationStage =
  | "applied"
  | "screening"
  | "interview"
  | "offer"
  | "closed";

export type JobApplication = {
  id: string;
  userId: string;
  jobDescriptionId?: string | null;
  cvId?: string | null;
  title: string;
  company?: string | null;
  stage: JobApplicationStage;
  appliedAt: string;
  firstResponseAt?: string | null;
  offerAt?: string | null;
  closedAt?: string | null;
  source?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateJobApplicationInput = {
  title: string;
  company?: string;
  jobDescriptionId?: string;
  cvId?: string;
  appliedAt?: string;
  stage?: JobApplicationStage;
  source?: string;
  notes?: string;
};

export type UpdateJobApplicationInput = Partial<{
  title: string;
  company: string | null;
  jobDescriptionId: string | null;
  cvId: string | null;
  appliedAt: string;
  stage: JobApplicationStage;
  firstResponseAt: string | null;
  source: string | null;
  notes: string | null;
}>;

export const jobApplicationsApi = {
  list: async (params?: {
    from?: string;
    to?: string;
    stage?: JobApplicationStage;
    limit?: number;
  }): Promise<JobApplication[]> => {
    const response = await api.get("/job-applications", { params });
    return response.data;
  },

  get: async (id: string): Promise<JobApplication> => {
    const response = await api.get(`/job-applications/${id}`);
    return response.data;
  },

  create: async (
    body: CreateJobApplicationInput
  ): Promise<JobApplication> => {
    const response = await api.post("/job-applications", body);
    return response.data;
  },

  update: async (
    id: string,
    body: UpdateJobApplicationInput
  ): Promise<JobApplication> => {
    const response = await api.patch(`/job-applications/${id}`, body);
    return response.data;
  },

  remove: async (id: string): Promise<{ id: string }> => {
    const response = await api.delete(`/job-applications/${id}`);
    return response.data;
  },
};
