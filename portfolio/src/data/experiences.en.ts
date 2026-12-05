import { eserpubli } from './eserpubli';
import type { Experience } from './experience';
import { hiberus } from './hiberus';
import { wealthreader } from './wealthreader';

export const englishExperiences = [
  {
    ...wealthreader,
    href: '/en/experience/wealthreader/',
    role: 'PHP Backend Developer',
    focus: 'Banking APIs and AI agents',
    period: 'July 2025 – Present',
    summary: 'I build banking integrations for financial institutions across Europe and use AI agents to automate registration in their PSD2 portals.',
    responsibilities: [
      { title: 'Banking integrations', description: 'Built more than 20 connectors for online banking services at financial institutions across Europe using PSD2 APIs.' },
      { title: 'Automation with AI agents', description: 'Automated registration in financial institutions’ PSD2 portals, including certificate and company details. The registration process is now fully automated.' },
      { title: 'Quality and performance', description: 'Develop and maintain PHP and MySQL applications and refactor legacy code to improve quality and performance.' },
      { title: 'Production support', description: 'Provide technical support and resolve production incidents in a regulated environment with requirements related to ISO 27001 and the Bank of Spain.' },
      { title: 'Product and team', description: 'Develop new products and help onboard and train new team members.' },
    ],
    highlights: [
      { value: 'More than 20', description: 'PSD2 banking connectors for institutions across Europe' },
      { value: 'Automated registration', description: 'in financial institutions’ PSD2 portals' },
    ],
  },
  {
    ...eserpubli,
    href: '/en/experience/eserpubli/',
    role: 'Full-stack Developer',
    focus: 'Web applications for the automotive industry',
    period: 'March 2025 – July 2025',
    summary: 'Developed web applications for Renault Group factories and adapted them to their needs and processes.',
    responsibilities: [
      { title: 'Full-stack development', description: 'Built applications with PHP, MySQL, JavaScript and Bootstrap to meet each client’s needs.' },
      { title: 'Performance and usability', description: 'Optimized and maintained existing projects to improve performance and the user experience.' },
    ],
  },
  {
    ...hiberus,
    href: '/en/experience/hiberus/',
    role: 'Full-stack Developer',
    focus: 'Web applications for digital media',
    period: 'July 2022 – February 2025',
    summary: 'Developed features for RTVE’s web platform, with a focus on usability and application maintenance.',
    responsibilities: [
      { title: 'Feature development', description: 'Implemented features using PHP, HTML5, CSS3, JavaScript and jQuery.' },
      { title: 'Interfaces and maintenance', description: 'Built interfaces with usability in mind and maintained internal and external applications.' },
    ],
  },
] as const satisfies readonly Experience[];
