export type Locale = 'es' | 'en';

export const alternateLocale = (locale: Locale): Locale => locale === 'es' ? 'en' : 'es';

export const copy = {
  es: {
    home: '/es/', experienceAnchor: 'experiencia', experienceRoute: '/es/experiencia/',
    start: 'Inicio', experience: 'Experiencia', navigation: 'Principal', mobileNavigation: 'Menú móvil',
    menu: 'Menú', skip: 'Saltar al contenido', language: 'Idioma', footer: 'Volver al inicio',
    heroEyebrow: 'DESARROLLADOR FULL STACK', intro: 'Desarrollo software que resuelve', emphasis: 'problemas reales.',
    description: 'Desarrollador Full Stack especializado en PHP y Symfony, con una visión integral del producto, desde la arquitectura hasta la experiencia de usuario.',
    experienceTitle: 'Experiencia profesional', viewWork: 'Ver trabajo', close: 'Cerrar experiencia',
    details: 'Detalles de la experiencia', about: 'Sobre el trabajo', responsibilities: 'Responsabilidades',
    technologies: 'Tecnologías', results: 'Resultados', back: 'Volver a Experiencia',
  },
  en: {
    home: '/en/', experienceAnchor: 'experience', experienceRoute: '/en/experience/',
    start: 'Home', experience: 'Experience', navigation: 'Main', mobileNavigation: 'Mobile menu',
    menu: 'Menu', skip: 'Skip to content', language: 'Language', footer: 'Back to top',
    heroEyebrow: 'FULL STACK DEVELOPER', intro: 'I build software that solves', emphasis: 'real problems.',
    description: 'Full Stack Developer specializing in PHP and Symfony, with a product-wide perspective from architecture to user experience.',
    experienceTitle: 'Professional experience', viewWork: 'View work', close: 'Close experience',
    details: 'Experience details', about: 'About the work', responsibilities: 'Responsibilities',
    technologies: 'Technologies', results: 'Results', back: 'Back to experience',
  },
} as const;
