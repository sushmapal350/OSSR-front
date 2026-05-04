import { Component, ElementRef, HostListener, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { SiteDataService } from '../../services/site-data.service';

@Component({
  selector: 'app-header',
  standalone: false,
  templateUrl: './header.component.html'
})
export class HeaderComponent {
  menuOpen = false;
  servicesOpen = false;
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly router = inject(Router);
  readonly siteData = inject(SiteDataService);
  readonly auth = inject(AuthService);

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  toggleServices(event?: MouseEvent): void {
    event?.stopPropagation();
    this.servicesOpen = !this.servicesOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
    this.servicesOpen = false;
  }

  logout(): void {
    this.auth.logout();
    this.closeMenu();
    this.router.navigateByUrl('/auth/login');
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as Node | null;
    if (!target) {
      return;
    }

    if (!this.elementRef.nativeElement.contains(target)) {
      this.closeMenu();
    }
  }
}
