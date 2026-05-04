import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { ServicesRoutingModule } from './services-routing.module';
import { DocumentManagementSystemComponent } from './pages/document-management-system/document-management-system.component';
import { NetworkingSecurityComponent } from './pages/networking-security/networking-security.component';
import { FieldForceSpotCollectionsComponent } from './pages/field-force-spot-collections/field-force-spot-collections.component';
import { UtilityMeterReadingComponent } from './pages/utility-meter-reading/utility-meter-reading.component';
import { UtilityMeterManagementComponent } from './pages/utility-meter-management/utility-meter-management.component';
import { ConsumerIndexingFieldVerificationComponent } from './pages/consumer-indexing-field-verification/consumer-indexing-field-verification.component';
import { BulkVariableDataPrintingSolutionComponent } from './pages/bulk-variable-data-printing-solution/bulk-variable-data-printing-solution.component';
import { ItHardwareSoftwareComponent } from './pages/it-hardware-software/it-hardware-software.component';
import { DriveTestNetworkOptimizationComponent } from './pages/drive-test-network-optimization/drive-test-network-optimization.component';

@NgModule({
  declarations: [
    DocumentManagementSystemComponent,
    NetworkingSecurityComponent,
    FieldForceSpotCollectionsComponent,
    UtilityMeterReadingComponent,
    UtilityMeterManagementComponent,
    ConsumerIndexingFieldVerificationComponent,
    BulkVariableDataPrintingSolutionComponent,
    ItHardwareSoftwareComponent,
    DriveTestNetworkOptimizationComponent
  ],
  imports: [SharedModule, ServicesRoutingModule]
})
export class ServicesModule {}
