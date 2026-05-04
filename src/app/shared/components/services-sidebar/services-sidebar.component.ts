import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SiteDataService } from '../../../core/services/site-data.service';

@Component({
  selector: 'app-services-sidebar',
  imports: [CommonModule, RouterModule],
  templateUrl: './services-sidebar.component.html',
  styleUrls: ['./services-sidebar.component.scss']
})
export class ServicesSidebarComponent {
  constructor(public siteData: SiteDataService) {}
}
