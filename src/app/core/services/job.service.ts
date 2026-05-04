import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { map } from 'rxjs';
import { ApiResponse, Application } from '../models/api-response.model';
import { ApiRequestService } from './api-request.service';

interface JobApiRecord {
  _id?: string;
  id?: string;
  title?: string;
  company?: string;
  category?: string;
  location?: string;
  shortDescription?: string;
  description?: string;
  experience?: string;
  experienceLevel?: string;
  jobType?: string;
  employmentType?: string;
  salaryRange?: string;
  salary?: number | string | { min?: number; max?: number; currency?: string };
  degree?: string;
  responsibilities?: string[];
  skills?: string[];
  benefits?: string[];
}

interface JobsCollection {
  jobs?: JobApiRecord[];
  items?: JobApiRecord[];
  results?: JobApiRecord[];
  data?: JobApiRecord[];
}

type JobsApiResponse = ApiResponse<JobApiRecord[] | JobsCollection> | JobApiRecord[] | JobsCollection;
type JobApiResponse = ApiResponse<JobApiRecord | { job?: JobApiRecord; data?: JobApiRecord }> | JobApiRecord | { job?: JobApiRecord; data?: JobApiRecord };

export interface JobPosting {
  id: string;
  title: string;
  company: string;
  category: string;
  experience: string;
  jobType: string;
  salaryRange: string;
  location: string;
  shortDescription: string;
  description: string;
  responsibilities: string[];
  skills: string[];
  benefits: string[];
  degree: string;
}

export interface JobFilters {
  location?: string;
  company?: string;
  category?: string;
  minSalary?: number;
  maxSalary?: number;
  experienceLevel?: 'intern' | 'junior' | 'mid' | 'senior' | 'lead';
  keyword?: string;
  sortBy?: 'createdAt' | 'salary' | 'title' | 'company';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface JobApplicationPayload {
  fullName: string;
  email: string;
  resume: File;
  coverLetter?: string;
}

@Injectable({
  providedIn: 'root'
})
export class JobService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiRequestService);
  private readonly paths = environment.apiPaths;
  private readonly baseUrl = environment.apiBaseUrl;

  getJobs(filters: JobFilters = {}) {
    return this.http
      .get<JobsApiResponse>(`${this.baseUrl}${this.paths.jobs.base}`, {
        params: filters as Record<string, string | number | boolean>
      })
      .pipe(map((response) => this.normalizeJobsResponse(response)));
  }

  getJobById(jobId: string) {
    return this.http
      .get<JobApiResponse>(`${this.baseUrl}${this.paths.jobs.byId(jobId)}`)
      .pipe(map((response) => this.normalizeJobResponse(response)));
  }

  applyToJob(jobId: string, payload: JobApplicationPayload) {
    const formData = new FormData();

    formData.append('fullName', payload.fullName.trim());
    formData.append('name', payload.fullName.trim());
    formData.append('email', payload.email.trim().toLowerCase());
    formData.append('resume', payload.resume, payload.resume.name);

    if (payload.coverLetter?.trim()) {
      formData.append('coverLetter', payload.coverLetter.trim());
    }

    return this.api.postFormData<ApiResponse<Application>>(formData, this.paths.jobs.apply(jobId));
  }

  getMyApplications() {
    return this.http.get<ApiResponse<Application[]>>(`${this.baseUrl}${this.paths.applications.my}`);
  }

  private normalizeJobsResponse(response: JobsApiResponse): JobPosting[] {
    const payload = this.unwrapResponse(response);

    if (Array.isArray(payload)) {
      return payload.map((job) => this.toJobPosting(job));
    }

    const collection = payload.jobs ?? payload.items ?? payload.results ?? payload.data ?? [];
    return collection.map((job) => this.toJobPosting(job));
  }

  private normalizeJobResponse(response: JobApiResponse): JobPosting {
    const payload = this.unwrapResponse(response);
    const job = this.extractJobRecord(payload);
    return this.toJobPosting(job);
  }

  private unwrapResponse<TPayload>(response: ApiResponse<TPayload> | TPayload): TPayload {
    if (this.isApiResponse(response)) {
      return response.data;
    }

    return response;
  }

  private extractJobRecord(payload: JobApiRecord | { job?: JobApiRecord; data?: JobApiRecord }): JobApiRecord {
    if (this.isWrappedJobPayload(payload)) {
      if (payload.job) {
        return payload.job;
      }

      if (payload.data) {
        return payload.data;
      }

      return {};
    }

    return payload;
  }

  private toJobPosting(job: JobApiRecord): JobPosting {
    const description = this.pickString(job.shortDescription, job.description) ?? 'No description available.';

    return {
      id: this.pickString(job._id, job.id) ?? '',
      title: this.pickString(job.title) ?? 'Untitled role',
      company: this.pickString(job.company) ?? 'OSSR Tech',
      category: this.pickString(job.category) ?? 'General',
      experience: this.pickString(job.experience) ?? this.humanizeExperience(job.experienceLevel),
      jobType: this.pickString(job.jobType, job.employmentType) ?? 'Not specified',
      salaryRange: this.formatSalary(job.salaryRange, job.salary),
      location: this.pickString(job.location) ?? 'Location to be announced',
      shortDescription: description,
      description: this.pickString(job.description) ?? description,
      responsibilities: this.normalizeList(job.responsibilities),
      skills: this.normalizeList(job.skills),
      benefits: this.normalizeList(job.benefits),
      degree: this.pickString(job.degree) ?? 'Not specified'
    };
  }

  private humanizeExperience(experienceLevel?: string): string {
    if (!experienceLevel) {
      return 'Not specified';
    }

    return experienceLevel
      .split(/[-_\s]+/)
      .filter(Boolean)
      .map((segment) => segment[0].toUpperCase() + segment.slice(1))
      .join(' ');
  }

  private formatSalary(
    salaryRange?: string,
    salary?: number | string | { min?: number; max?: number; currency?: string }
  ): string {
    if (salaryRange) {
      return salaryRange;
    }

    if (typeof salary === 'number') {
      return this.formatCurrencyValue(salary);
    }

    if (typeof salary === 'string' && salary.trim().length > 0) {
      return salary;
    }

    if (salary && typeof salary === 'object') {
      const currency = salary.currency ?? 'INR';
      const min = typeof salary.min === 'number' ? this.formatCurrencyValue(salary.min, currency) : '';
      const max = typeof salary.max === 'number' ? this.formatCurrencyValue(salary.max, currency) : '';

      if (min && max) {
        return `${min} - ${max}`;
      }

      return min || max || 'Not specified';
    }

    return 'Not specified';
  }

  private formatCurrencyValue(value: number, currency = 'INR'): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0
    }).format(value);
  }

  private normalizeList(values?: string[]): string[] {
    return Array.isArray(values) ? values.filter((value) => typeof value === 'string' && value.trim().length > 0) : [];
  }

  private pickString(...values: Array<string | undefined>): string | undefined {
    return values.find((value) => typeof value === 'string' && value.trim().length > 0)?.trim();
  }

  private isApiResponse<TPayload>(value: ApiResponse<TPayload> | TPayload): value is ApiResponse<TPayload> {
    return typeof value === 'object' && value !== null && 'data' in value;
  }

  private isWrappedJobPayload(
    value: JobApiRecord | { job?: JobApiRecord; data?: JobApiRecord }
  ): value is { job?: JobApiRecord; data?: JobApiRecord } {
    return typeof value === 'object' && value !== null && ('job' in value || 'data' in value);
  }
}
