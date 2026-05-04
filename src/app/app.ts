import { DOCUMENT } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { CoreModule } from './core/core-module';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CoreModule],
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})
export class App implements OnInit {
  private readonly router = inject(Router);
  private readonly documentRef = inject(DOCUMENT);

  ngOnInit(): void {
    this.cleanupLingeringOverlays();

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.cleanupLingeringOverlays();
      });
  }

  private cleanupLingeringOverlays(): void {
    const body = this.documentRef.body;
    body.classList.remove('modal-open');
    body.style.removeProperty('overflow');
    body.style.removeProperty('padding-right');

    const overlays = this.documentRef.querySelectorAll('.modal-backdrop, .offcanvas-backdrop');
    overlays.forEach((overlay) => overlay.remove());
  }
}
