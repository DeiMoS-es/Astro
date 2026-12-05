import { technology, type Experience } from './experience';

export const eserpubli = {
  slug: 'eserpubli',
  company: 'Eserpubli',
  role: 'Desarrollador full-stack',
  focus: 'Aplicaciones web para el sector automotor',
  period: 'Marzo de 2025 – Julio de 2025',
  summary: 'Desarrollo de aplicaciones web para fábricas del grupo Renault, adaptadas a sus necesidades y procesos.',
  responsibilities: [
    {
      title: 'Desarrollo full-stack',
      description: 'Desarrollo de aplicaciones con PHP, MySQL, JavaScript y Bootstrap, adaptadas a las necesidades de cada cliente.',
    },
    {
      title: 'Rendimiento y usabilidad',
      description: 'Optimización y mantenimiento de proyectos existentes para mejorar el rendimiento y la experiencia de usuario.',
    },
  ],
  href: '/es/experiencia/eserpubli/',
  symbol: { src: '/images/experience/eserpubli-logo.jpg', width: 100, height: 100 },
  technologies: [technology.php, technology.mysql, technology.javascript, technology.bootstrap],
} as const satisfies Experience;
