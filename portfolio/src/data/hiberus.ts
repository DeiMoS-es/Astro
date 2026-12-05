import { technology, type Experience } from './experience';

export const hiberus = {
  slug: 'hiberus',
  company: 'Hiberus',
  role: 'Desarrollador full-stack',
  focus: 'Aplicaciones web para medios digitales',
  period: 'Julio de 2022 – Febrero de 2025',
  summary: 'Desarrollo de funcionalidades para la plataforma web de RTVE, con foco en la usabilidad y el mantenimiento de las aplicaciones.',
  responsibilities: [
    {
      title: 'Desarrollo de funcionalidades',
      description: 'Implementación de funcionalidades con PHP, HTML5, CSS3, JavaScript y jQuery.',
    },
    {
      title: 'Interfaces y mantenimiento',
      description: 'Implementación de interfaces orientadas a la usabilidad y mantenimiento continuo de aplicaciones internas y externas.',
    },
  ],
  href: '/es/experiencia/hiberus/',
  symbol: { src: '/images/experience/hiberus-logo.jpg', width: 100, height: 100 },
  technologies: [technology.php, technology.html5, technology.css3, technology.javascript, technology.jquery],
} as const satisfies Experience;
