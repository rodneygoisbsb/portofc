import heroPhoto from '../../assets/landing/intro/desktop-atleta.webp';
import projectPhoto from '../../assets/landing/project/athletes-cutout.png';
import greenKitPhoto from '../../assets/landing/03.png';
import navyKitPhoto from '../../assets/landing/04.png';
import teamPhoto from '../../assets/landing/05.png';

export type LandingImage = {
  src: string;
  alt: string;
};

type LandingCategory = {
  id: 'sub-15-17' | 'adulto';
  title: string;
  description: string;
  image: LandingImage;
};

export type LandingContent = {
  projectDescription: string;
  heroImage: LandingImage;
  projectImage: LandingImage;
  teamImage: LandingImage;
  categories: readonly LandingCategory[];
  benefits: readonly string[];
  contacts: { whatsapp?: string; instagram?: string };
  schedule?: readonly { label: string; detail: string }[];
  faq: readonly { question: string; answer: string }[];
};

export const previewContent: LandingContent = {
  projectDescription: 'Um espaço onde meninas e mulheres encontram oportunidades, desenvolvem talentos e descobrem sua força dentro e fora das quadras',
  heroImage: { src: heroPhoto, alt: 'Atleta do Porto FC sorrindo na quadra, com o uniforme azul e dourado.' },
  projectImage: { src: projectPhoto, alt: 'Duas atletas do Porto FC se abraçam durante uma partida.' },
  teamImage: { src: teamPhoto, alt: 'Atletas e comissão do Porto FC reunidas em frente ao gol na quadra.' },
  categories: [
    {
      id: 'sub-15-17',
      title: 'SUB-15/17',
      description: 'Formação esportiva e desenvolvimento de novas atletas.',
      image: { src: greenKitPhoto, alt: 'Atleta do Porto FC com uniforme verde, vista de costas.' },
    },
    {
      id: 'adulto',
      title: 'ADULTO',
      description: 'Continuidade, evolução e competição no esporte.',
      image: { src: navyKitPhoto, alt: 'Atleta do Porto FC com faixa branca e uniforme azul e dourado.' },
    },
  ],
  benefits: ['Desenvolvimento esportivo', 'Disciplina e foco', 'Trabalho em equipe', 'Autoestima e confiança'],
  contacts: {},
  faq: [
    { question: 'Preciso pagar para participar?', answer: 'A participação no projeto é 100% gratuita.' },
    { question: 'A lista de interesse garante uma vaga?', answer: 'A lista registra seu interesse. A matrícula depende de pré-matrícula, análise e aprovação da equipe responsável.' },
  ],
};
