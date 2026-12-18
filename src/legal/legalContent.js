// Textos de la política de privacidad y los términos y condiciones.
// Si cambia algo de lo que hace la app con los datos (un servicio nuevo, analíticas, etc.),
// hay que actualizar estos textos y la fecha.

export const LEGAL_UPDATED = '2026-12-18';
export const CONTACT_EMAIL = 'maurogonzalez97@hotmail.com';

export const PRIVACY = {
  es: [
    {
      heading: 'Quiénes somos',
      paragraphs: [
        'Moneyito es una app de finanzas personales desarrollada por Mauro González (en adelante, "nosotros"). Esta política explica qué datos usa la app, para qué y qué podés hacer con ellos.',
        'Para cualquier consulta sobre tus datos escribinos a {email}.',
      ],
    },
    {
      heading: 'Qué datos usamos',
      list: [
        'Tu correo electrónico y tu contraseña, para crear tu cuenta e iniciar sesión. La contraseña la gestiona Firebase Authentication (Google) y nosotros nunca la vemos.',
        'Tu nombre para mostrar y el avatar que elijas, si los cargás (son opcionales).',
        'Tus preferencias: país, moneda, idioma y tema de la app.',
        'La información financiera que cargás vos: ingresos, gastos, gastos recurrentes, deudas, activos, objetivos de ahorro y presupuestos.',
        'Si te suscribís a Premium: el estado de tu suscripción y el historial de compras que nos informa Google Play (o App Store). Nunca recibimos los datos de tu tarjeta ni de tu medio de pago.',
      ],
    },
    {
      heading: 'Para qué los usamos',
      paragraphs: [
        'Usamos tus datos solamente para que la app funcione: guardar y mostrarte tus movimientos, calcular tus resúmenes, gráficos, presupuestos y planes de pago, sincronizar tu cuenta entre dispositivos y saber si tenés Premium activo.',
        'No vendemos tus datos, no los usamos para publicidad y la app no tiene anuncios ni herramientas de analítica o rastreo.',
      ],
    },
    {
      heading: 'Con quién se comparten',
      paragraphs: ['Para funcionar, la app usa estos proveedores, que procesan datos en nuestro nombre:'],
      list: [
        'Google Firebase (Authentication y Cloud Firestore): guarda tu cuenta y tus datos.',
        'RevenueCat: gestiona las suscripciones Premium. Recibe un identificador interno de tu cuenta (no tu correo ni tu nombre) y la información de compra de la tienda.',
        'Google Play y App Store: procesan los pagos de Premium según sus propias políticas.',
        'Vercel: aloja la versión web de la app.',
        'DiceBear: genera las imágenes de los avatares. Solo recibe el estilo y un texto de ejemplo, no datos tuyos.',
        'DolarApi y ExchangeRate-API: dan las cotizaciones de monedas. Solo se les pide la cotización, sin ningún dato tuyo.',
      ],
    },
    {
      heading: 'Datos en tu dispositivo',
      paragraphs: [
        'La app guarda una copia de tus datos en el dispositivo para funcionar sin conexión. En el celular, los avisos de vencimiento de deudas y el bloqueo con huella o Face ID se configuran y quedan solo en ese teléfono; tu huella o tu cara nunca salen del dispositivo ni llegan a nosotros.',
        'Al cerrar sesión o borrar tu cuenta, la app elimina esa copia local.',
      ],
    },
    {
      heading: 'Seguridad',
      paragraphs: [
        'Toda la comunicación viaja cifrada (HTTPS) y las reglas de la base de datos impiden que una cuenta pueda leer o modificar los datos de otra.',
      ],
    },
    {
      heading: 'Cuánto tiempo los guardamos y cómo borrarlos',
      paragraphs: [
        'Guardamos tus datos mientras tengas tu cuenta. Podés borrar movimientos cuando quieras, y podés eliminar tu cuenta desde Mi Perfil → "Eliminar mi cuenta": se borran al instante tu cuenta y todos tus datos, sin posibilidad de recuperarlos.',
        'Si no podés entrar a la app, pedinos el borrado escribiendo a {email} desde el correo de tu cuenta.',
        'Eliminar la cuenta no cancela una suscripción de Premium: eso se hace desde Google Play o App Store.',
      ],
    },
    {
      heading: 'Tus derechos',
      paragraphs: [
        'Podés acceder a tus datos, corregirlos o eliminarlos desde la app, y pedirnos una copia o cualquier otra gestión escribiendo a {email}. Respondemos dentro de los plazos que fija la ley aplicable (entre otras, la Ley 18.331 de Uruguay, la Ley 25.326 de Argentina y el Reglamento General de Protección de Datos de la Unión Europea).',
      ],
    },
    {
      heading: 'Menores de edad',
      paragraphs: ['Moneyito no está dirigida a menores de 13 años y no recopilamos a sabiendas datos de menores de esa edad.'],
    },
    {
      heading: 'Cambios en esta política',
      paragraphs: ['Si cambiamos esta política, vamos a actualizar la fecha de abajo y, si el cambio es importante, te lo vamos a avisar en la app.'],
    },
  ],
  en: [
    {
      heading: 'Who we are',
      paragraphs: [
        'Moneyito is a personal finance app developed by Mauro González ("we"). This policy explains what data the app uses, why, and what you can do about it.',
        'For any question about your data, email us at {email}.',
      ],
    },
    {
      heading: 'What data we use',
      list: [
        'Your email address and password, to create your account and sign you in. Your password is handled by Firebase Authentication (Google) and we never see it.',
        'The display name and avatar you choose, if any (both optional).',
        'Your preferences: country, currency, language and app theme.',
        'The financial information you enter: income, expenses, recurring expenses, debts, assets, savings goals and budgets.',
        'If you subscribe to Premium: your subscription status and the purchase history reported by Google Play (or the App Store). We never receive your card or payment details.',
      ],
    },
    {
      heading: 'Why we use it',
      paragraphs: [
        'We only use your data to make the app work: store and show your entries, calculate your summaries, charts, budgets and payoff plans, sync your account across devices and check whether Premium is active.',
        'We do not sell your data or use it for advertising, and the app has no ads, analytics or tracking tools.',
      ],
    },
    {
      heading: 'Who we share it with',
      paragraphs: ['To work, the app relies on these providers, which process data on our behalf:'],
      list: [
        'Google Firebase (Authentication and Cloud Firestore): stores your account and data.',
        'RevenueCat: manages Premium subscriptions. It receives an internal identifier for your account (not your email or name) and the store purchase information.',
        'Google Play and the App Store: process Premium payments under their own policies.',
        'Vercel: hosts the web version of the app.',
        'DiceBear: generates avatar images. It only receives the style and a sample text, never your data.',
        'DolarApi and ExchangeRate-API: provide exchange rates. They only receive the rate request, with no data about you.',
      ],
    },
    {
      heading: 'Data on your device',
      paragraphs: [
        'The app keeps a copy of your data on your device so it works offline. On your phone, debt reminders and fingerprint or Face ID lock are set up and stay on that phone only; your fingerprint or face never leaves the device or reaches us.',
        'When you log out or delete your account, the app removes that local copy.',
      ],
    },
    {
      heading: 'Security',
      paragraphs: ['All communication is encrypted (HTTPS), and the database rules prevent any account from reading or changing another account’s data.'],
    },
    {
      heading: 'How long we keep it and how to delete it',
      paragraphs: [
        'We keep your data while you have an account. You can delete entries at any time, and you can delete your account from My Profile → "Delete my account": your account and all your data are erased immediately and cannot be recovered.',
        'If you can’t access the app, ask us to delete it by emailing {email} from your account’s email address.',
        'Deleting your account does not cancel a Premium subscription: do that from Google Play or the App Store.',
      ],
    },
    {
      heading: 'Your rights',
      paragraphs: [
        'You can access, correct or delete your data from the app, and ask us for a copy or anything else by emailing {email}. We respond within the deadlines set by applicable law (including Uruguay’s Law 18.331, Argentina’s Law 25.326 and the EU General Data Protection Regulation).',
      ],
    },
    {
      heading: 'Children',
      paragraphs: ['Moneyito is not directed at children under 13, and we do not knowingly collect data from them.'],
    },
    {
      heading: 'Changes to this policy',
      paragraphs: ['If we change this policy, we will update the date below and, if the change is significant, let you know in the app.'],
    },
  ],
};

export const TERMS = {
  es: [
    {
      heading: 'Aceptación',
      paragraphs: ['Al crear una cuenta o usar Moneyito aceptás estos términos y la política de privacidad. Si no estás de acuerdo, no uses la app.'],
    },
    {
      heading: 'Qué es Moneyito',
      paragraphs: [
        'Moneyito es una herramienta para que registres y ordenes tus finanzas personales. Los cálculos, resúmenes, cotizaciones y planes de pago son orientativos y dependen de los datos que cargás vos.',
        'Moneyito no brinda asesoramiento financiero, contable, legal ni impositivo. Las decisiones sobre tu dinero son tuyas.',
      ],
    },
    {
      heading: 'Tu cuenta',
      paragraphs: [
        'Sos responsable de mantener segura tu contraseña y de la información que cargás. Podés eliminar tu cuenta cuando quieras desde Mi Perfil.',
        'Podemos suspender cuentas que se usen para fines ilegales o para dañar el servicio.',
      ],
    },
    {
      heading: 'Plan gratuito y Premium',
      paragraphs: [
        'Las funciones básicas de Moneyito son gratis. Premium es una suscripción opcional, mensual o anual, que agrega funciones extra.',
        'La suscripción se cobra a través de Google Play (o App Store) y se renueva automáticamente al final de cada período, salvo que la canceles al menos 24 horas antes desde la tienda. Si cancelás, mantenés Premium hasta el final del período ya pagado.',
        'Los precios se muestran en la app antes de comprar e incluyen los impuestos que aplique la tienda. Los reembolsos se rigen por las políticas de la tienda donde compraste.',
        'Podemos cambiar las funciones o los precios de Premium; si cambia el precio de tu suscripción, la tienda te va a avisar antes y vas a poder cancelarla.',
      ],
    },
    {
      heading: 'Disponibilidad',
      paragraphs: [
        'Hacemos lo posible para que Moneyito funcione siempre y sin errores, pero el servicio se ofrece "tal cual", sin garantías de que esté libre de fallas o disponible en todo momento. Te recomendamos no usar la app como único registro de información importante.',
      ],
    },
    {
      heading: 'Responsabilidad',
      paragraphs: [
        'En la medida en que lo permita la ley, no somos responsables por pérdidas o daños derivados del uso de la app, de decisiones tomadas en base a ella o de la inexactitud de los datos cargados o de las cotizaciones de terceros.',
      ],
    },
    {
      heading: 'Propiedad intelectual',
      paragraphs: ['El nombre Moneyito, su logo, el diseño y el código de la app nos pertenecen. Tus datos son tuyos.'],
    },
    {
      heading: 'Cambios y ley aplicable',
      paragraphs: [
        'Podemos actualizar estos términos; si el cambio es importante te lo vamos a avisar en la app. Estos términos se rigen por las leyes de la República Oriental del Uruguay, sin perjuicio de los derechos que te dé la ley de protección al consumidor de tu país.',
        'Consultas: {email}.',
      ],
    },
  ],
  en: [
    {
      heading: 'Acceptance',
      paragraphs: ['By creating an account or using Moneyito you accept these terms and the privacy policy. If you don’t agree, please don’t use the app.'],
    },
    {
      heading: 'What Moneyito is',
      paragraphs: [
        'Moneyito is a tool to record and organize your personal finances. Calculations, summaries, exchange rates and payoff plans are for guidance only and depend on the data you enter.',
        'Moneyito does not provide financial, accounting, legal or tax advice. Decisions about your money are yours.',
      ],
    },
    {
      heading: 'Your account',
      paragraphs: [
        'You are responsible for keeping your password safe and for the information you enter. You can delete your account at any time from My Profile.',
        'We may suspend accounts used for illegal purposes or to harm the service.',
      ],
    },
    {
      heading: 'Free plan and Premium',
      paragraphs: [
        'Moneyito’s core features are free. Premium is an optional monthly or yearly subscription that adds extra features.',
        'The subscription is charged through Google Play (or the App Store) and renews automatically at the end of each period unless you cancel it from the store at least 24 hours before. If you cancel, you keep Premium until the end of the period already paid.',
        'Prices are shown in the app before you buy and include any taxes the store applies. Refunds are governed by the policies of the store where you purchased.',
        'We may change Premium features or prices; if your subscription price changes, the store will notify you in advance and you will be able to cancel.',
      ],
    },
    {
      heading: 'Availability',
      paragraphs: ['We do our best to keep Moneyito working without errors, but the service is provided "as is", with no guarantee that it will be error-free or always available. We recommend not using the app as your only record of important information.'],
    },
    {
      heading: 'Liability',
      paragraphs: ['To the extent permitted by law, we are not liable for losses or damages arising from use of the app, decisions made based on it, or inaccuracies in the data entered or in third-party exchange rates.'],
    },
    {
      heading: 'Intellectual property',
      paragraphs: ['The Moneyito name, logo, design and app code belong to us. Your data belongs to you.'],
    },
    {
      heading: 'Changes and governing law',
      paragraphs: [
        'We may update these terms; if a change is significant we will let you know in the app. These terms are governed by the laws of Uruguay, without prejudice to the rights granted to you by consumer protection law in your country.',
        'Questions: {email}.',
      ],
    },
  ],
};

export const DELETION = {
  es: [
    {
      heading: 'Desde la app (al instante)',
      list: [
        'Abrí Moneyito en el celular o entrá a la versión web e iniciá sesión.',
        'Andá a Mi Perfil (el ícono de tu usuario, arriba a la derecha).',
        'Al final de la página tocá "Eliminar mi cuenta" y confirmá con tu contraseña.',
      ],
      paragraphs: ['Se borran en ese momento tu cuenta y todos tus datos: movimientos, deudas, activos, objetivos de ahorro, presupuestos y preferencias. No se puede deshacer.'],
    },
    {
      heading: 'Si no podés entrar',
      paragraphs: ['Escribinos a {email} desde el correo con el que creaste la cuenta, con el asunto "Eliminar mi cuenta". La borramos junto con todos tus datos dentro de los 7 días y te avisamos cuando esté hecho.'],
    },
    {
      heading: 'Qué no se borra',
      paragraphs: ['Eliminar la cuenta no cancela una suscripción Premium: cancelala desde Google Play (Suscripciones) para que no se te siga cobrando. Google Play conserva sus propios registros de compra según sus políticas. Nosotros no guardamos copias de tus datos después de borrarlos.'],
    },
  ],
  en: [
    {
      heading: 'From the app (instant)',
      list: [
        'Open Moneyito on your phone or sign in to the web version.',
        'Go to My Profile (your user icon, top right).',
        'At the bottom of the page tap "Delete my account" and confirm with your password.',
      ],
      paragraphs: ['Your account and all your data — entries, debts, assets, savings goals, budgets and preferences — are erased right away. This can’t be undone.'],
    },
    {
      heading: 'If you can’t sign in',
      paragraphs: ['Email us at {email} from the address you signed up with, using the subject "Delete my account". We will delete it with all your data within 7 days and let you know when it’s done.'],
    },
    {
      heading: 'What is not deleted',
      paragraphs: ['Deleting your account does not cancel a Premium subscription: cancel it in Google Play (Subscriptions) so you aren’t charged again. Google Play keeps its own purchase records under its policies. We keep no copies of your data after deleting it.'],
    },
  ],
};
