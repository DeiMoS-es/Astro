export type Locale = 'es' | 'en';

export const alternateLocale = (locale: Locale): Locale => locale === 'es' ? 'en' : 'es';

export const copy = {
  es: {
    home: '/es/', projectsAnchor: 'proyectos', experienceAnchor: 'experiencia', experienceRoute: '/es/experiencia/',
    start: 'Inicio', projects: 'Proyectos', experience: 'Experiencia', profile: 'Sobre mí', services: 'Servicios', contact: 'Contacto',
    profileAnchor: 'perfil', servicesAnchor: 'servicios', contactAnchor: 'contacto', navigation: 'Principal', mobileNavigation: 'Menú móvil',
    menu: 'Menú', skip: 'Saltar al contenido', language: 'Idioma', footer: 'Volver al inicio',
    heroEyebrow: 'DESARROLLADOR FULL STACK', intro: 'Desarrollo software que resuelve', emphasis: 'problemas reales.',
    description: 'Desarrollador Full Stack especializado en PHP y Symfony, con una visión integral del producto, desde la arquitectura hasta la experiencia de usuario.',
    projectsTitle: 'Proyectos seleccionados', projectsLead: 'Una muestra de trabajo real donde desarrollo, diseño y resolución de problemas conviven.',
    projectsEmpty: 'Todavía no hay proyectos públicos aprobados para mostrar.', projectLabel: 'Proyecto',
    viewApplication: 'Ver aplicación', viewRepository: 'Ver repositorio', backProjects: 'Volver a Proyectos',
    challenge: 'El reto', solution: 'La solución', context: 'Contexto', gallery: 'Galería', architecture: 'Arquitectura y decisiones',
    experienceTitle: 'Experiencia profesional', viewWork: 'Ver trabajo', close: 'Cerrar experiencia',
    profileEyebrow: '04 / PERFIL', profileTitle: 'Sobre mí',
    servicesEyebrow: '05 / CAPACIDADES', servicesTitle: 'Servicios', servicesLead: 'Capacidades verificadas que pueden adaptarse u omitirse según las necesidades reales del producto.',
    contactEyebrow: '06 / CONTACTO', contactTitle: 'Contacto', contactLead: 'La conversación empieza cuando existe un canal público y aprobado.',
    contactAvailability: 'No hay un canal público de contacto aprobado para este sitio por ahora.',
    details: 'Detalles de la experiencia', about: 'Sobre el trabajo', responsibilities: 'Responsabilidades',
    technologies: 'Tecnologías', results: 'Resultados', back: 'Volver a Experiencia',
  },
  en: {
    home: '/en/', projectsAnchor: 'projects', experienceAnchor: 'experience', experienceRoute: '/en/experience/',
    start: 'Home', projects: 'Projects', experience: 'Experience', profile: 'About me', services: 'Services', contact: 'Contact',
    profileAnchor: 'profile', servicesAnchor: 'services', contactAnchor: 'contact', navigation: 'Main', mobileNavigation: 'Mobile menu',
    menu: 'Menu', skip: 'Skip to content', language: 'Language', footer: 'Back to top',
    heroEyebrow: 'FULL STACK DEVELOPER', intro: 'I build software that solves', emphasis: 'real problems.',
    description: 'Full Stack Developer specializing in PHP and Symfony, with a product-wide perspective from architecture to user experience.',
    projectsTitle: 'Selected projects', projectsLead: 'A selection of real work where development, design, and problem-solving come together.',
    projectsEmpty: 'There are no approved public projects to show yet.', projectLabel: 'Project',
    viewApplication: 'View application', viewRepository: 'View repository', backProjects: 'Back to Projects',
    challenge: 'The challenge', solution: 'The solution', context: 'Context', gallery: 'Gallery', architecture: 'Architecture and decisions',
    experienceTitle: 'Professional experience', viewWork: 'View work', close: 'Close experience',
    profileEyebrow: '04 / PROFILE', profileTitle: 'About me',
    servicesEyebrow: '05 / CAPABILITIES', servicesTitle: 'Services', servicesLead: 'Verified capabilities that can be adapted or omitted around real product needs.',
    contactEyebrow: '06 / CONTACT', contactTitle: 'Contact', contactLead: 'A conversation can begin once a public, approved channel is available.',
    contactAvailability: 'There is no approved public contact channel for this site yet.',
    details: 'Experience details', about: 'About the work', responsibilities: 'Responsibilities',
    technologies: 'Technologies', results: 'Results', back: 'Back to experience',
  },
} as const;
