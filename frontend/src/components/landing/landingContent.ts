export type LandingImage = {
  src: string;
  alt: string;
};

type LandingCategory = {
  id: 'sub-15-17' | 'adulto';
  title: string;
  description: string;
  image?: LandingImage;
};

export type LandingContent = {
  projectDescription: string;
  heroImage?: LandingImage;
  projectImage?: LandingImage;
  teamImage?: LandingImage;
  categories: readonly LandingCategory[];
  benefits: readonly string[];
  contacts: { whatsapp?: string; instagram?: string };
  schedule?: readonly { label: string; detail: string }[];
  faq: readonly { question: string; answer: string }[];
};

export const previewContent: LandingContent = {
  projectDescription: 'Um projeto que usa o futebol e o futsal feminino como ferramentas de inclusão, formação e transformação.',
  categories: [
    { id: 'sub-15-17', title: 'SUB-15/17', description: 'Formação esportiva e desenvolvimento de novas atletas.' },
    { id: 'adulto', title: 'ADULTO', description: 'Continuidade, evolução e competição no esporte.' },
  ],
  benefits: ['Desenvolvimento esportivo', 'Disciplina e foco', 'Trabalho em equipe', 'Autoestima e confiança'],
  contacts: {},
  faq: [
    { question: 'Preciso pagar para participar?', answer: 'A participação no projeto é 100% gratuita.' },
    { question: 'A lista de interesse garante uma vaga?', answer: 'A lista registra seu interesse. A matrícula depende de pré-matrícula, análise e aprovação da equipe responsável.' },
  ],
};
