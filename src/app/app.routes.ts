import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
	{
		path: '',
		redirectTo: 'auth/login',
		pathMatch: 'full'
	},
	{
		path: 'jobs',
		loadChildren: () => import('./features/career/career.module').then((m) => m.CareerModule)
	},
	{
		path: 'job/:id',
		loadComponent: () =>
			import('./features/career/pages/job-detail/job-detail.component').then((m) => m.JobDetailComponent)
	},
	{
		path: 'home',
		canActivate: [AuthGuard],
		loadChildren: () => import('./features/home/home.module').then((m) => m.HomeModule)
	},
	{
		path: 'about-us',
		loadChildren: () => import('./features/about/about.module').then((m) => m.AboutModule)
	},
	{
		path: 'career',
		canActivate: [AuthGuard],
		loadChildren: () => import('./features/career/career.module').then((m) => m.CareerModule)
	},
	{
		path: 'career/job-detail',
		redirectTo: 'jobs',
		pathMatch: 'full'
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
		path: 'auth',
		loadChildren: () => import('./features/auth/auth.module').then((m) => m.AuthModule)
	},
	{
		path: '**',
		redirectTo: 'auth/login'
	}
];
