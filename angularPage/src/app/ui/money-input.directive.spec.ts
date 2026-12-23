import { Component } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { LanguageService } from '../services/language.service';
import { MoneyInputDirective } from './money-input.directive';

@Component({ selector: 'app-money-host', template: '<input appMoney [(ngModel)]="amount">', imports: [FormsModule, MoneyInputDirective] })
class HostComponent {
  amount: number | null = null;
}

describe('MoneyInputDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let input: HTMLInputElement;

  const type = (text: string): void => {
    input.value = text;
    input.dispatchEvent(new Event('input'));
  };

  beforeEach(fakeAsync(() => {
    TestBed.inject(LanguageService).set('es');
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    tick();
    input = fixture.nativeElement.querySelector('input');
  }));

  it('entiende el punto como separador de miles y lo muestra formateado al salir', () => {
    type('12.500');
    expect(fixture.componentInstance.amount).toBe(12500);

    type('12500,5');
    expect(fixture.componentInstance.amount).toBe(12500.5);
    input.dispatchEvent(new Event('blur'));
    expect(input.value).toBe('12.500,50');
  });

  it('descarta letras y queda en null al vaciarlo', () => {
    type('12a');
    expect(input.value).toBe('12');
    type('');
    expect(fixture.componentInstance.amount).toBeNull();
  });

  it('muestra el valor que llega desde el modelo', fakeAsync(() => {
    fixture.componentInstance.amount = 45000;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    tick();
    expect(input.value).toBe('45.000');
  }));
});
