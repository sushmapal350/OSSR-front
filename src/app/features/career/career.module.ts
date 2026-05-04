import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { CareerRoutingModule } from './career-routing.module';

@NgModule({
  imports: [SharedModule, CareerRoutingModule]
})
export class CareerModule {}
