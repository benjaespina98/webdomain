import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ShareService } from '../services/share.service';
import { PersistenceService } from '../services/persistence.service';
import { LanguageService } from '../services/language.service';

@Component({
    selector: 'app-share',
    template: `
    <div class="loader" role="status">
      <div class="bar" aria-hidden="true"><span></span><span></span><span></span></div>
      <p>{{ isSpanish ? 'Abriendo la división…' : 'Opening the split…' }}</p>
    </div>
  `,
    styles: `
    .loader { display: grid; place-content: center; justify-items: center; gap: 1rem; min-height: 80vh; font-weight: 600; }
    .bar { display: flex; gap: 4px; width: 9rem; height: 1.5rem; overflow: hidden; border-radius: 0.375rem; }
    .bar span { flex: 1; transform: skewX(-16deg); background: #a78bfa; animation: share 1.1s ease-in-out infinite alternate; }
    .bar span:first-child { margin-left: -0.4rem; }
    .bar span:nth-child(2) { background: #fcd34d; animation-delay: -0.4s; }
    .bar span:last-child { margin-right: -0.4rem; background: #6ee7b7; animation-delay: -0.8s; }
    @keyframes share { from { flex-grow: 1; } to { flex-grow: 2.6; } }
  `
})
export class ShareComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly shareService = inject(ShareService);
  private readonly persistenceService = inject(PersistenceService);
  private readonly languageService = inject(LanguageService);

  readonly isSpanish: boolean;

  constructor() {
    this.isSpanish = this.languageService.isSpanish;
  }

  ngOnInit(): void {
    // Los enlaces nuevos usan el fragmento; los ya enviados por WhatsApp usan query params.
    const fromFragment = this.shareService.parseFragment(this.route.snapshot.fragment);
    const data = fromFragment?.data ?? this.route.snapshot.queryParamMap.get('data');
    const version = fromFragment?.version ?? Number.parseInt(this.route.snapshot.queryParamMap.get('v') ?? '0', 10);
    const payload = data ? this.shareService.parseShareLink(data, version) : null;

    if (!payload) {
      // Enlace inválido, corrupto o de una versión vieja: no tocamos la sesión local del usuario.
      void this.router.navigate(['/app'], { queryParams: { shareError: 1 } });
      return;
    }

    // Quien toca un enlace espera ver lo que le mandaron, no un cartel sobre su propia sesión. Si ya tenía
    // datos propios (y no eran otra vista compartida), se respaldan para poder volver con un toque.
    const existingSession = this.persistenceService.loadState();
    const hasOwnSession = !!existingSession
      && !existingSession.isSharedView
      && (existingSession.people.length > 0 || existingSession.expenseItems.length > 0);

    if (hasOwnSession) {
      this.persistenceService.backupState();
    }

    this.persistenceService.saveState(this.shareService.buildImportedState(payload, this.languageService.current));
    void this.router.navigate(['/app']);
  }
}
