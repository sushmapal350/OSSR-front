import { Component, inject } from '@angular/core';
import { SiteDataService } from '../../services/site-data.service';

@Component({
  selector: 'app-footer',
  standalone: false,
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent {
  readonly siteData = inject(SiteDataService);
}
