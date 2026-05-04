import '@angular/compiler';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { of } from 'rxjs';
import { ApiRequestService } from './api-request.service';
import { JobApplicationPayload, JobPosting, JobService } from './job.service';

describe('JobService', () => {
  let service: JobService;
  let httpTestingController: HttpTestingController;
  const apiRequestService = {
    postFormData: vi.fn()
  };

  beforeEach(() => {
    apiRequestService.postFormData.mockReset();

    TestBed.configureTestingModule({
      providers: [
        JobService,
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ApiRequestService,
          useValue: apiRequestService
        }
      ]
    });

    service = TestBed.inject(JobService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('normalizes wrapped jobs responses', () => {
    let jobs: JobPosting[] = [];

    service.getJobs({ keyword: 'ui' }).subscribe((result) => {
      jobs = result;
    });

    const request = httpTestingController.expectOne((req) => req.url.endsWith('/jobs'));
    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('keyword')).toBe('ui');

    request.flush({
      success: true,
      message: 'ok',
      data: {
        jobs: [
          {
            _id: 'job-1',
            title: 'UI/UX Designer',
            category: 'Design',
            location: 'Nagpur',
            shortDescription: 'Build product experiences.',
            experienceLevel: 'mid',
            jobType: 'Full Time',
            salary: { min: 40000, max: 50000 },
            responsibilities: ['Research'],
            skills: ['Figma'],
            benefits: ['Insurance'],
            degree: 'Bachelor'
          }
        ]
      }
    });

    expect(jobs).toHaveLength(1);
    expect(jobs[0]).toMatchObject({
      id: 'job-1',
      title: 'UI/UX Designer',
      experience: 'Mid',
      salaryRange: '₹40,000 - ₹50,000',
      degree: 'Bachelor'
    });
  });

  it('submits multipart form data for job applications', () => {
    apiRequestService.postFormData.mockReturnValue(
      of({
        success: true,
        message: 'Application submitted.',
        data: {
          _id: 'app-1',
          userId: 'user-1',
          jobId: 'job-1',
          resume: 'resume.pdf',
          status: 'applied',
          date: '2026-04-15T00:00:00.000Z'
        }
      })
    );

    const payload: JobApplicationPayload = {
      fullName: '  Jane Doe  ',
      email: '  Jane@Example.com ',
      resume: new File(['resume'], 'resume.pdf', { type: 'application/pdf' })
    };

    service.applyToJob('job-1', payload).subscribe();

    expect(apiRequestService.postFormData).toHaveBeenCalledTimes(1);
    const [formData, path] = apiRequestService.postFormData.mock.calls[0] as [FormData, string];

    expect(path).toBe('/jobs/job-1/apply');
    expect(formData.get('fullName')).toBe('Jane Doe');
    expect(formData.get('name')).toBe('Jane Doe');
    expect(formData.get('email')).toBe('jane@example.com');
    expect(formData.get('resume')).toBeInstanceOf(File);
  });
});