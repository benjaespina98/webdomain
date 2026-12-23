import { Directive, ElementRef, HostListener, forwardRef, inject } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LanguageService } from '../services/language.service';
import { parseAmount } from '../utils/amount.util';

/**
 * Campo de monto: acepta punto o coma como los escriba la persona (ver `parseAmount`) y al salir del
 * campo muestra el número con separadores de miles, para confirmar qué se entendió.
 */
@Directive({
  selector: 'input[appMoney]',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => MoneyInputDirective), multi: true }]
})
export class MoneyInputDirective implements ControlValueAccessor {
  private readonly input = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private readonly languageService = inject(LanguageService);

  private value: number | null = null;
  private onChange: (value: number | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    this.input.type = 'text';
    this.input.inputMode = 'decimal';
    this.input.autocomplete = 'off';
    this.input.maxLength = 18;
  }

  @HostListener('input')
  handleInput(): void {
    const allowed = this.input.value.replace(/[^\d.,]/g, '');
    if (allowed !== this.input.value) {
      this.input.value = allowed;
    }
    this.value = parseAmount(allowed);
    this.onChange(this.value);
  }

  @HostListener('blur')
  handleBlur(): void {
    this.render();
    this.onTouched();
  }

  writeValue(value: number | null): void {
    this.value = value ?? null;
    this.render();
  }

  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.input.disabled = isDisabled;
  }

  private render(): void {
    this.input.value = this.value === null ? '' : this.languageService.formatNumber(this.value);
  }
}
