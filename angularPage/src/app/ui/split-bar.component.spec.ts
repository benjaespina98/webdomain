import { TestBed } from '@angular/core/testing';
import { personColor } from '../utils/person-color.util';
import { SplitBarComponent } from './split-bar.component';

describe('SplitBarComponent', () => {
  it('le da a cada persona el color de su lugar en la lista, aunque los saldos vengan en otro orden', () => {
    const fixture = TestBed.createComponent(SplitBarComponent);
    fixture.componentRef.setInput('people', ['Ana', 'Bruno']);
    fixture.componentRef.setInput('label', 'Quién puso la plata');
    fixture.componentRef.setInput('balances', [
      { person: 'Bruno', totalPaid: 75, totalConsumed: 50, netBalance: 25 },
      { person: 'Ana', totalPaid: 25, totalConsumed: 50, netBalance: -25 }
    ]);
    fixture.detectChanges();

    const probe = document.createElement('i');
    const parts: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.part'));
    expect(parts.map((part) => part.style.backgroundColor)).toEqual([1, 0].map((index) => {
      probe.style.backgroundColor = personColor(index);
      return probe.style.backgroundColor;
    }));
    expect(fixture.nativeElement.getAttribute('aria-label')).toBe('Quién puso la plata: Bruno 75%, Ana 25%');
  });
});
