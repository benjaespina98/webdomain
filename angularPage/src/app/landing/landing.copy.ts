import { LanguageCode } from '../services/language.service';

interface LandingCopy {
  title: string;
  subtitle: string;
  start: string;
  free: string;
  demoTitle: string;
  demoHint: string;
  demoPaid: string;
  demoChange: string;
  demoItems: { emoji: string; name: string; amount: number }[];
  messageTitle: string;
  messageBody: string;
  factsTitle: string;
  facts: { title: string; body: string }[];
  closing: string;
  made: string;
}

export const LANDING_COPY: Record<LanguageCode, LandingCopy> = {
  es: {
    title: 'Dividí los gastos sin hacer cuentas',
    subtitle: 'Anotá quién pagó qué en el asado, el viaje o la salida. dividimos? te dice quién le paga a quién.',
    start: 'Dividir gastos',
    free: 'Gratis y sin registro.',
    demoTitle: 'Probalo: ¿quién pagó?',
    demoHint: 'Tocá un nombre para cambiar quién pagó.',
    demoPaid: 'Pagó',
    demoChange: 'Cambiar quién pagó',
    demoItems: [
      { emoji: '🥩', name: 'Asado', amount: 45000 },
      { emoji: '⛽', name: 'Nafta', amount: 21000 },
      { emoji: '🍻', name: 'Bebidas', amount: 12000 }
    ],
    messageTitle: 'Al grupo le llega esto',
    messageBody: 'Un mensaje corto, con las transferencias y el alias de quien cobra. Quien quiera ver el detalle abre el enlace, sin instalar nada.',
    factsTitle: 'Lo que conviene saber',
    facts: [
      { title: 'Menos transferencias', body: 'Las deudas cruzadas se cancelan entre sí, así se hacen la menor cantidad de pagos posible.' },
      { title: 'Nadie paga de más', body: 'Cada gasto se divide entre todos, entre algunos o con un monto para cada uno.' },
      { title: 'Tus datos quedan en tu teléfono', body: 'No hay cuenta ni servidor que guarde los gastos. Solo contamos visitas, de forma anónima.' },
      { title: 'Anda sin señal', body: 'Después de la primera visita funciona sin conexión, y se puede instalar como una app.' },
      { title: 'También se dicta', body: 'Decí «Ana pagó 12500 de cena» y el gasto se completa solo, si tu navegador lo permite.' }
    ],
    closing: '¿Quién le debe a quién?',
    made: 'Hecho en Argentina'
  },
  en: {
    title: 'Split expenses without doing the math',
    subtitle: 'Note who paid for what on the BBQ, the trip or the night out. dividimos? tells you who pays whom.',
    start: 'Split expenses',
    free: 'Free, no sign-up.',
    demoTitle: 'Try it: who paid?',
    demoHint: 'Tap a name to change who paid.',
    demoPaid: 'Paid by',
    demoChange: 'Change who paid for',
    demoItems: [
      { emoji: '🥩', name: 'BBQ', amount: 90 },
      { emoji: '⛽', name: 'Fuel', amount: 39 },
      { emoji: '🍻', name: 'Drinks', amount: 27 }
    ],
    messageTitle: 'This is what the group gets',
    messageBody: 'A short message with the transfers and the alias of whoever collects. Anyone who wants the details opens the link, nothing to install.',
    factsTitle: 'Good to know',
    facts: [
      { title: 'Fewer transfers', body: 'Crossed debts cancel each other out, so you make as few payments as possible.' },
      { title: 'Nobody overpays', body: 'Split each expense between everyone, some people, or with an amount for each.' },
      { title: 'Your data stays on your phone', body: 'No account and no server storing your expenses. We only count visits, anonymously.' },
      { title: 'Works offline', body: 'After the first visit it works without a connection, and you can install it like an app.' },
      { title: 'You can dictate too', body: 'Say "Ana paid 120 for dinner" and the expense fills itself in, if your browser supports it.' }
    ],
    closing: 'Who owes whom?',
    made: 'Made in Argentina'
  }
};
