import type { Locale } from './locales';

export interface EditorialProfile {
  profileBody: readonly string[];
  capabilities: readonly {
    title: string;
    description: string;
  }[];
}

export const editorialProfile = {
  es: {
    profileBody: [
      'Desarrollo productos web de extremo a extremo, desde integraciones y arquitectura hasta mantenimiento, rendimiento y experiencia de usuario.',
      'Mi experiencia profesional abarca APIs bancarias y automatización con agentes de IA, aplicaciones web para el sector automotor y plataformas para medios digitales.',
    ],
    capabilities: [
      {
        title: 'Desarrollo web a medida',
        description: 'Aplicaciones y funcionalidades con PHP, Symfony, MySQL y JavaScript, orientadas a necesidades reales de producto.',
      },
      {
        title: 'Optimización y mantenimiento',
        description: 'Evolución de aplicaciones, refactorización de código legado y mejoras de rendimiento, calidad y usabilidad.',
      },
      {
        title: 'Integraciones y automatización',
        description: 'Conexión con APIs y servicios externos, incluidos flujos PSD2 y automatizaciones apoyadas por agentes de IA.',
      },
    ],
  },
  en: {
    profileBody: [
      'I build web products end to end, from integrations and architecture to maintenance, performance, and user experience.',
      'My professional experience spans banking APIs and AI-agent automation, web applications for the automotive industry, and platforms for digital media.',
    ],
    capabilities: [
      {
        title: 'Custom web development',
        description: 'Applications and features built with PHP, Symfony, MySQL, and JavaScript around real product needs.',
      },
      {
        title: 'Optimization and maintenance',
        description: 'Application evolution, legacy-code refactoring, and improvements to performance, quality, and usability.',
      },
      {
        title: 'Integrations and automation',
        description: 'Connections to APIs and external services, including PSD2 workflows and automation supported by AI agents.',
      },
    ],
  },
} as const satisfies Record<Locale, EditorialProfile>;
