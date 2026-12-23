import { LanguageCode } from '../services/language.service';

export interface TranslationMap {
  peopleTitle: string;
  personPlaceholder: string;
  addPerson: string;
  addButton: string;
  removePerson: string;
  expenseTitle: string;
  expensePlaceholder: string;
  amountPlaceholder: string;
  selectPlaceholder: string;
  splitBetween: string;
  splitModeAll: string;
  splitModeCustom: string;
  selectAll: string;
  selectNone: string;
  payerNotIncluded: string;
  splitModeAmounts: string;
  amountsMissing: string;
  amountsOver: string;
  amountsOk: string;
  splitEvenly: string;
  shareOf: string;
  amountsMismatch: string;
  editPerson: string;
  personNameLabel: string;
  aliasLabel: string;
  aliasPlaceholder: string;
  aliasHint: string;
  savePerson: string;
  personUpdated: string;
  addExpense: string;
  saveChanges: string;
  cancel: string;
  edit: string;
  remove: string;
  expensesTitle: string;
  editingExpense: string;
  everyone: string;
  paidByShort: string;
  resultsTitle: string;
  totalSpent: string;
  perPerson: string;
  allSettled: string;
  settlementsTitle: string;
  startOver: string;
  aboutLink: string;
  coffeeLink: string;
  currencyAria: string;
  currencyPesos: string;
  currencyDollars: string;
  currencyEuros: string;
  copyLink: string;
  copied: string;
  clipboardUnavailable: string;
  shareWhatsapp: string;
  noExpensesToShare: string;
  shareTotal: string;
  shareAllSettled: string;
  shareGeneratedWith: string;
  shareLinkHint: string;
  sharePays: string;
  peopleWord: string;
  andWord: string;
  shareTitle: string;
  shareAlias: string;
  shareSignature: string;
  shareLinkError: string;
  enterValidName: string;
  personAlreadyExists: string;
  enterExpenseDescription: string;
  enterValidAmount: string;
  selectWhoPaid: string;
  addParticipantsToSplit: string;
  personRemoved: string;
  expenseRemoved: string;
  expenseEdited: string;
  allCleared: string;
  nothingToClear: string;
  undo: string;
  undoApplied: string;
  dismissNotice: string;
  confirmTitle: string;
  confirmClearAll: string;
  confirmClear: string;
  backToMySession: string;
  ownSessionRestored: string;
  savedSessionBanner: string;
  confirmRestoreSession: string;
  languageAria: string;
  homeAria: string;
  sharedViewBanner: string;
  importAndEdit: string;
  staleSessionBanner: string;
  staleSessionContinue: string;
  staleSessionDiscard: string;
  voiceStart: string;
  voiceListening: string;
  voiceHint: string;
  voiceNotUnderstood: string;
  voiceDenied: string;
  voiceError: string;
  voiceFilled: string;
  peopleFirst: string;
  personBalancesTitle: string;
  paidTotal: string;
  consumedTotal: string;
  downloadImage: string;
  categoryTitle: string;
  imageDownloaded: string;
  appHeading: string;
  expenseNameLabel: string;
  peopleHint: string;
  peopleEmptyHint: string;
  addAliasToggle: string;
  perPersonShort: string;
  whoPutMoney: string;
  pays: string;
  copyAlias: string;
  aliasCopied: string;
  aliasCopyFailed: string;
  addAliasFor: string;
  emptyResultsPeople: string;
  emptyResultsExpenses: string;
  balanceReceives: string;
  balanceOwes: string;
  balanceEven: string;
  seeResults: string;
}

/** Textos de la interfaz por idioma. Para agregar un texto: sumarlo a `TranslationMap` y a ambos idiomas. */
export const TRANSLATIONS: Record<LanguageCode, TranslationMap> = {
  es: {
    peopleTitle: '¿Quiénes son?',
    personPlaceholder: 'Nombre',
    addPerson: 'Agregar persona',
    addButton: 'Agregar',
    removePerson: 'Quitar a',
    expenseTitle: '¿Qué pagaron?',
    expensePlaceholder: 'Cena, nafta, Uber…',
    amountPlaceholder: 'Monto',
    selectPlaceholder: '¿Quién pagó?',
    splitBetween: '¿Cómo se divide?',
    splitModeAll: 'Entre todos',
    splitModeCustom: 'Entre algunos',
    selectAll: 'Marcar todos',
    selectNone: 'Desmarcar todos',
    payerNotIncluded: 'pagó pero no entra en el reparto',
    splitModeAmounts: 'Por montos',
    amountsMissing: 'Faltan',
    amountsOver: 'Te pasaste por',
    amountsOk: 'El total cierra',
    splitEvenly: 'Repartir parejo',
    shareOf: 'Monto de',
    amountsMismatch: 'Los montos tienen que sumar el total',
    editPerson: 'Editar a',
    personNameLabel: 'Nombre',
    aliasLabel: 'Alias o CBU (opcional)',
    aliasPlaceholder: 'Ej: ana.mp',
    aliasHint: 'Se ve en los resultados y en WhatsApp. No viaja en el enlace.',
    savePerson: 'Guardar',
    personUpdated: 'Datos actualizados',
    addExpense: 'Sumar gasto',
    saveChanges: 'Guardar',
    cancel: 'Cancelar',
    edit: 'Editar',
    remove: 'Eliminar',
    expensesTitle: 'Gastos',
    editingExpense: 'Editar gasto',
    everyone: 'Todos',
    paidByShort: 'Pagó',
    resultsTitle: 'Resultados',
    totalSpent: 'Gasto total',
    perPerson: 'Promedio por persona',
    allSettled: 'Están a mano: nadie le debe nada a nadie.',
    settlementsTitle: 'Quién le paga a quién',
    startOver: 'Empezar de cero',
    aboutLink: '¿Qué es dividimos?',
    coffeeLink: 'Invitame un café',
    currencyAria: 'Elegir moneda',
    currencyPesos: 'Pesos',
    currencyDollars: 'Dólares',
    currencyEuros: 'Euros',
    copyLink: 'Copiar enlace',
    copied: 'Copiado',
    clipboardUnavailable: 'No se pudo copiar. Copiá el enlace manualmente.',
    shareWhatsapp: 'Mandar por WhatsApp',
    noExpensesToShare: 'No hay gastos para compartir',
    shareTotal: 'Total',
    shareAllSettled: 'Todo saldado 🎉',
    shareGeneratedWith: 'Hecho con dividimos? 🤙',
    shareLinkHint: '👀 Detalle de cada gasto:',
    sharePays: 'le paga',
    peopleWord: 'personas',
    andWord: 'y',
    shareTitle: 'Cuentas claras',
    shareAlias: 'Alias',
    shareSignature: 'dividimos? · dividí gastos gratis, sin registro',
    shareLinkError: 'Ese enlace no es válido o es de una versión anterior',
    enterValidName: 'Escribí un nombre',
    personAlreadyExists: 'Esa persona ya está en la lista',
    enterExpenseDescription: 'Escribí en qué se gastó',
    enterValidAmount: 'Escribí cuánto salió',
    selectWhoPaid: 'Elegí quién pagó',
    addParticipantsToSplit: 'Elegí al menos una persona',
    personRemoved: 'Persona eliminada',
    expenseRemoved: 'Gasto eliminado',
    expenseEdited: 'Gasto modificado',
    allCleared: 'Listo, arrancás de cero',
    nothingToClear: 'Todavía no hay nada cargado',
    undo: 'Deshacer',
    undoApplied: 'Cambio deshecho',
    dismissNotice: 'Cerrar aviso',
    confirmTitle: '¿Empezar de cero?',
    confirmClearAll: 'Se borran las personas, los gastos y los alias cargados. Podés deshacerlo enseguida.',
    confirmClear: 'Sí, empezar de cero',
    backToMySession: 'Volver a mi sesión',
    ownSessionRestored: 'Volviste a tu sesión',
    savedSessionBanner: 'Tu sesión anterior sigue guardada.',
    confirmRestoreSession: 'Volver a tu sesión reemplaza la división que estás viendo.',
    languageAria: 'Cambiar idioma',
    homeAria: 'Ir al inicio',
    sharedViewBanner: 'Te compartieron esta división.',
    importAndEdit: 'Editar una copia',
    staleSessionBanner: 'Esta división es de hace {{days}} días. ¿Seguís con ella?',
    staleSessionContinue: 'Seguir',
    staleSessionDiscard: 'Empezar de cero',
    voiceStart: 'Dictar gasto',
    voiceListening: 'Escuchando…',
    voiceHint: 'Probá: «Ana pagó 12500 de cena»',
    voiceNotUnderstood: 'No entendí el gasto. Probá: «Ana pagó 12500 de cena»',
    voiceDenied: 'Necesito permiso del micrófono para dictar',
    voiceError: 'No se pudo usar el micrófono',
    voiceFilled: 'Listo, revisá y confirmá',
    peopleFirst: 'Sumá personas antes de dictar',
    personBalancesTitle: 'Cómo quedó cada uno',
    paidTotal: 'Puso',
    consumedTotal: 'le tocaba',
    downloadImage: 'Bajar imagen',
    categoryTitle: 'Categoría',
    imageDownloaded: 'Imagen descargada',
    appHeading: 'Dividir gastos',
    expenseNameLabel: 'Gasto',
    peopleHint: 'Tocá un nombre para cambiarlo, quitarlo o sumarle un alias.',
    peopleEmptyHint: 'Sumá a todos los que comparten gastos, también a vos.',
    addAliasToggle: 'Sumar con alias o CBU',
    perPersonShort: 'por persona',
    whoPutMoney: 'Quién puso la plata',
    pays: 'le paga a',
    copyAlias: 'Copiar alias',
    aliasCopied: 'Alias copiado',
    aliasCopyFailed: 'No se pudo copiar el alias',
    addAliasFor: 'Agregar alias de',
    emptyResultsPeople: 'Sumá a la gente y anotá quién pagó qué. Las transferencias aparecen acá, solas.',
    emptyResultsExpenses: 'Falta el primer gasto. Con uno solo ya se puede calcular.',
    balanceReceives: 'Recibe',
    balanceOwes: 'Paga',
    balanceEven: 'A mano',
    seeResults: 'Ver quién paga'
  },
  en: {
    peopleTitle: 'Who’s in?',
    personPlaceholder: 'Name',
    addPerson: 'Add person',
    addButton: 'Add',
    removePerson: 'Remove',
    expenseTitle: 'What did you pay for?',
    expensePlaceholder: 'Dinner, fuel, Uber…',
    amountPlaceholder: 'Amount',
    selectPlaceholder: 'Who paid?',
    splitBetween: 'How is it split?',
    splitModeAll: 'Everyone',
    splitModeCustom: 'Some people',
    selectAll: 'Select all',
    selectNone: 'Clear all',
    payerNotIncluded: 'paid but is not part of the split',
    splitModeAmounts: 'By amount',
    amountsMissing: 'Missing',
    amountsOver: 'Over by',
    amountsOk: 'The total adds up',
    splitEvenly: 'Split evenly',
    shareOf: 'Amount for',
    amountsMismatch: 'Amounts must add up to the total',
    editPerson: 'Edit',
    personNameLabel: 'Name',
    aliasLabel: 'Alias or bank ID (optional)',
    aliasPlaceholder: 'E.g. ana.mp',
    aliasHint: 'Shown in the results and on WhatsApp. Not included in the link.',
    savePerson: 'Save',
    personUpdated: 'Details updated',
    addExpense: 'Add expense',
    saveChanges: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    remove: 'Delete',
    expensesTitle: 'Expenses',
    editingExpense: 'Edit expense',
    everyone: 'Everyone',
    paidByShort: 'Paid by',
    resultsTitle: 'Results',
    totalSpent: 'Total spent',
    perPerson: 'Average per person',
    allSettled: 'You’re even: nobody owes anything.',
    settlementsTitle: 'Who pays whom',
    startOver: 'Start over',
    aboutLink: 'What is dividimos?',
    coffeeLink: 'Buy me a coffee',
    currencyAria: 'Choose currency',
    currencyPesos: 'Pesos',
    currencyDollars: 'Dollars',
    currencyEuros: 'Euros',
    copyLink: 'Copy link',
    copied: 'Copied',
    clipboardUnavailable: 'Could not copy. Please copy the link manually.',
    shareWhatsapp: 'Send on WhatsApp',
    noExpensesToShare: 'There are no expenses to share',
    shareTotal: 'Total',
    shareAllSettled: 'All settled 🎉',
    shareGeneratedWith: 'Made with dividimos? 🤙',
    shareLinkHint: '👀 Every expense, itemized:',
    sharePays: 'pays',
    peopleWord: 'people',
    andWord: 'and',
    shareTitle: 'Accounts settled',
    shareAlias: 'Alias',
    shareSignature: 'dividimos? · split expenses for free, no sign-up',
    shareLinkError: 'That link is invalid or from an older version',
    enterValidName: 'Type a name',
    personAlreadyExists: 'That person is already on the list',
    enterExpenseDescription: 'Say what it was for',
    enterValidAmount: 'Enter how much it cost',
    selectWhoPaid: 'Choose who paid',
    addParticipantsToSplit: 'Pick at least one person',
    personRemoved: 'Person removed',
    expenseRemoved: 'Expense deleted',
    expenseEdited: 'Expense updated',
    allCleared: 'Done, fresh start',
    nothingToClear: 'Nothing has been added yet',
    undo: 'Undo',
    undoApplied: 'Change undone',
    dismissNotice: 'Dismiss',
    confirmTitle: 'Start over?',
    confirmClearAll: 'People, expenses and aliases will be deleted. You can undo it right after.',
    confirmClear: 'Yes, start over',
    backToMySession: 'Back to my session',
    ownSessionRestored: 'Back to your session',
    savedSessionBanner: 'Your previous session is still saved.',
    confirmRestoreSession: 'Going back to your session replaces the split you are viewing.',
    languageAria: 'Change language',
    homeAria: 'Go to home',
    sharedViewBanner: 'Someone shared this split with you.',
    importAndEdit: 'Edit a copy',
    staleSessionBanner: 'This split is from {{days}} days ago. Keep going?',
    staleSessionContinue: 'Keep going',
    staleSessionDiscard: 'Start over',
    voiceStart: 'Dictate expense',
    voiceListening: 'Listening…',
    voiceHint: 'Try: "Ana paid 120 for dinner"',
    voiceNotUnderstood: 'I did not catch the expense. Try: "Ana paid 120 for dinner"',
    voiceDenied: 'I need microphone permission to dictate',
    voiceError: 'Could not use the microphone',
    voiceFilled: 'Done, review and confirm',
    peopleFirst: 'Add people before dictating',
    personBalancesTitle: 'Where everyone stands',
    paidTotal: 'Paid',
    consumedTotal: 'share was',
    downloadImage: 'Save image',
    categoryTitle: 'Category',
    imageDownloaded: 'Image downloaded',
    appHeading: 'Split expenses',
    expenseNameLabel: 'Expense',
    peopleHint: 'Tap a name to change it, remove it or add an alias.',
    peopleEmptyHint: 'Add everyone who shares expenses, including yourself.',
    addAliasToggle: 'Add with a payment alias',
    perPersonShort: 'per person',
    whoPutMoney: 'Who put in the money',
    pays: 'pays',
    copyAlias: 'Copy alias',
    aliasCopied: 'Alias copied',
    aliasCopyFailed: 'Could not copy the alias',
    addAliasFor: 'Add alias for',
    emptyResultsPeople: 'Add people and note who paid for what. The transfers show up here on their own.',
    emptyResultsExpenses: 'Add your first expense. One is enough to work it out.',
    balanceReceives: 'Gets',
    balanceOwes: 'Pays',
    balanceEven: 'Even',
    seeResults: 'See who pays'
  }
};
