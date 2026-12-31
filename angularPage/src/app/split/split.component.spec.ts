import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { SplitComponent } from './split.component';
import { LanguageService } from '../services/language.service';
import { VoiceInputService } from '../services/voice-input.service';
import { PersistenceService } from '../services/persistence.service';

describe('SplitComponent', () => {
  let component: SplitComponent;
  let fixture: ComponentFixture<SplitComponent>;
  let languageService: LanguageService;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
    imports: [FormsModule, RouterTestingModule, SplitComponent]
});

    fixture = TestBed.createComponent(SplitComponent);
    component = fixture.componentInstance;
    languageService = TestBed.inject(LanguageService);
    languageService.set('es');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should build a WhatsApp summary with totals and suggested transfers', () => {
    component.people = ['Pepe', 'Juan', 'Ana'];
    component.expenseItems = [
      { id: 1, description: 'Cena', amount: 3000, paidBy: 'Pepe', participants: ['Pepe', 'Juan', 'Ana'] }
    ];

    const openSpy = spyOn(window, 'open').and.returnValue({ opener: null } as unknown as Window);
    component.shareWhatsApp();

    expect(openSpy).toHaveBeenCalledTimes(1);
    const message = decodeURIComponent((openSpy.calls.mostRecent().args[0] as string).split('text=')[1]);

    expect(message).toContain('🧾 *Cuentas claras*');
    expect(message).toContain('Cena · 3 personas');
    expect(message).toContain('Total $ 3.000');
    expect(message).toContain('• Ana → Pepe: $ 1.000');
    expect(message).toContain('• Juan → Pepe: $ 1.000');
    expect(message).toContain('👀 Detalle de cada gasto:');
    expect(message).toContain('/share#data=');
  });

  it('should copy a share link to the clipboard', async () => {
    component.people = ['juan', 'benja'];
    component.expenseItems = [
      { id: 1, description: 'Helado', amount: 100, paidBy: 'juan', participants: ['juan', 'benja'] }
    ];

    const writeTextSpy = jasmine.createSpy('writeText').and.returnValue(Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: writeTextSpy }, configurable: true });

    await component.copyShareLink();

    expect(writeTextSpy).toHaveBeenCalledTimes(1);
    expect(writeTextSpy.calls.mostRecent().args[0] as string).toContain('/share#data=');
  });

  it('should calculate transfers when only some participants share an expense', () => {
    component.people = ['juan', 'benja', 'lucho', 'ari'];
    component.expenseItems = [
      { id: 1, description: 'Helado', amount: 100, paidBy: 'ari', participants: ['benja', 'lucho'] }
    ];


    expect(component.totalExpense).toBe(100);
    expect(component.averageSpent).toBe(25);
    expect(component.results.length).toBe(2);
    expect(component.results).toContain(jasmine.objectContaining({ debtor: 'benja', creditor: 'ari', amount: 50 }));
    expect(component.results).toContain(jasmine.objectContaining({ debtor: 'lucho', creditor: 'ari', amount: 50 }));
  });

  it('should distribute cents consistently when the amount is not evenly divisible', () => {
    component.people = ['Ana', 'Beto', 'Caro'];
    component.expenseItems = [
      { id: 1, description: 'Taxi', amount: 10, paidBy: 'Ana', participants: ['Ana', 'Beto', 'Caro'] }
    ];


    expect(component.totalExpense).toBe(10);
    expect(component.results.length).toBe(2);
    expect(component.results).toContain(jasmine.objectContaining({ debtor: 'Beto', creditor: 'Ana', amount: 3.33 }));
    expect(component.results).toContain(jasmine.objectContaining({ debtor: 'Caro', creditor: 'Ana', amount: 3.33 }));
  });

  it('should keep shared expenses alive when a participant (not the payer) is removed', fakeAsync(() => {
    component.people = ['Ana', 'Beto', 'Caro'];
    component.expenseItems = [
      { id: 1, description: 'Cena', amount: 90, paidBy: 'Ana', participants: ['Ana', 'Beto', 'Caro'] }
    ];

    component.removePerson('Caro');
    tick(200); // fade-out (removeAnimationMs): recién ahí se agenda el timer del aviso
    tick(6000); // timer del aviso con "deshacer" (6000ms)

    expect(component.expenseItems.length).toBe(1);
    expect(component.expenseItems[0].participants).toEqual(['Ana', 'Beto']);
    expect(component.results).toContain(jasmine.objectContaining({ debtor: 'Beto', creditor: 'Ana', amount: 45 }));
  }));

  it('should drop expenses paid by a removed person', fakeAsync(() => {
    component.people = ['Ana', 'Beto'];
    component.expenseItems = [
      { id: 1, description: 'Cena', amount: 90, paidBy: 'Ana', participants: ['Ana', 'Beto'] }
    ];

    component.removePerson('Ana');
    tick(200); // fade-out (removeAnimationMs): recién ahí se agenda el timer del aviso
    tick(6000); // timer del aviso con "deshacer" (6000ms)

    expect(component.expenseItems.length).toBe(0);
    expect(component.results.length).toBe(0);
  }));

  it('should restore the previous state when undoing a deletion', fakeAsync(() => {
    component.people = ['Ana', 'Beto'];
    component.expenseItems = [
      { id: 1, description: 'Cena', amount: 90, paidBy: 'Ana', participants: ['Ana', 'Beto'] }
    ];
    component.nextExpenseId = 2;

    component.removeExpenseItem(1);
    tick(200); // fade-out (removeAnimationMs): recién ahí se agenda el timer del aviso
    tick(6000); // timer del aviso con "deshacer" (6000ms)
    expect(component.expenseItems.length).toBe(0);

    component.undoLastAction();
    expect(component.expenseItems.length).toBe(1);
    expect(component.expenseItems[0].description).toBe('Cena');

    tick(3000); // drena el timer del aviso final ("Cambio deshecho") para que fakeAsync no se queje
  }));

  it('al empezar a borrar retira el "Deshacer" de la acción anterior', fakeAsync(() => {
    const renameBeto = (name: string): void => {
      component.startPersonEdit(component.people[1]);
      component.personDraftName = name;
      component.savePersonEdit();
      expect(component.canUndoLastAction).toBeTrue();
    };
    component.people = ['Ana', 'Beto'];
    component.expenseItems = [{ id: 1, description: 'Cena', amount: 90, paidBy: 'Ana', participants: ['Ana', 'Beto'] }];

    renameBeto('Beto G');
    component.removeExpenseItem(1);
    expect(component.canUndoLastAction).toBeFalse();
    tick(500);

    // Una vez borrado, "Deshacer" revierte el borrado y nada más.
    expect(component.canUndoLastAction).toBeTrue();
    component.undoLastAction();
    expect(component.expenseItems.length).toBe(1);
    expect(component.people).toEqual(['Ana', 'Beto G']);

    renameBeto('Beto H');
    component.removePerson('Beto H');
    expect(component.canUndoLastAction).toBeFalse();
    flush();
  }));

  it('al agregar un gasto o una persona retira el "Deshacer" de la acción anterior', fakeAsync(() => {
    const removeCena = (): void => {
      component.expenseItems = [
        { id: 1, description: 'Cena', amount: 90, paidBy: 'Ana', participants: ['Ana', 'Beto'] }
      ];
      component.removeExpenseItem(1);
      tick(200);
      expect(component.canUndoLastAction).toBeTrue();
    };
    component.people = ['Ana', 'Beto'];

    removeCena();
    component.newExpenseDescription = 'Taxi';
    component.newExpenseAmount = 50;
    component.newExpensePaidBy = 'Beto';
    component.addExpenseItem();
    expect(component.expenseItems.map((item) => item.description)).toEqual(['Taxi']);
    expect(component.canUndoLastAction).toBeFalse();
    expect(component.uiNotice).toBe('');

    removeCena();
    component.newPersonName = 'Juan';
    component.addPerson();
    expect(component.people).toEqual(['Ana', 'Beto', 'Juan']);
    expect(component.canUndoLastAction).toBeFalse();
    flush();
  }));

  it('pide confirmación antes de borrar todo y permite deshacer', () => {
    component.people = ['Ana', 'Beto'];
    component.expenseItems = [
      { id: 1, description: 'Cena', amount: 100, paidBy: 'Ana', participants: ['Ana', 'Beto'] }
    ];

    component.clearAll();
    expect(component.pendingConfirm).not.toBeNull();
    expect(component.people.length).toBe(2);

    component.acceptConfirm();
    expect(component.people).toEqual([]);
    expect(component.expenseItems).toEqual([]);

    component.undoLastAction();
    expect(component.people).toEqual(['Ana', 'Beto']);
    expect(component.expenseItems.length).toBe(1);
  });

  it('empezar de cero también borra los alias, pero deshacer los devuelve', () => {
    component.people = ['Ana', 'Beto'];
    component.aliases = { Ana: 'ana.mp' };
    component.expenseItems = [
      { id: 1, description: 'Cena', amount: 100, paidBy: 'Ana', participants: ['Ana', 'Beto'] }
    ];

    component.clearAll();
    component.acceptConfirm();
    expect(component.aliases).toEqual({});

    component.newPersonName = 'Ana';
    component.addPerson();
    expect(component.aliasOf('Ana')).toBe('');

    component.undoLastAction();
    expect(component.aliasOf('Ana')).toBe('ana.mp');
  });

  it('en un celular, sumar un gasto no enfoca ningún campo (no abre el teclado)', () => {
    component.people = ['Ana', 'Beto'];
    fixture.detectChanges();
    const description = fixture.nativeElement.querySelector('.field-description input') as HTMLInputElement;
    description.focus();
    spyOn(window, 'matchMedia').and.returnValue({ matches: false } as MediaQueryList);

    component.newExpenseDescription = 'Cena';
    component.newExpenseAmount = 100;
    component.newExpensePaidBy = 'Ana';
    component.addExpenseItem();

    expect(component.expenseItems.length).toBe(1);
    expect(document.activeElement).not.toBe(description);
  });

  it('con mouse, sumar un gasto deja el cursor en la descripción para cargar el siguiente', () => {
    component.people = ['Ana', 'Beto'];
    fixture.detectChanges();
    const description = fixture.nativeElement.querySelector('.field-description input') as HTMLInputElement;
    spyOn(window, 'matchMedia').and.returnValue({ matches: true } as MediaQueryList);

    component.newExpenseDescription = 'Cena';
    component.newExpenseAmount = 100;
    component.newExpensePaidBy = 'Ana';
    component.addExpenseItem();

    expect(document.activeElement).toBe(description);
  });

  it('"Volver a mi sesión" restaura la sesión respaldada al abrir un enlace compartido', () => {
    component.people = ['Ana'];
    component.isSharedView = true;
    component.canRestoreOwnSession = true;
    const backup = TestBed.inject(PersistenceService);
    spyOn(backup, 'takeBackup').and.returnValue({
      schemaVersion: 2, people: ['Mi', 'Grupo'], expenseItems: [], newPersonName: '', newExpenseDescription: '',
      newExpenseAmount: null, newExpensePaidBy: '', splitMode: 'all', selectedParticipants: ['Mi', 'Grupo'],
      nextExpenseId: 1, currentLanguage: 'es', isSharedView: true, currency: '$'
    });

    component.restoreOwnSession();

    expect(component.people).toEqual(['Mi', 'Grupo']);
    expect(component.isSharedView).toBeFalse();
    expect(component.canRestoreOwnSession).toBeFalse();
  });

  it('sugiere la categoría por palabras completas al escribir la descripción', () => {
    component.onDescriptionChange('Uber al aeropuerto');
    expect(component.selectedCategory).toBe('transport');

    component.onDescriptionChange('Barrio norte');
    expect(component.selectedCategory).toBe('transport');

    component.onDescriptionChange('Hamburguesas');
    expect(component.selectedCategory).toBe('food');
    expect(component.getExpenseEmoji({ description: 'Hamburguesas', category: 'food' })).toBe('🍔');
  });

  it('guarda el alias opcional que se escribe al agregar una persona', () => {
    component.newPersonName = 'Ana';
    component.newPersonAlias = '  ana.mp ';
    component.addPerson();

    component.newPersonName = 'Beto';
    component.addPerson();

    expect(component.aliasOf('Ana')).toBe('ana.mp');
    expect(component.aliasOf('Beto')).toBe('');
    expect(component.newPersonAlias).toBe('');
  });

  it('por WhatsApp solo manda el alias de quienes cobran', () => {
    component.people = ['Ana', 'Beto', 'Caro'];
    component.aliases = { Ana: 'ana.mp', Beto: 'beto.cbu', Caro: 'caro.uala' };
    component.expenseItems = [
      { id: 1, description: 'Cena', amount: 300, paidBy: 'Ana', participants: ['Ana', 'Beto', 'Caro'] }
    ];

    const openSpy = spyOn(window, 'open').and.returnValue({ opener: null } as unknown as Window);
    component.shareWhatsApp();
    const message = decodeURIComponent((openSpy.calls.mostRecent().args[0] as string).split('text=')[1]);

    expect(message).toContain('ana.mp');
    expect(message).not.toContain('beto.cbu');
    expect(message).not.toContain('caro.uala');
  });

  it('tras "Editar una copia" se puede volver a la sesión propia, con confirmación', () => {
    const persistence = TestBed.inject(PersistenceService);
    spyOn(persistence, 'takeBackup').and.returnValue({
      schemaVersion: 2, people: ['Original'], expenseItems: [], newPersonName: '', newExpenseDescription: '',
      newExpenseAmount: null, newExpensePaidBy: '', splitMode: 'all', selectedParticipants: ['Original'],
      nextExpenseId: 1, currentLanguage: 'es', isSharedView: false
    });
    component.canRestoreOwnSession = true;
    component.people = ['Copia'];
    component.isSharedView = true;

    component.importAndEdit();

    expect(component.canRestoreOwnSession).toBeTrue();
    component.restoreOwnSession();
    expect(component.people).toEqual(['Copia']);
    component.acceptConfirm();
    expect(component.people).toEqual(['Original']);
  });

  describe('primer uso', () => {
    const page = (): HTMLElement => fixture.nativeElement;
    const refresh = (): void => {
      fixture.componentRef.changeDetectorRef.markForCheck();
      fixture.detectChanges();
    };

    it('orienta mientras falta gente y se calla cuando ya se puede dividir', () => {
      expect(page().querySelector('.people-hint')?.textContent).toContain('Agregá a quienes comparten gastos');
      component.people = ['Ana'];
      refresh();
      expect(page().querySelector('.people-hint')?.textContent).toContain('otra persona');
      component.people = ['Ana', 'Beto'];
      refresh();
      expect(page().querySelector('.people-hint')).toBeNull();
    });

    it('carga el ejemplo con su cuenta resuelta, lo borra y permite deshacer', () => {
      page().querySelector<HTMLElement>('.example-load')!.click();
      refresh();
      expect(component.results).toEqual([
        { debtor: 'Caro', creditor: 'Ana', amount: 14000 },
        { debtor: 'Beto', creditor: 'Ana', amount: 2000 }
      ]);
      expect(page().querySelector('.example-load')).toBeNull();

      page().querySelector<HTMLElement>('.example-clear')!.click();
      refresh();
      expect(component.hasData).toBeFalse();
      expect(component.pendingConfirm).toBeNull();
      expect(page().querySelector('.example-load')).not.toBeNull();

      component.undoLastAction();
      expect(component.isExampleLoaded).toBeTrue();
    });

    it('deja de ser un ejemplo apenas se cambia algo', () => {
      component.loadExample();
      component.aliases = { Ana: 'ana.mp' };
      expect(component.isExampleLoaded).toBeFalse();
      component.aliases = {};
      expect(component.isExampleLoaded).toBeTrue();
      component.people = [...component.people, 'Dani'];
      expect(component.isExampleLoaded).toBeFalse();
    });

    it('sigue reconociendo el ejemplo al cambiar de idioma', () => {
      component.loadExample();
      component.setLanguage('en');
      expect(component.isExampleLoaded).toBeTrue();
    });

    it('nunca pisa datos cargados', () => {
      component.people = ['Vale'];
      component.loadExample();
      expect(component.people).toEqual(['Vale']);
    });
  });

  it('muestra los montos sin centavos cuando son enteros', () => {
    expect(component.formatCurrency(15000)).toBe('$ 15.000');
    expect(component.formatCurrency(-3000)).toBe('-$ 3.000');
    expect(component.formatCurrency(33.3)).toBe('$ 33,30');
    expect(component.formatCurrency(0)).toBe('$ 0');
    component.setLanguage('en');
    expect(component.formatCurrency(1200)).toBe('US$ 1,200');
  });

  describe('idioma al volver a abrir la app', () => {
    /** Arranca la app de nuevo, como una recarga: servicios nuevos y el mismo localStorage. */
    const reopen = (): SplitComponent => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({ imports: [FormsModule, RouterTestingModule, SplitComponent] });
      const reopened = TestBed.createComponent(SplitComponent);
      reopened.detectChanges();
      TestBed.tick();
      return reopened.componentInstance;
    };

    it('quien entra con el navegador en inglés sigue en inglés al recargar', () => {
      localStorage.clear();
      spyOnProperty(navigator, 'languages').and.returnValue(['en-US']);

      const first = reopen();
      expect(first.currentLanguage).toBe('en');
      first.people = ['Ana'];
      TestBed.tick();

      const second = reopen();
      expect(second.people).toEqual(['Ana']);
      expect(second.currentLanguage).toBe('en');
    });

    it('respeta el idioma elegido en la landing aunque la sesión se haya guardado en otro', () => {
      component.people = ['Ana'];
      TestBed.tick();
      languageService.set('en'); // es lo que hace la landing

      expect(reopen().currentLanguage).toBe('en');
    });
  });

  describe('moneda según el idioma', () => {
    beforeEach(() => {
      languageService.set('es');
      component.currency = '$';
      component.expenseItems = [];
    });

    afterEach(() => languageService.set('es'));

    it('pasa a dólares al cambiar a inglés y vuelve a pesos al volver a español', () => {
      component.setLanguage('en');
      expect(component.currency).toBe('US$');

      component.setLanguage('es');
      expect(component.currency).toBe('$');
    });

    it('no pisa una moneda elegida a mano', () => {
      component.currency = '€';

      component.setLanguage('en');

      expect(component.currency).toBe('€');
    });

    it('no cambia la moneda si ya hay gastos cargados (los montos dejarían de significar lo mismo)', () => {
      component.people = ['Ana'];
      component.expenseItems = [{ id: 1, description: 'Cena', amount: 100, paidBy: 'Ana', participants: ['Ana'] }];

      component.setLanguage('en');

      expect(component.currency).toBe('$');
    });

    it('el selector de moneda tiene un nombre para cada opción', () => {
      expect(component.currencyOptions.map((option) => component.currencyName(option))).toEqual(['Pesos', 'Dólares', 'Euros']);
    });
  });

  describe('editar persona, alias y montos personalizados', () => {
    beforeEach(() => {
      component.people = ['Ana', 'Beto', 'Caro'];
      component.expenseItems = [
        { id: 1, description: 'Cena', amount: 90, paidBy: 'Ana', participants: ['Ana', 'Beto', 'Caro'] },
        { id: 2, description: 'Vino', amount: 100, paidBy: 'Beto', participants: ['Beto', 'Caro'], shares: { Beto: 40, Caro: 60 } }
      ];
    });

    it('renombra a la persona en gastos, pagador y montos, y se puede deshacer', () => {
      component.startPersonEdit('Beto');
      component.personDraftName = 'Beto G';
      component.savePersonEdit();

      expect(component.people).toEqual(['Ana', 'Beto G', 'Caro']);
      expect(component.expenseItems[1].paidBy).toBe('Beto G');
      expect(component.expenseItems[1].participants).toEqual(['Beto G', 'Caro']);
      expect(component.expenseItems[1].shares).toEqual({ 'Beto G': 40, Caro: 60 });

      component.undoLastAction();
      expect(component.people).toEqual(['Ana', 'Beto', 'Caro']);
      expect(component.expenseItems[1].shares).toEqual({ Beto: 40, Caro: 60 });
    });

    it('no permite renombrar a un nombre que ya existe', () => {
      component.startPersonEdit('Beto');
      component.personDraftName = 'caro';
      component.savePersonEdit();

      expect(component.people).toEqual(['Ana', 'Beto', 'Caro']);
      expect(component.editingPerson).toBe('Beto');
    });

    it('guarda el alias, lo acompaña al renombrar y lo borra al quitar a la persona', fakeAsync(() => {
      component.startPersonEdit('Ana');
      component.personDraftAlias = 'ana.mp';
      component.savePersonEdit();
      expect(component.aliasOf('Ana')).toBe('ana.mp');

      component.startPersonEdit('Ana');
      component.personDraftName = 'Anita';
      component.savePersonEdit();
      expect(component.aliasOf('Anita')).toBe('ana.mp');
      expect(component.aliasOf('Ana')).toBe('');

      component.removePerson('Anita');
      flush();
      expect(component.aliasOf('Anita')).toBe('');
    }));

    it('el mensaje de WhatsApp incluye el alias de quien cobra', () => {
      component.aliases = { Ana: 'ana.mp' };
      const openSpy = spyOn(window, 'open').and.returnValue({ opener: null } as unknown as Window);

      component.shareWhatsApp();

      const message = decodeURIComponent((openSpy.calls.mostRecent().args[0] as string).split('text=')[1]);
      expect(message).toContain('💳 Alias Ana: *ana.mp*');
    });

    it('valida que los montos personalizados sumen el total', () => {
      component.newExpenseAmount = 100;
      component.setSplitMode('amounts');
      component.setShare('Ana', 30);
      component.setShare('Beto', 50);

      expect(component.sharesAreValid()).toBeFalse();
      expect(component.sharesStatus().text).toContain('Faltan');

      component.setShare('Caro', 20);
      expect(component.sharesAreValid()).toBeTrue();
      expect(component.sharesStatus().ok).toBeTrue();

      component.setShare('Caro', 30);
      expect(component.sharesStatus().text).toContain('Te pasaste');
    });

    it('repartir parejo cierra al centavo y se puede guardar el gasto con montos', () => {
      component.newExpenseDescription = 'Taxi';
      component.newExpenseAmount = 100;
      component.newExpensePaidBy = 'Ana';
      component.setSplitMode('amounts');
      component.fillSharesEqually();

      expect(component.sharesAreValid()).toBeTrue();
      component.addExpenseItem();

      const saved = component.expenseItems[component.expenseItems.length - 1];
      expect(saved.shares).toEqual({ Ana: 33.34, Beto: 33.33, Caro: 33.33 });
    });

    it('al quitar a alguien de un gasto con montos, ese gasto se reparte en partes iguales entre quienes quedan', fakeAsync(() => {
      component.removePerson('Caro');
      flush();

      const wine = component.expenseItems.find((item) => item.id === 2)!;
      expect(wine.participants).toEqual(['Beto']);
      expect(wine.shares).toBeUndefined();
    }));
  });
});

describe('VoiceInputService.parseExpense', () => {
  let service: VoiceInputService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(VoiceInputService);
  });

  it('should extract payer, amount and description from a Spanish phrase', () => {
    const parsed = service.parseExpense('Ana pagó 12500 de cena', ['Ana', 'Bruno'], 'es');

    expect(parsed.paidBy).toBe('Ana');
    expect(parsed.amount).toBe(12500);
    expect(parsed.description.toLowerCase()).toBe('cena');
  });

  it('should understand thousands spoken as "mil"', () => {
    const parsed = service.parseExpense('nafta 8 mil pagó Luca', ['Luca'], 'es');

    expect(parsed.amount).toBe(8000);
    expect(parsed.paidBy).toBe('Luca');
  });

  it('should read the participants that follow "entre"', () => {
    const parsed = service.parseExpense('pizza 4500 pagó Ana entre Bruno y Luca', ['Ana', 'Bruno', 'Luca'], 'es');

    expect(parsed.amount).toBe(4500);
    expect(parsed.participants).toEqual(['Ana', 'Bruno', 'Luca']);
  });

  it('should parse an English phrase', () => {
    const parsed = service.parseExpense('Ana paid 120.50 for dinner', ['Ana', 'Bruno'], 'en');

    expect(parsed.paidBy).toBe('Ana');
    expect(parsed.amount).toBe(120.5);
    expect(parsed.description.toLowerCase()).toBe('dinner');
  });

  it('keeps accents and ñ in the description', () => {
    const parsed = service.parseExpense('Café en lo de Peña 3500.', ['Ana'], 'es');

    expect(parsed.description).toBe('Café lo peña');
    expect(parsed.amount).toBe(3500);
  });

  it('should take the money and not the quantity', () => {
    expect(service.parseExpense('2 pizzas 8000 pagué yo', [], 'es').amount).toBe(8000);
    expect(service.parseExpense('3 entradas a 500 pesos', [], 'es').amount).toBe(500);
    expect(service.parseExpense('2 pizzas 8000', [], 'es').description).toBe('2 pizzas');
  });

  it('should understand "12 mil 500", "lucas" and "mil" alone', () => {
    expect(service.parseExpense('super 12 mil 500', [], 'es').amount).toBe(12500);
    expect(service.parseExpense('nafta 5 lucas', [], 'es').amount).toBe(5000);
    expect(service.parseExpense('hielo mil pesos', [], 'es').amount).toBe(1000);
  });

  it('should split between everyone with "entre todos"', () => {
    const parsed = service.parseExpense('pagué 9000 de asado entre todos', ['Ana', 'Juan Pablo'], 'es');

    expect(parsed.participants).toEqual(['Ana', 'Juan Pablo']);
    expect(parsed.description).toBe('Asado');
  });

  it('should return nothing usable when there is no amount or description', () => {
    const parsed = service.parseExpense('Ana', ['Ana'], 'es');

    expect(parsed.amount).toBeNull();
    expect(parsed.description).toBe('');
  });
});
