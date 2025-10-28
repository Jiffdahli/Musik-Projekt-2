// languages.js – zentrale i18n-Wörterbücher (minimal: de/en/es)

export const i18n = {
  de: {
    'nav.home': 'Startseite',
    'nav.about': 'Über Mich',
    'nav.login': 'Anmelden',

    // Settings
    'settings.button': 'Einstellungen',
    'settings.language': 'Sprache',
    'settings.theme': 'Stile',
    'theme.light': 'Hell',
    'theme.dark': 'Dunkel',

    // About
  'about.title': 'Über Mich',
  'about.body': 'Dieses Projekt zeigt Genres und Filter nur mit Frontend-Techniken.',

  // Login view
  'login.infoBtn': 'Info',
  'login.title': 'Anmelden',
  'login.infoTitle': 'Warum ein Konto anlegen?',
  'login.pro1': 'Songs bewerten und Bewertungen dauerhaft speichern.',
  'login.pro2': 'Favoriten-Playlist speichern und später laden.',
  'login.infoNoAccount': 'Ohne Konto',
  'login.con1': 'Du kannst keine Songs bewerten.',
  'login.con2': 'Temporäre Favoriten werden beim Verlassen der Seite gelöscht.',
  'login.signIn': 'Anmelden',
  'login.username': 'Benutzername',
  'login.password': 'Passwort',
  'login.submit': 'Anmelden',
  'login.createTitle': 'Konto erstellen',
  'login.name': 'Anzeigename',
  'login.create': 'Erstellen',
  'login.localNote': 'Hinweis: Neue Konten werden nur auf diesem Gerät gespeichert (keine Server-Speicherung).',
  'login.errorInvalid': 'Ungültige Zugangsdaten',
  'login.errorFailed': 'Anmeldung fehlgeschlagen',
  'signup.userExists': 'Benutzername existiert bereits',
  'signup.created': 'Konto erstellt. Du kannst dich jetzt anmelden.',

    // Footer
    'footer.myVisits': 'Meine Besuche',
    'footer.myTime': 'Meine Zeit',
    'footer.myRating': 'Meine Bewertung',
    'footer.siteRating': 'Bewertung der Webseite',
    'footer.totalVisits': 'Besuche gesamt',

    // Rating messages
    'rating.loginFirst': 'Bitte zuerst einloggen',
    'rating.adminOnly': 'Nur Admin kann dies ändern',
  },
  en: {
    'nav.home': 'Home',
    'nav.about': 'About Me',
    'nav.login': 'Login',

    // Settings
    'settings.button': 'Settings',
    'settings.language': 'Language',
    'settings.theme': 'Styles',
    'theme.light': 'Light',
    'theme.dark': 'Dark',

    // About
  'about.title': 'About Me',
    'about.body': 'This project showcases genres and filtering using only front-end tech.',

  // Login view
  'login.infoBtn': 'Info',
  'login.title': 'Log In',
  'login.infoTitle': 'Why create an account?',
  'login.pro1': 'Rate songs and save ratings permanently.',
  'login.pro2': 'Save your favourites playlist and load it later.',
  'login.infoNoAccount': 'Without an account',
  'login.con1': 'You can’t rate songs.',
  'login.con2': 'Temporary favourites are cleared when you leave the page.',
  'login.signIn': 'Sign in',
  'login.username': 'Username',
  'login.password': 'Password',
  'login.submit': 'Login',
  'login.createTitle': 'Create account',
  'login.name': 'Display name',
  'login.create': 'Create',
  'login.localNote': 'Note: new accounts are stored only on this device (no server write).',
  'login.errorInvalid': 'Invalid credentials',
  'login.errorFailed': 'Login failed',
  'signup.userExists': 'Username already exists',
  'signup.created': 'Account created. You can sign in now.',

    // Footer
    'footer.myVisits': 'My visits',
    'footer.myTime': 'My time',
    'footer.myRating': 'My Rating',
    'footer.siteRating': 'Website Rating',
    'footer.totalVisits': 'Total visits',

    // Rating messages
    'rating.loginFirst': 'Please log in first',
    'rating.adminOnly': 'Only admin can modify this',
  },
  es: {
    'nav.home': 'Inicio',
    'nav.about': 'Sobre Mí',
    'nav.login': 'Iniciar sesión',

    // Settings
    'settings.button': 'Ajustes',
    'settings.language': 'Idioma',
    'settings.theme': 'Estilos',
    'theme.light': 'Claro',
    'theme.dark': 'Oscuro',

    // About
  'about.title': 'Sobre Mí',
    'about.body': 'Este proyecto muestra géneros y filtrado solo con tecnología de front-end.',

  // Login view
  'login.infoBtn': 'Info',
  'login.title': 'Iniciar sesión',
  'login.infoTitle': '¿Por qué crear una cuenta?',
  'login.pro1': 'Valora canciones y guarda las valoraciones de forma permanente.',
  'login.pro2': 'Guarda tu lista de favoritos y cárgala más tarde.',
  'login.infoNoAccount': 'Sin cuenta',
  'login.con1': 'No puedes valorar canciones.',
  'login.con2': 'Los favoritos temporales se borran al salir de la página.',
  'login.signIn': 'Iniciar sesión',
  'login.username': 'Usuario',
  'login.password': 'Contraseña',
  'login.submit': 'Entrar',
  'login.createTitle': 'Crear cuenta',
  'login.name': 'Nombre para mostrar',
  'login.create': 'Crear',
  'login.localNote': 'Nota: las cuentas nuevas se guardan solo en este dispositivo (no en el servidor).',
  'login.errorInvalid': 'Credenciales no válidas',
  'login.errorFailed': 'Error al iniciar sesión',
  'signup.userExists': 'El nombre de usuario ya existe',
  'signup.created': 'Cuenta creada. Ya puedes iniciar sesión.',

    // Footer
    'footer.myVisits': 'Mis visitas',
    'footer.myTime': 'Mi tiempo',
    'footer.myRating': 'Mi valoración',
    'footer.siteRating': 'Valoración del sitio web',
    'footer.totalVisits': 'Visitas totales',

    // Rating messages
    'rating.loginFirst': 'Por favor, inicia sesión primero',
    'rating.adminOnly': 'Solo el administrador puede modificar esto',
  },
};

// Hinweis: fehlende Schlüssel fallen automatisch auf Englisch (i18n.en) zurück
