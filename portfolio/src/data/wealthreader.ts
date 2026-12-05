import { technology, type Experience } from './experience';

export const wealthreader = {
  slug: 'wealthreader',
  company: 'Wealthreader',
  role: 'Desarrollador backend PHP',
  focus: 'APIs bancarias y agentes de IA',
  period: 'Julio de 2025 – Actualidad',
  summary: 'Desarrollo integraciones para conectar entidades financieras de toda Europa y uso agentes de IA para automatizar su alta en los portales PSD2.',
  responsibilities: [
    {
      title: 'Integraciones bancarias',
      description: 'Desarrollo de más de 20 conectores con la banca online de entidades financieras de toda Europa mediante APIs PSD2.',
    },
    {
      title: 'Automatización con agentes de IA',
      description: 'Alta en los portales PSD2 de las entidades, incluido el registro del certificado y los datos de la empresa. El proceso de alta está totalmente automatizado.',
    },
    {
      title: 'Calidad y rendimiento',
      description: 'Evolución, mantenimiento y refactorización de código legado en PHP y MySQL para mejorar el rendimiento y la calidad.',
    },
    {
      title: 'Soporte en producción',
      description: 'Soporte técnico y resolución de incidencias en un entorno regulado, con requisitos vinculados a ISO 27001 y al Banco de España.',
    },
    {
      title: 'Producto y equipo',
      description: 'Desarrollo de nuevos productos y apoyo al equipo con acompañamiento y formación de nuevas incorporaciones.',
    },
  ],
  highlights: [
    { value: 'Más de 20', description: 'conectores bancarios PSD2 para entidades de Europa' },
    { value: 'Alta automatizada', description: 'en los portales PSD2 de las entidades' },
  ],
  href: '/es/experiencia/wealthreader/',
  symbol: { src: '/images/experience/wealthreader-symbol.svg', width: 381, height: 93 },
  technologies: [technology.php, technology.mysql, technology.psd2],
} as const satisfies Experience;
