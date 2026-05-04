import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { of, throwError } from 'rxjs';
import { JobPosting, JobService } from '../../../../core/services/job.service';
import { JobListComponent } from './job-list.component';

describe('JobListComponent', () => {
  const jobService = {
    getJobs: vi.fn()
  };

  const jobs: JobPosting[] = [
    {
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
    },
    {
      id: 'job-2',
      title: 'Network Engineer',
      company: 'OSSR Tech',
      category: 'Operations',
      experience: 'Senior',
      jobType: 'Contract',
      salaryRange: '₹60,000 - ₹80,000',
      location: 'Mumbai',
      shortDescription: 'Maintain field network quality.',
      description: 'Maintain field network quality.',
      responsibilities: ['Deploy'],
      skills: ['Routing'],
      benefits: ['Travel'],
      degree: 'Bachelor'
    }
  ];

  beforeEach(() => {
    jobService.getJobs.mockReset();
    jobService.getJobs.mockReturnValue(of(jobs));

    TestBed.configureTestingModule({
      providers: [
        {
          provide: JobService,
          useValue: jobService
        }
      ]
    });
  });

  it('loads jobs on init', () => {
    const component = TestBed.runInInjectionContext(() => new JobListComponent());

    expect(component.isLoading()).toBe(false);
    expect(component.jobs()).toHaveLength(2);
    expect(component.filteredJobs()).toHaveLength(2);
  });

  it('filters jobs by keyword, location, and category', () => {
    const component = TestBed.runInInjectionContext(() => new JobListComponent());
    component.updateKeywordFilter('network');
    component.updateLocationFilter('mumbai');
    component.updateCategoryFilter('Operations');

    expect(component.filteredJobs()).toHaveLength(1);
    expect(component.filteredJobs()[0].id).toBe('job-2');
  });

  it('shows an error state when the service fails', () => {
    jobService.getJobs.mockReturnValue(throwError(() => new Error('API unavailable')));

    const component = TestBed.runInInjectionContext(() => new JobListComponent());

    expect(component.isLoading()).toBe(false);
    expect(component.errorMessage()).toBe('API unavailable');
    expect(component.jobs()).toEqual([]);
  });
});