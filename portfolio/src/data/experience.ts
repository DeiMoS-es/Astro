interface Technology {
  name: string;
  icon: string;
}

export interface Experience {
  slug: string;
  company: string;
  role: string;
  focus: string;
  period: string;
  summary: string;
  href: `/es/experiencia/${string}/` | `/en/experience/${string}/`;
  symbol?: { src: string; width: number; height: number };
  responsibilities: readonly { title: string; description: string }[];
  highlights?: readonly { value: string; description: string }[];
  technologies: readonly Technology[];
}

export const technology = {
  php: { name: 'PHP', icon: '/images/technologies/php.svg' },
  mysql: { name: 'MySQL', icon: '/images/technologies/mysql.svg' },
  psd2: { name: 'PSD2', icon: '/images/technologies/psd2.svg' },
  javascript: { name: 'JavaScript', icon: '/images/technologies/javascript.svg' },
  bootstrap: { name: 'Bootstrap', icon: '/images/technologies/bootstrap.svg' },
  html5: { name: 'HTML5', icon: '/images/technologies/html5.svg' },
  css3: { name: 'CSS3', icon: '/images/technologies/css3.svg' },
  jquery: { name: 'jQuery', icon: '/images/technologies/jquery.svg' },
} as const satisfies Record<string, Technology>;
