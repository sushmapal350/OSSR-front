from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[1]
LEGACY_ROOT = ROOT.parent
APP = ROOT / "src" / "app"


PAGE_MAP = {
		"index.html": ("features/home/pages/home/home.component.html", "home"),
		"about-us.html": ("features/about/pages/about/about.component.html", "about-us"),
		"career.html": ("features/career/pages/career/career.component.html", "career"),
		"job-detail.html": ("features/career/pages/job-detail/job-detail.component.html", "career/job-detail"),
		"contact.html": ("features/contact/pages/contact/contact.component.html", "contact"),
		"document-management-system.html": (
				"features/services/pages/document-management-system/document-management-system.component.html",
				"services/document-management-system",
		),
		"netwroking-security.html": (
				"features/services/pages/networking-security/networking-security.component.html",
				"services/networking-security",
		),
		"field-force-spot-collections.html": (
				"features/services/pages/field-force-spot-collections/field-force-spot-collections.component.html",
				"services/field-force-spot-collections",
		),
		"utility-meter-reading.html": (
				"features/services/pages/utility-meter-reading/utility-meter-reading.component.html",
				"services/utility-meter-reading",
		),
		"utility-meter-management.html": (
				"features/services/pages/utility-meter-management/utility-meter-management.component.html",
				"services/utility-meter-management",
		),
		"consumer-indexing-field-verification.html": (
				"features/services/pages/consumer-indexing-field-verification/consumer-indexing-field-verification.component.html",
				"services/consumer-indexing-field-verification",
		),
		"bulk-variable-data-printing-solution.html": (
				"features/services/pages/bulk-variable-data-printing-solution/bulk-variable-data-printing-solution.component.html",
				"services/bulk-variable-data-printing-solution",
		),
		"IT-hardware-software.html": (
				"features/services/pages/it-hardware-software/it-hardware-software.component.html",
				"services/it-hardware-software",
		),
		"drive-test-network-optimization.html": (
				"features/services/pages/drive-test-network-optimization/drive-test-network-optimization.component.html",
				"services/drive-test-network-optimization",
		),
}


ROUTE_MAP = {
		"index.html": "/",
		"about-us.html": "/about-us",
		"career.html": "/career",
		"job-detail.html": "/career/job-detail",
		"contact.html": "/contact",
		"document-management-system.html": "/services/document-management-system",
		"netwroking-security.html": "/services/networking-security",
		"field-force-spot-collections.html": "/services/field-force-spot-collections",
		"utility-meter-reading.html": "/services/utility-meter-reading",
		"utility-meter-management.html": "/services/utility-meter-management",
		"consumer-indexing-field-verification.html": "/services/consumer-indexing-field-verification",
		"bulk-variable-data-printing-solution.html": "/services/bulk-variable-data-printing-solution",
		"IT-hardware-software.html": "/services/it-hardware-software",
		"drive-test-network-optimization.html": "/services/drive-test-network-optimization",
}


def write(path: Path, content: str) -> None:
		path.parent.mkdir(parents=True, exist_ok=True)
		path.write_text(content.strip() + "\n", encoding="utf-8")


def extract_main(html: str) -> str:
		match = re.search(r"<main>([\s\S]*?)</main>", html, re.IGNORECASE)
		return match.group(1).strip() if match else ""


def transform_main(content: str) -> str:
		content = content.replace("src/img/", "assets/img/")

		def href_replace(match: re.Match[str]) -> str:
				href = match.group(1)
				route = ROUTE_MAP.get(href)
				if route:
						return f'routerLink="{route}"'
				return f'href="{href}"'

		content = re.sub(r'href="([^"]+\.html)"', href_replace, content)

		content = re.sub(
				r'class="stat-number"\s+data-target="(\d+)"',
				r'class="stat-number" [appCountUpOnView]="\1"',
				content,
		)

		return content


def create_structure_files() -> None:
		write(
				APP / "app.routes.ts",
				"""
import { Routes } from '@angular/router';

export const routes: Routes = [
	{
		path: '',
		loadChildren: () => import('./features/home/home.module').then((m) => m.HomeModule)
	},
	{
		path: 'about-us',
		loadChildren: () => import('./features/about/about.module').then((m) => m.AboutModule)
	},
	{
		path: 'career',
		loadChildren: () => import('./features/career/career.module').then((m) => m.CareerModule)
	},
	{
		path: 'contact',
		loadChildren: () => import('./features/contact/contact.module').then((m) => m.ContactModule)
	},
	{
		path: 'services',
		loadChildren: () => import('./features/services/services.module').then((m) => m.ServicesModule)
	},
	{
		path: '**',
		redirectTo: ''
	}
];
""",
		)

		write(
				APP / "app.ts",
				"""
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CoreModule } from './core/core.module';

@Component({
	selector: 'app-root',
	imports: [RouterOutlet, CoreModule],
	templateUrl: './app.html',
	styleUrl: './app.scss'
})
export class App {}
""",
		)

		write(
				APP / "app.html",
				"""
<app-header></app-header>
<main>
	<router-outlet></router-outlet>
</main>
<app-footer></app-footer>
""",
		)

		write(
				APP / "core/core.module.ts",
				"""
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';

@NgModule({
	declarations: [HeaderComponent, FooterComponent],
	imports: [CommonModule, RouterModule],
	exports: [HeaderComponent, FooterComponent]
})
export class CoreModule {}
""",
		)

		write(
				APP / "core/services/site-data.service.ts",
				"""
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
		{ label: 'Consumer Indexing & Field Verification', route: '/services/consumer-indexing-field-verification' },
		{ label: 'Bulk & Variable Data Printing Solution', route: '/services/bulk-variable-data-printing-solution' },
		{ label: 'IT Hardware & Software Solutions', route: '/services/it-hardware-software' },
		{ label: 'Drive test & Network Optimization', route: '/services/drive-test-network-optimization' }
	];

	submitContactForm(payload: Record<string, unknown>): Observable<{ success: boolean }> {
		console.log('Contact request payload', payload);
		return of({ success: true });
	}
}
""",
		)

		write(
				APP / "core/components/header/header.component.ts",
				"""
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgFor, NgIf } from '@angular/common';
import { SiteDataService } from '../../services/site-data.service';

@Component({
	selector: 'app-header',
	templateUrl: './header.component.html',
	styleUrl: './header.component.scss'
})
export class HeaderComponent {
	menuOpen = false;
	servicesOpen = false;

	constructor(public siteData: SiteDataService) {}

	toggleMenu(): void {
		this.menuOpen = !this.menuOpen;
	}

	toggleServices(): void {
		this.servicesOpen = !this.servicesOpen;
	}

	closeMenu(): void {
		this.menuOpen = false;
		this.servicesOpen = false;
	}
}
""",
		)

		write(
				APP / "core/components/header/header.component.html",
				"""
<div class="d-flex flex-column">
	<div class="topbar py-2 w-100 position-relative">
		<div class="container">
			<div class="d-flex justify-content-between flex-wrap gap-2 ms-0 ms-lg-5">
				<div class="d-flex gap-3 social-media-top">
					<p class="mb-0">Serving: Nagpur | Mumbai | Hyderabad | Pune | PAN India</p>
				</div>
				<div class="d-flex gap-4">
					<p class="mb-0">
						<a href="mailto:info@ossr.in"><i class="fa-solid fa-envelope-open-text me-2"></i> info@ossr.in</a>
					</p>
				</div>
			</div>
		</div>
	</div>

	<div class="d-flex w-100">
		<div class="logo">
			<a routerLink="/"><img src="assets/img/logo.png" alt="Ossr Tech" /></a>
		</div>

		<header>
			<div class="container">
				<nav class="navbar navbar-expand-lg">
					<button class="navbar-toggler" type="button" (click)="toggleMenu()">
						<span class="navbar-toggler-icon"></span>
					</button>

					<div class="custom-offcanvas" [class.open]="menuOpen">
						<div class="offcanvas-header">
							<h5 class="offcanvas-title ps-4"><img src="assets/img/logo.png" alt="logo" /></h5>
							<button type="button" class="btn-close btn-close-white text-reset" (click)="closeMenu()"></button>
						</div>
						<div class="offcanvas-body">
							<ul>
								<li><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" class="nav-link px-0 px-lg-3" (click)="closeMenu()">Home</a></li>
								<li><a routerLink="/about-us" routerLinkActive="active" class="nav-link px-0 px-lg-3" (click)="closeMenu()">About Us</a></li>
								<li class="dropdown" [class.show]="servicesOpen">
									<button type="button" class="nav-link dropdown-toggle w-100 px-0 px-lg-3" (click)="toggleServices()">Our Services</button>
									<ul class="dropdown-menu dropdown-menu-large px-0 py-0" [class.show]="servicesOpen">
										<li *ngFor="let service of siteData.serviceLinks">
											<a [routerLink]="service.route" routerLinkActive="active" class="dropdown-item" (click)="closeMenu()">{{ service.label }}</a>
										</li>
									</ul>
								</li>
								<li><a routerLink="/career" routerLinkActive="active" class="nav-link px-0 px-lg-3" (click)="closeMenu()">Career</a></li>
							</ul>
						</div>
						<div class="actions contact-mobile d-block d-lg-none">
							<a class="btn-contact" routerLink="/contact" (click)="closeMenu()">Contact Us</a>
						</div>
					</div>
				</nav>

				<div class="actions d-none d-lg-block">
					<a class="btn-contact" routerLink="/contact">Contact Us</a>
				</div>
			</div>
		</header>
	</div>
</div>
""",
		)

		write(APP / "core/components/header/header.component.scss", ".custom-offcanvas.open { display: block; }\n")

		write(
				APP / "core/components/footer/footer.component.ts",
				"""
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgFor } from '@angular/common';
import { SiteDataService } from '../../services/site-data.service';

@Component({
	selector: 'app-footer',
	templateUrl: './footer.component.html',
	styleUrl: './footer.component.scss'
})
export class FooterComponent {
	constructor(public siteData: SiteDataService) {}
}
""",
		)

		write(
				APP / "core/components/footer/footer.component.html",
				"""
<footer class="ossr-footer">
	<div class="container-fluid px-112">
		<div class="footer-main">
			<div class="footer-left">
				<a routerLink="/"><img src="assets/img/logo.png" class="footer-logo mb-4" /></a>
				<p class="footer-text">OSSR TECH Solutions Pvt. Ltd. is a trusted technology and service partner delivering reliable, secure, and cost-effective solutions across Document Management, Utility Operations, Manpower Outsourcing, IT Infrastructure, and Digital Transformation.</p>
				<p class="footer-text">With over a decade of expertise, we support enterprises in streamlining operations, enhancing productivity, and achieving sustainable business growth.</p>
			</div>

			<div class="footer-links">
				<div class="footer-column">
					<h5>Our Company</h5>
					<a routerLink="/about-us">About OSSR</a>
					<a routerLink="/career">Careers</a>
				</div>

				<div class="footer-column">
					<h5>Services</h5>
					<a *ngFor="let service of siteData.serviceLinks" [routerLink]="service.route">{{ service.label }}</a>
				</div>

				<div class="footer-column">
					<h5>Support</h5>
					<a href="#">Help Center</a>
					<a href="#">FAQs</a>
					<a href="#">Report a Problem</a>
				</div>

				<div class="footer-column">
					<h5>Quick Links</h5>
					<a routerLink="/contact">Contact Us</a>
				</div>
			</div>
		</div>

		<div class="newsletter-bar">
			<h2 class="fw-normal">NewsLetter To Connect Our Services In Your Area</h2>
			<div class="newsletter-box">
				<input type="email" placeholder="Your Email" />
				<button class="btn btn-red2">Subscribe</button>
			</div>
		</div>

		<div class="footer-offices">
			<div class="office-item">
				<div><img src="assets/img/location-icon.png" /></div>
				<div>
					<h4>Registered Office</h4>
					<h5>OSSR TECH SOLUTIONS PVT. LTD.</h5>
					<p>Rai Town, E-11, Hingna Rd, Gedam Layout, Lokmanya Nagar, Nagpur, Nildoh ct, Maharashtra 441110</p>
				</div>
			</div>

			<div class="office-item">
				<div><img src="assets/img/location-icon.png" /></div>
				<div>
					<h4>Branch Office</h4>
					<h5>OSSR TECH SOLUTIONS PVT. LTD.</h5>
					<p>Portion No. S-6, 2nd Floor, B-61, Sector-2, Noida UP-201301</p>
				</div>
			</div>

			<div class="office-item">
				<div><img src="assets/img/location-icon.png" /></div>
				<div>
					<h4>Branch Office</h4>
					<h5>OSSR TECH SOLUTIONS PVT. LTD.</h5>
					<p>A-3/9, Sector-1, Near Nasha Mukti Kendra, Adarsh School, Udaya Society, Behind Ayappa tempal, Tatibandh, Raipur (C.G.) pin code-492099</p>
				</div>
			</div>
		</div>
	</div>

	<div class="footer-bottom">© 2021-25 OSSR Services Limited (formerly known as OSSR Services Pvt Ltd). All Rights Reserved.</div>
</footer>
""",
		)
		write(APP / "core/components/footer/footer.component.scss", "")

		write(
				APP / "shared/shared.module.ts",
				"""
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ServicesSidebarComponent } from './components/services-sidebar/services-sidebar.component';
import { CountUpOnViewDirective } from './directives/count-up-on-view.directive';

@NgModule({
	declarations: [ServicesSidebarComponent, CountUpOnViewDirective],
	imports: [CommonModule, RouterModule],
	exports: [ServicesSidebarComponent, CountUpOnViewDirective, CommonModule, RouterModule]
})
export class SharedModule {}
""",
		)

		write(
				APP / "shared/components/services-sidebar/services-sidebar.component.ts",
				"""
import { Component } from '@angular/core';
import { SiteDataService } from '../../../core/services/site-data.service';

@Component({
	selector: 'app-services-sidebar',
	templateUrl: './services-sidebar.component.html',
	styleUrl: './services-sidebar.component.scss'
})
export class ServicesSidebarComponent {
	constructor(public siteData: SiteDataService) {}
}
""",
		)

		write(
				APP / "shared/components/services-sidebar/services-sidebar.component.html",
				"""
<div class="services-section">
	<div class="services-card">
		<h2>Our Services</h2>
		<a *ngFor="let service of siteData.serviceLinks" [routerLink]="service.route" routerLinkActive="active" class="service-item">
			<p>{{ service.label }}</p>
			<i class="fa-solid fa-arrow-up"></i>
		</a>
	</div>
</div>
""",
		)
		write(APP / "shared/components/services-sidebar/services-sidebar.component.scss", "")

		write(
				APP / "shared/directives/count-up-on-view.directive.ts",
				"""
import { Directive, ElementRef, Input, OnDestroy, OnInit } from '@angular/core';

@Directive({
	selector: '[appCountUpOnView]'
})
export class CountUpOnViewDirective implements OnInit, OnDestroy {
	@Input() appCountUpOnView = 0;
	private observer?: IntersectionObserver;

	constructor(private elementRef: ElementRef<HTMLElement>) {}

	ngOnInit(): void {
		this.observer = new IntersectionObserver((entries) => {
			const entry = entries[0];
			if (entry?.isIntersecting) {
				this.animateCount();
				this.observer?.disconnect();
			}
		});
		this.observer.observe(this.elementRef.nativeElement);
	}

	ngOnDestroy(): void {
		this.observer?.disconnect();
	}

	private animateCount(): void {
		const target = this.appCountUpOnView;
		const speed = 200;
		const element = this.elementRef.nativeElement;
		const step = Math.max(1, Math.ceil(target / speed));
		let current = 0;

		const update = () => {
			current += step;
			if (current < target) {
				element.innerText = `${current}`;
				requestAnimationFrame(update);
			} else {
				element.innerText = `${target}`;
			}
		};

		update();
	}
}
""",
		)

		feature_files = {
				"features/home/home-routing.module.ts": """
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';

const routes: Routes = [{ path: '', component: HomeComponent }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class HomeRoutingModule {}
""",
				"features/home/home.module.ts": """
import { NgModule } from '@angular/core';
import { HomeRoutingModule } from './home-routing.module';
import { SharedModule } from '../../shared/shared.module';
import { HomeComponent } from './pages/home/home.component';

@NgModule({
	declarations: [HomeComponent],
	imports: [SharedModule, HomeRoutingModule]
})
export class HomeModule {}
""",
				"features/about/about-routing.module.ts": """
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AboutComponent } from './pages/about/about.component';

const routes: Routes = [{ path: '', component: AboutComponent }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class AboutRoutingModule {}
""",
				"features/about/about.module.ts": """
import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { AboutRoutingModule } from './about-routing.module';
import { AboutComponent } from './pages/about/about.component';

@NgModule({
	declarations: [AboutComponent],
	imports: [SharedModule, AboutRoutingModule]
})
export class AboutModule {}
""",
				"features/career/career-routing.module.ts": """
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CareerComponent } from './pages/career/career.component';
import { JobDetailComponent } from './pages/job-detail/job-detail.component';

const routes: Routes = [
	{ path: '', component: CareerComponent },
	{ path: 'job-detail', component: JobDetailComponent }
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class CareerRoutingModule {}
""",
				"features/career/career.module.ts": """
import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { CareerRoutingModule } from './career-routing.module';
import { CareerComponent } from './pages/career/career.component';
import { JobDetailComponent } from './pages/job-detail/job-detail.component';

@NgModule({
	declarations: [CareerComponent, JobDetailComponent],
	imports: [SharedModule, CareerRoutingModule]
})
export class CareerModule {}
""",
				"features/contact/contact-routing.module.ts": """
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ContactComponent } from './pages/contact/contact.component';

const routes: Routes = [{ path: '', component: ContactComponent }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class ContactRoutingModule {}
""",
				"features/contact/contact.module.ts": """
import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { ContactRoutingModule } from './contact-routing.module';
import { ContactComponent } from './pages/contact/contact.component';

@NgModule({
	declarations: [ContactComponent],
	imports: [SharedModule, ContactRoutingModule]
})
export class ContactModule {}
""",
				"features/services/services-routing.module.ts": """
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
""",
				"features/services/services.module.ts": """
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
""",
		}

		for rel, content in feature_files.items():
			write(APP / rel, content)


def create_component_ts_scss() -> None:
		components = {
				"features/home/pages/home/home.component.ts": "HomeComponent",
				"features/about/pages/about/about.component.ts": "AboutComponent",
				"features/career/pages/career/career.component.ts": "CareerComponent",
				"features/career/pages/job-detail/job-detail.component.ts": "JobDetailComponent",
				"features/contact/pages/contact/contact.component.ts": "ContactComponent",
				"features/services/pages/document-management-system/document-management-system.component.ts": "DocumentManagementSystemComponent",
				"features/services/pages/networking-security/networking-security.component.ts": "NetworkingSecurityComponent",
				"features/services/pages/field-force-spot-collections/field-force-spot-collections.component.ts": "FieldForceSpotCollectionsComponent",
				"features/services/pages/utility-meter-reading/utility-meter-reading.component.ts": "UtilityMeterReadingComponent",
				"features/services/pages/utility-meter-management/utility-meter-management.component.ts": "UtilityMeterManagementComponent",
				"features/services/pages/consumer-indexing-field-verification/consumer-indexing-field-verification.component.ts": "ConsumerIndexingFieldVerificationComponent",
				"features/services/pages/bulk-variable-data-printing-solution/bulk-variable-data-printing-solution.component.ts": "BulkVariableDataPrintingSolutionComponent",
				"features/services/pages/it-hardware-software/it-hardware-software.component.ts": "ItHardwareSoftwareComponent",
				"features/services/pages/drive-test-network-optimization/drive-test-network-optimization.component.ts": "DriveTestNetworkOptimizationComponent",
		}

		for rel, class_name in components.items():
				selector = Path(rel).name.replace(".component.ts", "")
				base = APP / rel
				write(
						base,
						f"""
import {{ Component }} from '@angular/core';

@Component({{
	selector: 'app-{selector}',
	templateUrl: './{selector}.component.html',
	styleUrl: './{selector}.component.scss'
}})
export class {class_name} {{}}
""",
				)
				write(base.with_suffix(".component.scss"), "")

		write(
				APP / "features/about/pages/about/about.component.ts",
				"""
import { Component } from '@angular/core';

@Component({
	selector: 'app-about',
	templateUrl: './about.component.html',
	styleUrl: './about.component.scss'
})
export class AboutComponent {
	activeTab: 'mission' | 'vision' | 'values' = 'mission';
}
""",
		)


def migrate_html_pages() -> None:
		for legacy_name, (target_rel, _) in PAGE_MAP.items():
				legacy_path = LEGACY_ROOT / legacy_name
				html = legacy_path.read_text(encoding="utf-8")
				main = transform_main(extract_main(html))
				target = APP / target_rel
				write(target, main)

		about_template = (APP / "features/about/pages/about/about.component.html").read_text(encoding="utf-8")
		about_template = re.sub(
				r"<ul class=\"nav nav-tabs custom-tabs\"[\s\S]*?</div>\s*\s*<button class=\"btn btn-red2\">Read More</button>",
				"""
<ul class="nav nav-tabs custom-tabs" role="tablist">
	<li class="nav-item" role="presentation">
		<button class="nav-link" [class.active]="activeTab==='mission'" type="button" (click)="activeTab='mission'">Our Mission</button>
	</li>
	<li class="nav-item" role="presentation">
		<button class="nav-link" [class.active]="activeTab==='vision'" type="button" (click)="activeTab='vision'">Our Vision</button>
	</li>
	<li class="nav-item" role="presentation">
		<button class="nav-link" [class.active]="activeTab==='values'" type="button" (click)="activeTab='values'">Our Values</button>
	</li>
</ul>

<div class="tab-content mt-3">
	<div class="tab-pane fade" [class.show]="activeTab==='mission'" [class.active]="activeTab==='mission'">
		<p class="my-5">To deliver cost-effective and reliable technology-driven solutions that support enterprise growth, improve operational accuracy, and enable digital enablement at scale.</p>
	</div>
	<div class="tab-pane fade" [class.show]="activeTab==='vision'" [class.active]="activeTab==='vision'">
		<p class="my-5">To become a trusted national partner in ITeS and technology solutions by driving operational excellence, innovation, and long-term customer value.</p>
	</div>
	<div class="tab-pane fade" [class.show]="activeTab==='values'" [class.active]="activeTab==='values'">
		<p class="my-5">Integrity, reliability, customer-first execution, and continuous improvement guide every service we deliver.</p>
	</div>
</div>

<button class="btn btn-red2">Read More</button>
""",
				about_template,
		)
		write(APP / "features/about/pages/about/about.component.html", about_template)


def main() -> None:
		create_structure_files()
		create_component_ts_scss()
		migrate_html_pages()


if __name__ == "__main__":
		main()
