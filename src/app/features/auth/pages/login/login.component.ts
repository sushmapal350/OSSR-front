import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize, take } from 'rxjs';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly documentRef = inject(DOCUMENT);

  submitted = false;
  isLoading = false;
  errorMessage = '';
  showPassword = false;

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    rememberMe: [true]
  });

  isInvalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.touched || this.submitted);
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  ngOnInit(): void {
    this.clearLingeringOverlayArtifacts();

    if (this.auth.isLoggedIn()) {
      this.router.navigateByUrl('/home');
    }
  }

  submit(): void {
    this.submitted = true;
    this.errorMessage = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, password, rememberMe } = this.form.getRawValue();

    this.isLoading = true;
    this.cdr.markForCheck();

    this.auth
      .login({ email, password }, rememberMe)
      .pipe(
        take(1),
        finalize(() => {
          this.isLoading = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (result) => {
          if (!result.success || !result.user) {
            this.errorMessage = result.message;
            this.cdr.markForCheck();
            return;
          }

          this.router.navigateByUrl('/home');
        },
        error: (error: unknown) => {
          console.error('Unexpected login flow error:', error);
          this.errorMessage = 'Unable to process login right now. Please try again.';
          this.cdr.markForCheck();
        }
      });
  }

  private clearLingeringOverlayArtifacts(): void {
    const body = this.documentRef.body;
    body.classList.remove('modal-open');
    body.style.removeProperty('overflow');
    body.style.removeProperty('padding-right');

    const overlays = this.documentRef.querySelectorAll('.modal-backdrop, .offcanvas-backdrop');
    overlays.forEach((overlay) => overlay.remove());
  }
}
