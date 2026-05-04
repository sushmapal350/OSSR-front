import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface ServiceLink {
  label: string;
  route: string;
}

@Injectable({
  providedIn: 'root'
})
export class SiteDataService {
  readonly serviceLinks: ServiceLink[] = [
    { label: 'Document Management System', route: '/services/document-management-system' },
    { label: 'Network & Security Solutions', route: '/services/networking-security' },
    { label: 'Field Force Spot Collections Services', route: '/services/field-force-spot-collections' },
    { label: 'Utility Meter Reading & Spot Billing', route: '/services/utility-meter-reading' },
    { label: 'Utility Meter Management Solutions', route: '/services/utility-meter-management' },
    { label: 'Utility Consumer Indexing & Field Verification', route: '/services/consumer-indexing-field-verification' },
    { label: 'Bulk & Variable Data Printing Solution', route: '/services/bulk-variable-data-printing-solution' },
    { label: 'IT Hardware & Software Solutions', route: '/services/it-hardware-software' },
    { label: 'Drive test & Network Optimization', route: '/services/drive-test-network-optimization' }
  ];

  submitContactForm(payload: Record<string, unknown>): Observable<{ success: boolean }> {
    console.log('Contact submission', payload);
    return of({ success: true });
  }
}
