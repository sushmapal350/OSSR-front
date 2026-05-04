import { AfterViewInit, Component, ElementRef, EventEmitter, Output, ViewChild } from '@angular/core';

@Component({
  selector: 'app-otp-modal',
  standalone: false,
  templateUrl: './otp-modal.component.html',
  styleUrls: ['./otp-modal.component.scss']
})
export class OtpModalComponent implements AfterViewInit {
  private readonly expectedOtp = '1234';
  private readonly otpLength = 4;

  @Output() readonly closed = new EventEmitter<void>();
  @Output() readonly verified = new EventEmitter<void>();

  @ViewChild('otpHiddenInput') private otpHiddenInput!: ElementRef<HTMLInputElement>;

  digits = Array.from({ length: this.otpLength }, () => '');
  activeIndex = 0;
  errorMessage = '';
  infoMessage = '';

  get otpCode(): string {
    return this.digits.join('');
  }

  onHiddenInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const value = target.value.replace(/\D/g, '').slice(0, this.otpLength);

    this.digits = Array.from({ length: this.otpLength }, (_, i) => value[i] ?? '');

    if (value.length === 0) {
      this.activeIndex = 0;
    } else {
      this.activeIndex = Math.min(value.length, this.otpLength - 1);
    }

    this.errorMessage = '';
    this.infoMessage = '';
    target.value = value;
  }

  onHiddenKeydown(event: KeyboardEvent): void {
    const isDigitKey = /^[0-9]$/.test(event.key);
    if (isDigitKey) {
      this.digits[this.activeIndex] = event.key;

      if (this.activeIndex < this.otpLength - 1) {
        this.activeIndex += 1;
      }

      this.syncHiddenInput();
      this.errorMessage = '';
      this.infoMessage = '';
      event.preventDefault();
      return;
    }

    if (event.key === 'Backspace') {
      if (this.digits[this.activeIndex]) {
        this.digits[this.activeIndex] = '';
      } else if (this.activeIndex > 0) {
        this.activeIndex -= 1;
        this.digits[this.activeIndex] = '';
      }

      this.syncHiddenInput();
      event.preventDefault();
      return;
    }

    if (event.key === 'Delete') {
      this.digits[this.activeIndex] = '';
      this.syncHiddenInput();
      event.preventDefault();
      return;
    }

    if (event.key === 'ArrowLeft') {
      if (this.activeIndex > 0) {
        this.activeIndex -= 1;
      }
      event.preventDefault();
      return;
    }

    if (event.key === 'ArrowRight') {
      if (this.activeIndex < this.otpLength - 1) {
        this.activeIndex += 1;
      }
      event.preventDefault();
      return;
    }

    if (event.key === 'Enter') {
      this.verifyOtp();
      event.preventDefault();
      return;
    }

    if (event.key === 'Tab') {
      return;
    }

    event.preventDefault();
  }

  setActiveIndex(index: number): void {
    this.activeIndex = index;
    this.focusHiddenInput();
  }

  focusHiddenInput(): void {
    this.otpHiddenInput?.nativeElement.focus();
  }

  verifyOtp(): void {
    const otp = this.otpCode;

    if (otp.length !== this.otpLength || this.digits.some((digit) => digit === '')) {
      this.errorMessage = `Please enter all ${this.otpLength} digits.`;
      return;
    }

    if (otp !== this.expectedOtp) {
      this.errorMessage = 'Invalid OTP. Please try again.';
      return;
    }

    this.verified.emit();
  }

  resendOtp(): void {
    this.digits = Array.from({ length: this.otpLength }, () => '');
    this.activeIndex = 0;
    this.errorMessage = '';
    this.infoMessage = 'A new OTP has been sent.';
    this.syncHiddenInput();
    this.focusHiddenInput();
  }

  closeModal(): void {
    this.closed.emit();
  }

  ngAfterViewInit(): void {
    // Wait one tick so modal is painted before requesting focus.
    setTimeout(() => this.focusHiddenInput(), 0);
  }

  private syncHiddenInput(): void {
    if (!this.otpHiddenInput) {
      return;
    }

    this.otpHiddenInput.nativeElement.value = this.otpCode;
  }
}
