import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ModalDirective } from './modal.directive';

@Component({
  selector: 'app-modal-host',
  template: '<button id="trigger">Abrir</button>@if (open()) { <dialog appModal><button id="inside">Cerrar</button></dialog> }',
  imports: [ModalDirective]
})
class HostComponent {
  readonly open = signal(false);
}

describe('ModalDirective', () => {
  it('abre el diálogo con el foco adentro y al cerrarlo lo devuelve a donde estaba', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector('#trigger') as HTMLButtonElement;
    trigger.focus();

    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('dialog').open).toBeTrue();
    expect(document.activeElement?.id).toBe('inside');

    fixture.componentInstance.open.set(false);
    fixture.detectChanges();
    expect(document.activeElement).toBe(trigger);
  });
});
