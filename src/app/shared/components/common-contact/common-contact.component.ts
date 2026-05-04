import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SiteDataService } from '../../../core/services/site-data.service';

@Component({
  selector: 'app-common-contact',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './common-contact.component.html',
  styleUrls: ['./common-contact.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CommonContactComponent {
  private readonly fb = inject(FormBuilder);
  private readonly siteData = inject(SiteDataService);

  readonly serviceLinks = this.siteData.serviceLinks;

  submitted = false;
  loading = false;
  sent = false;
  errorMessage = '';

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-Z\s]+$/)]],
    workPhone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    companyName: ['', [Validators.required, Validators.minLength(2)]],
    pinCode: ['', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]],
    email: ['', [Validators.required, Validators.email]],
    serviceRequired: ['', Validators.required],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]]
  });

  isInvalid(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || this.submitted);
  }

  submit(): void {
    this.submitted = true;
    this.errorMessage = '';
    this.sent = false;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.siteData.submitContactForm(this.form.getRawValue()).subscribe({
      next: (result) => {
        this.loading = false;

        if (!result.success) {
          this.errorMessage = 'Unable to send your request right now. Please try again.';
          return;
        }

        this.sent = true;
        this.submitted = false;
        this.form.reset();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Unable to send your request right now. Please try again.';
      }
    });
  }
}
