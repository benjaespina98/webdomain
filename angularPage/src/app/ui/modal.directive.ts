import { AfterViewInit, Directive, ElementRef, OnDestroy, inject } from '@angular/core';

/**
 * Abre un `<dialog>` como modal al renderizarse: el navegador atrapa el foco y bloquea lo que queda detrás.
 * El foco se devuelve a mano porque Angular saca el diálogo del DOM antes de `ngOnDestroy`, y ahí el
 * navegador ya no lo restaura.
 */
@Directive({ selector: 'dialog[appModal]' })
export class ModalDirective implements AfterViewInit, OnDestroy {
  private readonly dialog = inject<ElementRef<HTMLDialogElement>>(ElementRef).nativeElement;
  private readonly previousFocus = document.activeElement;

  ngAfterViewInit(): void {
    this.dialog.showModal();
  }

  ngOnDestroy(): void {
    this.dialog.close();
    if (this.previousFocus instanceof HTMLElement && this.previousFocus.isConnected) {
      this.previousFocus.focus({ preventScroll: true });
    }
  }
}
