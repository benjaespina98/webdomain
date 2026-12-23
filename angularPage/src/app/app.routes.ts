import { Routes } from '@angular/router';
import { landingGuard } from './landing/landing.guard';

// Cada pantalla se descarga por separado: quien abre la app no baja la presentación, y al revés.
const loadLanding = () => import('./landing/landing.component').then((m) => m.LandingComponent);

export const routes: Routes = [
  {
    path: '',
    loadComponent: loadLanding,
    canActivate: [landingGuard],
    data: {
      title: 'Dividir gastos entre amigos: calculadora gratis | dividimos?',
      description: 'Dividí los gastos de un asado, un viaje o una salida en segundos. Mirá quién le paga a quién y compartilo por WhatsApp. Gratis y sin registro.'
    }
  },
  {
    // La landing siempre accesible (el guard de "/" manda a /app a quien ya la vio).
    path: 'about',
    loadComponent: loadLanding,
    data: {
      canonical: '/',
      title: 'Cómo funciona dividimos? | Dividir gastos sin registro',
      description: 'Cómo funciona dividimos?: sumá a la gente, cargá los gastos y mirá quién le paga a quién. Sin registro y con tus datos en tu navegador.'
    }
  },
  {
    path: 'app',
    loadComponent: () => import('./split/split.component').then((m) => m.SplitComponent),
    data: {
      title: 'Calculadora de gastos compartidos | dividimos?',
      description: 'Sumá a la gente, cargá los gastos y mirá quién le paga a quién. Reparto parejo o por montos, en pesos, dólares o euros.'
    }
  },
  {
    path: 'share',
    loadComponent: () => import('./share/share.component').then((m) => m.ShareComponent),
    data: {
      title: 'Resumen de gastos compartido | dividimos?',
      description: 'Estás abriendo una división de gastos compartida por WhatsApp.'
    }
  },
  { path: 'split', redirectTo: 'app', pathMatch: 'full' },
  { path: '**', redirectTo: '' }
];
