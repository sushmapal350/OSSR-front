export interface ApiResponse<TData> {
  success: boolean;
  message: string;
  data: TData;
  errors?: unknown;
}

export interface PaginatedJobs {
  jobs: Job[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  filters?: Record<string, unknown>;
}

export interface Job {
  _id: string;
  title: string;
  company: string;
  description: string;
  location: string;
  category: string;
  experienceLevel?: 'intern' | 'junior' | 'mid' | 'senior' | 'lead';
  salary: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Application {
  _id: string;
  userId: string;
  jobId: string;
  resume: string;
  status: 'applied' | 'reviewed' | 'shortlisted' | 'rejected';
  date: string;
  coverLetter?: string;
}
