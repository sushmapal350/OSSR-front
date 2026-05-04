import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { JobPosting, JobService } from '../../../../core/services/job.service';

@Component({
  selector: 'app-job-list',
  imports: [CommonModule, RouterLink],
  templateUrl: './job-list.component.html',
  styleUrl: './job-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class JobListComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly jobService = inject(JobService);

  readonly jobs = signal<JobPosting[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');
  readonly titleFilter = signal('');
  readonly locationFilter = signal('');
  readonly keywordFilter = signal('');
  readonly selectedCategory = signal('');
  readonly selectedJobType = signal('');
  readonly selectedExperience = signal('');
  readonly filteredJobs = computed(() => {
    const title = this.titleFilter().trim().toLowerCase();
    const location = this.locationFilter().trim().toLowerCase();
    const keyword = this.keywordFilter().trim().toLowerCase();
    const category = this.selectedCategory().trim().toLowerCase();
    const jobType = this.selectedJobType().trim().toLowerCase();
    const experience = this.selectedExperience().trim().toLowerCase();

    return this.jobs().filter((job) => {
      const haystack = `${job.title} ${job.category} ${job.shortDescription} ${job.location}`.toLowerCase();

      return (!title || job.title.toLowerCase().includes(title))
        && (!location || job.location.toLowerCase().includes(location))
        && (!keyword || haystack.includes(keyword))
        && (!category || job.category.toLowerCase() === category)
        && (!jobType || job.jobType.toLowerCase() === jobType)
        && (!experience || job.experience.toLowerCase() === experience);
    });
  });
  readonly categoryOptions = computed(() => this.uniqueValues(this.jobs().map((job) => job.category)));
  readonly locationOptions = computed(() => this.uniqueValues(this.jobs().map((job) => job.location)));
  readonly jobTypeOptions = computed(() => this.uniqueValues(this.jobs().map((job) => job.jobType)));
  readonly experienceOptions = computed(() => this.uniqueValues(this.jobs().map((job) => job.experience)));

  constructor() {
    this.loadJobs();
  }

  retry(): void {
    this.loadJobs();
  }

  updateTitleFilter(value: string): void {
    this.titleFilter.set(value);
  }

  updateLocationFilter(value: string): void {
    this.locationFilter.set(value);
  }

  updateKeywordFilter(value: string): void {
    this.keywordFilter.set(value);
  }

  updateCategoryFilter(value: string): void {
    this.selectedCategory.set(value);
  }

  updateJobTypeFilter(value: string): void {
    this.selectedJobType.set(value);
  }

  updateExperienceFilter(value: string): void {
    this.selectedExperience.set(value);
  }

  clearFilters(): void {
    this.titleFilter.set('');
    this.locationFilter.set('');
    this.keywordFilter.set('');
    this.selectedCategory.set('');
    this.selectedJobType.set('');
    this.selectedExperience.set('');
  }

  trackByJobId(_: number, job: JobPosting): string {
    return job.id;
  }

  private loadJobs(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.jobService
      .getJobs()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (jobs) => {
          this.jobs.set(jobs);
          this.isLoading.set(false);
        },
        error: (error: unknown) => {
          const message = error instanceof Error ? error.message : 'Unable to load jobs right now.';
          this.errorMessage.set(message);
          this.jobs.set([]);
          this.isLoading.set(false);
        }
      });
  }

  private uniqueValues(values: string[]): string[] {
    const normalizedValues = new Map<string, string>();

    values.forEach((value) => {
      const trimmedValue = value.trim();
      if (!trimmedValue) {
        return;
      }

      const normalizedKey = trimmedValue.toLowerCase();
      if (!normalizedValues.has(normalizedKey)) {
        normalizedValues.set(normalizedKey, trimmedValue);
      }
    });

    return [...normalizedValues.values()].sort((left, right) =>
      left.localeCompare(right, undefined, { sensitivity: 'base' })
    );
  }
}