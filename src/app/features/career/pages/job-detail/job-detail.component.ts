import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { JobPosting, JobService } from '../../../../core/services/job.service';
import { distinctUntilChanged, finalize, map, switchMap } from 'rxjs';

@Component({
  selector: 'app-job-detail',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './job-detail.component.html',
  styleUrl: './job-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class JobDetailComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly jobService = inject(JobService);
  private readonly resumeInput = viewChild<ElementRef<HTMLInputElement>>('resumeInput');

  readonly job = signal<JobPosting | null>(null);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');
  readonly applicationNotice = signal('');
  readonly applicationError = signal('');
  readonly isApplyModalOpen = signal(false);
  readonly formSubmitted = signal(false);
  readonly hasSubmittedApplication = signal(false);
  readonly isSubmittingApplication = signal(false);
  readonly modalNotice = signal('');
  readonly applyForm = new FormGroup({
    fullName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)]
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email]
    }),
    resume: new FormControl<File | null>(null, {
      validators: [Validators.required]
    })
  });
  readonly resumeFileName = signal('');
  readonly mapUrl = computed<SafeResourceUrl>(() => {
    const location = this.job()?.location ?? 'India';
    const query = encodeURIComponent(location);
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.google.com/maps?q=${query}&output=embed`
    );
  });

  constructor() {
    this.route.paramMap
      .pipe(
        map((params) => params.get('id')),
        distinctUntilChanged(),
        switchMap((jobId) => {
          if (!jobId) {
            throw new Error('Missing job id in route.');
          }

          this.isLoading.set(true);
          this.errorMessage.set('');
          this.applicationNotice.set('');

          return this.jobService.getJobById(jobId);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (job) => {
          this.job.set(job);
          this.isLoading.set(false);
        },
        error: (error: unknown) => {
          const message = error instanceof Error ? error.message : 'Unable to load the job details.';
          this.job.set(null);
          this.errorMessage.set(message);
          this.isLoading.set(false);
        }
      });
  }

  openApplyModal(): void {
    const selectedJob = this.job();

    if (!selectedJob) {
      return;
    }

    this.resetApplyForm();
    this.isApplyModalOpen.set(true);
    this.formSubmitted.set(false);
    this.hasSubmittedApplication.set(false);
    this.modalNotice.set('');
    this.applicationError.set('');
  }

  closeApplyModal(): void {
    this.isApplyModalOpen.set(false);
    this.formSubmitted.set(false);
    this.hasSubmittedApplication.set(false);
    this.isSubmittingApplication.set(false);
    this.modalNotice.set('');
    this.applicationError.set('');
    this.resetApplyForm();
  }

  onResumeSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    if (file && !this.isAllowedResumeFile(file)) {
      this.applyForm.controls.resume.setValue(null);
      this.applyForm.controls.resume.markAsTouched();
      this.resumeFileName.set('');
      this.applicationError.set('Resume must be a PDF, DOC, or DOCX file.');
      input.value = '';
      return;
    }

    this.applyForm.controls.resume.setValue(file);
    this.applyForm.controls.resume.markAsTouched();
    this.resumeFileName.set(file?.name ?? '');
    this.applicationError.set('');
  }

  openResumePicker(): void {
    this.resumeInput()?.nativeElement.click();
  }

  clearResumeSelection(): void {
    this.applyForm.controls.resume.setValue(null);
    this.applyForm.controls.resume.markAsUntouched();
    this.resumeFileName.set('');
    this.applicationError.set('');

    const input = this.resumeInput()?.nativeElement;
    if (input) {
      input.value = '';
    }
  }

  isInvalid(controlName: keyof typeof this.applyForm.controls): boolean {
    const control = this.applyForm.controls[controlName];
    return control.invalid && (control.touched || this.formSubmitted());
  }

  applyForJob(): void {
    const selectedJob = this.job();

    if (!selectedJob) {
      return;
    }

    this.formSubmitted.set(true);
    this.applicationError.set('');

    if (this.applyForm.invalid) {
      this.applyForm.markAllAsTouched();
      return;
    }

    const { fullName, email, resume } = this.applyForm.getRawValue();

    if (!resume) {
      this.applicationError.set('Please upload your resume.');
      return;
    }

    this.isSubmittingApplication.set(true);

    this.jobService
      .applyToJob(selectedJob.id, {
        fullName,
        email,
        resume
      })
      .pipe(
        finalize(() => this.isSubmittingApplication.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response) => {
          const successMessage = response.message?.trim() || `Application submitted for ${selectedJob.title}.`;
          this.applicationNotice.set(successMessage);
          this.modalNotice.set(successMessage);
          this.hasSubmittedApplication.set(true);
          this.formSubmitted.set(false);
          this.applicationError.set('');
          this.resetApplyForm();
        },
        error: (error: unknown) => {
          const message = error instanceof Error ? error.message : 'Unable to submit your application right now.';
          this.applicationError.set(message);
        }
      });
  }

  private resetApplyForm(): void {
    this.applyForm.reset({
      fullName: '',
      email: '',
      resume: null
    });
    this.applyForm.markAsPristine();
    this.applyForm.markAsUntouched();
    this.clearResumeSelection();
  }

  private isAllowedResumeFile(file: File): boolean {
    return /\.(pdf|doc|docx)$/i.test(file.name);
  }
}
