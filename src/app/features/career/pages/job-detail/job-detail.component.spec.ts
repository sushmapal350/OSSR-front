import '@angular/compiler';
import { convertToParamMap } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiResponse, Application } from '../../../../core/models/api-response.model';
import { JobPosting, JobService } from '../../../../core/services/job.service';
import { JobDetailComponent } from './job-detail.component';

describe('JobDetailComponent', () => {
  const routeParamMap$ = new BehaviorSubject(convertToParamMap({ id: 'job-1' }));
  const job: JobPosting = {
    id: 'job-1',
    title: 'UI/UX Designer',
    company: 'OSSR Tech',
    category: 'Design',
    experience: 'Mid',
    jobType: 'Full Time',
    salaryRange: '₹40,000 - ₹50,000',
    location: 'Nagpur',
    shortDescription: 'Design user journeys and interfaces.',
    description: 'Design user journeys and interfaces.',
    responsibilities: ['Research'],
    skills: ['Figma'],
    benefits: ['Insurance'],
    degree: 'Bachelor'
  };

  const jobService = {
    getJobById: vi.fn(),
    applyToJob: vi.fn()
  };

  beforeEach(() => {
    jobService.getJobById.mockReset();
    jobService.applyToJob.mockReset();
    routeParamMap$.next(convertToParamMap({ id: 'job-1' }));

    TestBed.configureTestingModule({
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: routeParamMap$.asObservable()
          }
        },
        {
          provide: JobService,
          useValue: jobService
        }
      ]
    });
  });

  it('loads job details from the route id', () => {
    jobService.getJobById.mockReturnValue(of(job));

    const component = TestBed.runInInjectionContext(() => new JobDetailComponent());

    expect(jobService.getJobById).toHaveBeenCalledWith('job-1');
    expect(component.isLoading()).toBe(false);
    expect(component.job()?.title).toBe('UI/UX Designer');
  });

  it('rejects unsupported resume file types', () => {
    jobService.getJobById.mockReturnValue(of(job));

    const component = TestBed.runInInjectionContext(() => new JobDetailComponent());

    const invalidFile = new File(['image'], 'resume.png', { type: 'image/png' });
    component.onResumeSelected({ target: { files: [invalidFile], value: 'resume.png' } } as unknown as Event);

    expect(component.applyForm.controls.resume.value).toBeNull();
    expect(component.applicationError()).toBe('Resume must be a PDF, DOC, or DOCX file.');
  });

  it('submits a valid application and shows success state', () => {
    jobService.getJobById.mockReturnValue(of(job));
    jobService.applyToJob.mockReturnValue(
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
      } satisfies ApiResponse<Application>)
    );

    const component = TestBed.runInInjectionContext(() => new JobDetailComponent());

    const resume = new File(['resume'], 'resume.pdf', { type: 'application/pdf' });
    component.openApplyModal();
    component.applyForm.setValue({
      fullName: 'Jane Doe',
      email: 'jane@example.com',
      resume
    });
    component.applyForJob();

    expect(jobService.applyToJob).toHaveBeenCalledWith('job-1', {
      fullName: 'Jane Doe',
      email: 'jane@example.com',
      resume
    });
    expect(component.hasSubmittedApplication()).toBe(true);
    expect(component.applicationNotice()).toBe('Application submitted.');
  });
});