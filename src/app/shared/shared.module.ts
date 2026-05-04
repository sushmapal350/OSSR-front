import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ServicesSidebarComponent } from './components/services-sidebar/services-sidebar.component';
import { CommonContactComponent } from './components/common-contact/common-contact.component';
import { CountUpOnViewDirective } from './directives/count-up-on-view.directive';

@NgModule({
  imports: [CommonModule, RouterModule, ServicesSidebarComponent, CommonContactComponent, CountUpOnViewDirective],
  exports: [CommonModule, RouterModule, ServicesSidebarComponent, CommonContactComponent, CountUpOnViewDirective]
})
export class SharedModule {}
