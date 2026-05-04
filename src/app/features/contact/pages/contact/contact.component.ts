import { Component, inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { SiteDataService } from '../../../../core/services/site-data.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss']
})
export class ContactComponent {
  private readonly fb = inject(FormBuilder);
  private readonly siteData = inject(SiteDataService);

  sent = false;
  submitted = false;
  form = this.fb.nonNullable.group({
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

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.siteData.submitContactForm(this.form.getRawValue()).subscribe(() => {
      this.sent = true;
      this.submitted = false;
      this.form.reset();
    });
  }
}
