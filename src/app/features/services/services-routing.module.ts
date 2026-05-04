import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DocumentManagementSystemComponent } from './pages/document-management-system/document-management-system.component';
import { NetworkingSecurityComponent } from './pages/networking-security/networking-security.component';
import { FieldForceSpotCollectionsComponent } from './pages/field-force-spot-collections/field-force-spot-collections.component';
import { UtilityMeterReadingComponent } from './pages/utility-meter-reading/utility-meter-reading.component';
import { UtilityMeterManagementComponent } from './pages/utility-meter-management/utility-meter-management.component';
import { ConsumerIndexingFieldVerificationComponent } from './pages/consumer-indexing-field-verification/consumer-indexing-field-verification.component';
import { BulkVariableDataPrintingSolutionComponent } from './pages/bulk-variable-data-printing-solution/bulk-variable-data-printing-solution.component';
import { ItHardwareSoftwareComponent } from './pages/it-hardware-software/it-hardware-software.component';
import { DriveTestNetworkOptimizationComponent } from './pages/drive-test-network-optimization/drive-test-network-optimization.component';

const routes: Routes = [
  { path: '', redirectTo: 'document-management-system', pathMatch: 'full' },
  { path: 'document-management-system', component: DocumentManagementSystemComponent },
  { path: 'networking-security', component: NetworkingSecurityComponent },
  { path: 'field-force-spot-collections', component: FieldForceSpotCollectionsComponent },
  { path: 'utility-meter-reading', component: UtilityMeterReadingComponent },
  { path: 'utility-meter-management', component: UtilityMeterManagementComponent },
  { path: 'consumer-indexing-field-verification', component: ConsumerIndexingFieldVerificationComponent },
  { path: 'bulk-variable-data-printing-solution', component: BulkVariableDataPrintingSolutionComponent },
  { path: 'it-hardware-software', component: ItHardwareSoftwareComponent },
  { path: 'drive-test-network-optimization', component: DriveTestNetworkOptimizationComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ServicesRoutingModule {}
