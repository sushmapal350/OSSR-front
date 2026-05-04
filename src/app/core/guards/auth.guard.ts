import { Injectable, inject } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  canActivate(): boolean {
    if (!this.auth.isLoggedIn()) {
      this.auth.logout();
      this.router.navigateByUrl('/auth/login');
      return false;
    }

    return true;
  }
}
