import { landingAssets } from './landing-assets';

export type LandingImage = {
  src: string;
  alt: string;
};

export type LandingCategory = {
  id: 'sub-15-17' | 'adulto';
  eyebrow: string;
  title: string;
  description: string;
  tone: 'blue' | 'navy';
  image: LandingImage;
  width: number;
  height: number;
  shadow: string;
  watermark?: string;
  watermarkSvg?: string;
};

export type LandingBenefitTone = 'blue' | 'gold' | 'white' | 'muted' | 'navy';

export type LandingBenefitItem = {
  id: string;
  decorativeWord: string;
  title: string;
  description: string;
  size: 'wide' | 'narrow';
  tone: LandingBenefitTone;
  wordScale: 'xl' | 'lg' | 'md' | 'sm';
};

export type LandingStepItem = {
  number: string;
  title: string;
  description: string;
};

export type LandingStepsContent = {
  highlightEyebrow: string;
  highlightPercent: string;
  highlightTitle: string;
  highlightDescription: string;
  pathEyebrow: string;
  items: readonly LandingStepItem[];
};

export type LandingClosingContent = {
  line1: string;
  line2: string;
  description: string;
  ctaLabel: string;
};

export type LandingContacts = {
  whatsapp?: string;
  instagram?: string;
  linkedin?: string;
  email?: string;
};

export type LandingLegalSlug =
  | 'politica-de-privacidade'
  | 'termos-de-uso'
  | 'politica-de-cookies';

export type LandingLegalDocument = {
  slug: LandingLegalSlug;
  eyebrow: string;
  title: string;
  statusLabel: string;
  intro: string;
  sections: readonly { heading: string; body: string }[];
};

export type LandingContent = {
  projectDescription: string;
  projectImage: LandingImage;
  teamImage: LandingImage;
  categories: readonly LandingCategory[];
  benefits: readonly LandingBenefitItem[];
  steps: LandingStepsContent;
  closing: LandingClosingContent;
  contacts: LandingContacts;
  legalDocuments: Record<LandingLegalSlug, LandingLegalDocument>;
};

export const previewContent: LandingContent = {
  projectDescription:
    'Somos um projeto social de futebol e futsal feminino que promove oportunidades, inclusão e desenvolvimento por meio do esporte.\n\nMais do que formar atletas, buscamos fortalecer a confiança, criar vínculos e transformar a vida de meninas e mulheres dentro e fora das quadras.',
  projectImage: {
    src: landingAssets.project.athletesCutout.src,
    alt: landingAssets.project.athletesCutout.alt,
  },
  teamImage: {
    src: landingAssets.community.groupCutout.src,
    alt: landingAssets.community.groupCutout.alt,
  },
  categories: [
    {
      id: 'sub-15-17',
      eyebrow: 'FORMAÇÃO ESPORTIVA',
      title: 'SUB-15/17',
      description: 'Para meninas em fase de formação e desenvolvimento esportivo.',
      tone: 'blue',
      image: {
        src: landingAssets.categories.sub1517.photo.src,
        alt: landingAssets.categories.sub1517.photo.alt,
      },
      width: landingAssets.categories.sub1517.width,
      height: landingAssets.categories.sub1517.height,
      shadow: landingAssets.categories.sub1517.shadow,
      watermarkSvg: landingAssets.categories.sub1517.watermarkSvg,
    },
    {
      id: 'adulto',
      eyebrow: 'EVOLUÇÃO E COMPETIÇÃO',
      title: 'ADULTO',
      description: 'Para mulheres que querem competir, se desenvolver e viver o esporte em equipe.',
      tone: 'navy',
      image: {
        src: landingAssets.categories.adulto.photo.src,
        alt: landingAssets.categories.adulto.photo.alt,
      },
      width: landingAssets.categories.adulto.width,
      height: landingAssets.categories.adulto.height,
      shadow: landingAssets.categories.adulto.shadow,
      watermark: 'FC',
    },
  ],
  benefits: [
    {
      id: 'desenvolvimento-esportivo',
      decorativeWord: 'EVOLUÇÃO',
      title: 'Desenvolvimento esportivo',
      description: 'Aprimoramos fundamentos técnicos e incentivamos a evolução de cada atleta dentro da quadra.',
      size: 'wide',
      tone: 'blue',
      wordScale: 'xl',
    },
    {
      id: 'disciplina-e-foco',
      decorativeWord: 'FOCO',
      title: 'Disciplina e foco',
      description: 'O esporte fortalece constância, responsabilidade e compromisso com objetivos.',
      size: 'narrow',
      tone: 'gold',
      wordScale: 'lg',
    },
    {
      id: 'trabalho-em-equipe',
      decorativeWord: 'UNIÃO',
      title: 'Trabalho em equipe',
      description: 'Aprendemos a cooperar, confiar umas nas outras e crescer juntas.',
      size: 'narrow',
      tone: 'white',
      wordScale: 'lg',
    },
    {
      id: 'autoestima-e-confianca',
      decorativeWord: 'CONFIANÇA',
      title: 'Autoestima e confiança',
      description: 'Cada treino fortalece a segurança, a coragem e a identidade de cada atleta.',
      size: 'narrow',
      tone: 'white',
      wordScale: 'sm',
    },
    {
      id: 'convivencia-e-respeito',
      decorativeWord: 'RESPEITO',
      title: 'Convivência e respeito',
      description: 'Construímos um ambiente acolhedor, saudável e respeitoso para meninas e mulheres.',
      size: 'narrow',
      tone: 'muted',
      wordScale: 'md',
    },
    {
      id: 'novas-oportunidades',
      decorativeWord: 'FUTURO',
      title: 'Novas oportunidades',
      description: 'O Porto FC abre caminhos por meio do esporte, da convivência e da formação humana.',
      size: 'wide',
      tone: 'navy',
      wordScale: 'xl',
    },
  ],
  steps: {
    highlightEyebrow: 'Como funciona?',
    highlightPercent: '100%',
    highlightTitle: 'Gratuito',
    highlightDescription: 'Participação sem custo, com foco social e na formação integral.',
    pathEyebrow: 'O caminho da inscrição',
    items: [
      {
        number: '01',
        title: 'Lista de interesse',
        description: 'Manifeste seu interesse agora e seja a primeira a saber das novidades.',
      },
      {
        number: '02',
        title: 'Pré-matrícula',
        description:
          'Quando as inscrições forem abertas, a pré-matrícula será realizada e estará sujeita à aprovação, conforme os critérios do projeto.',
      },
    ],
  },
  closing: {
    line1: 'O jogo',
    line2: 'é nosso.',
    description:
      'Venha fazer parte do Porto FC. Cadastre seu interesse e saiba quando as inscrições serão abertas.',
    ctaLabel: 'Entrar na lista de interesse',
  },
  contacts: {},
  legalDocuments: {
    'politica-de-privacidade': {
      slug: 'politica-de-privacidade',
      eyebrow: 'INSTITUCIONAL',
      title: 'POLÍTICA DE PRIVACIDADE',
      statusLabel: 'MODELO DE CONTEÚDO · TEXTO A VALIDAR',
      intro:
        'Estrutura de referência para a política de privacidade. O conteúdo definitivo será preenchido após a definição do tratamento de dados.',
      sections: [
        {
          heading: '1. Quem somos',
          body: 'Identificação da instituição responsável pelo tratamento de dados e seus canais oficiais.',
        },
        {
          heading: '2. Dados coletados e finalidade',
          body: 'Descrição dos dados solicitados na lista de interesse, das finalidades e da base legal aplicável.',
        },
        {
          heading: '3. Dados de crianças e adolescentes',
          body: 'Informações sobre o tratamento de dados de menores e a participação dos responsáveis legais.',
        },
        {
          heading: '4. Armazenamento e compartilhamento',
          body: 'Prazos de retenção, destinatários e medidas de proteção dos dados.',
        },
        {
          heading: '5. Seus direitos e contato',
          body: 'Orientações para solicitações de acesso, correção e demais direitos previstos na LGPD.',
        },
      ],
    },
    'termos-de-uso': {
      slug: 'termos-de-uso',
      eyebrow: 'INSTITUCIONAL',
      title: 'TERMOS DE USO',
      statusLabel: 'MODELO DE CONTEÚDO · TEXTO A VALIDAR',
      intro:
        'Estrutura de referência para os termos de uso do site institucional. O conteúdo definitivo será preenchido após validação institucional.',
      sections: [
        {
          heading: '1. Objeto e finalidade do site',
          body: 'Apresentação do caráter informativo e institucional da página pública do Porto FC.',
        },
        {
          heading: '2. Regras de navegação e uso adequado',
          body: 'Condições gerais esperadas para utilização dos conteúdos e formulários disponibilizados.',
        },
        {
          heading: '3. Propriedade intelectual e uso de imagem',
          body: 'Diretrizes sobre marcas, escudos, fotografias e materiais editoriais publicados no site.',
        },
        {
          heading: '4. Lista de interesse e processo seletivo',
          body: 'Esclarecimentos de que o cadastro de interesse será regulado pelos critérios oficiais da equipe responsável.',
        },
        {
          heading: '5. Atualizações e canais oficiais',
          body: 'Informações sobre revisão periódica destes termos e canais oficiais de comunicação.',
        },
      ],
    },
    'politica-de-cookies': {
      slug: 'politica-de-cookies',
      eyebrow: 'INSTITUCIONAL',
      title: 'POLÍTICA DE COOKIES',
      statusLabel: 'MODELO DE CONTEÚDO · TEXTO A VALIDAR',
      intro:
        'Estrutura de referência para a política de cookies. A necessidade e o texto definitivo desta página serão confirmados após a definição das tecnologias utilizadas em produção.',
      sections: [
        {
          heading: '1. O que são cookies',
          body: 'Explicação introdutória sobre o funcionamento de cookies e tecnologias semelhantes no navegador.',
        },
        {
          heading: '2. Categorias eventualmente utilizadas',
          body: 'Espaço reservado para detalhar cookies estritamente necessários ou demais categorias, caso venham a ser adotados.',
        },
        {
          heading: '3. Gerenciamento de preferências',
          body: 'Orientações sobre como o visitante poderá gerenciar ou desabilitar cookies diretamente no navegador.',
        },
        {
          heading: '4. Revisão e contato',
          body: 'Indicação de atualização desta página conforme evolução técnica do site e canal oficial para dúvidas.',
        },
      ],
    },
  },
};
