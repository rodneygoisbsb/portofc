import { landingAssets } from './landing-assets';

export type LandingImage = {
  src: string;
  alt: string;
};

export type LandingCategory = {
  id: 'sub-15-17' | 'adulto';
  title: string;
  description: string;
  scheduleLabel: string;
  schedule: string;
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
    src: landingAssets.community.collectivePhoto.src,
    alt: landingAssets.community.collectivePhoto.alt,
  },
  categories: [
    {
      id: 'sub-15-17',
      title: 'SUB-15/17',
      description: 'Para meninas em fase de formação e desenvolvimento esportivo.',
      scheduleLabel: 'HORÁRIO DE TREINO',
      schedule: 'Segunda-feira · 20h às 22h',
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
      title: 'ADULTO',
      description: 'Para mulheres que querem competir, se desenvolver e viver o esporte em equipe.',
      scheduleLabel: 'HORÁRIO DE TREINO',
      schedule: 'Quinta-feira · 21h às 22h30',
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
  contacts: {
    instagram: 'https://www.instagram.com/portofutsal_oficial/',
    whatsapp: 'https://wa.me/5561991082597',
  },
  legalDocuments: {
    'politica-de-privacidade': {
      slug: 'politica-de-privacidade',
      eyebrow: 'INSTITUCIONAL',
      title: 'POLÍTICA DE PRIVACIDADE',
      statusLabel: 'MINUTA · PARA VALIDAÇÃO',
      intro:
        'O PORTO FC respeita a privacidade de atletas, responsáveis e visitantes. Esta política explica quais informações utilizamos, para quais finalidades e como você pode exercer seus direitos.',
      sections: [
        {
          heading: '1. Quem somos',
          body: 'O PORTO FC é um projeto social independente de futebol feminino, atualmente sem CNPJ, com formalização do instituto em andamento. Nayara Santos Sousa Morais é a responsável pelo projeto. Tainara acompanha as inscrições.',
        },
        {
          heading: '2. Dados coletados na pré-inscrição',
          body: 'O formulário solicita categoria, nome completo da atleta, data de nascimento, WhatsApp, experiência no futsal e posição em quadra, quando informada. Na categoria Sub-15/17, solicitamos também nome e WhatsApp do responsável legal.\n\nUtilizamos essas informações para organizar a lista de interesse e as pré-inscrições, identificar a categoria apropriada e entrar em contato sobre a participação. A base legal de cada tratamento deverá ser validada antes da coleta real.',
        },
        {
          heading: '3. Inscrição definitiva e dados de menores',
          body: 'A ficha oficial é preenchida em uma etapa posterior. Ela pode incluir documentos, endereço, informações escolares e esportivas, saúde, emergência, foto e assinaturas. O envio do formulário inicial não substitui a matrícula.\n\nO responsável legal deve preencher a pré-inscrição de atletas menores e assinar a autorização de participação na etapa oficial. O tratamento deve respeitar o melhor interesse da adolescente.',
        },
        {
          heading: '4. Uso de imagem e voz',
          body: 'A autorização para divulgação institucional de fotos e vídeos é solicitada separadamente na ficha oficial. Para menores, também abrange a voz e é assinada pelo responsável legal. A recusa de autorização não impede a participação no projeto.',
        },
        {
          heading: '5. Armazenamento e compartilhamento',
          body: 'A equipe autorizada do Porto utiliza os contatos para acompanhar inscrições. Não há previsão de comercialização ou repasse dos contatos a outras instituições. Os prestadores técnicos de hospedagem, comunicação e armazenamento deverão ser identificados antes da publicação.\n\nO prazo de retenção sugerido para interessadas que não ingressem no projeto é de um mês, ainda sujeito à confirmação. A política final deverá indicar a duração e o procedimento de descarte, considerando eventuais obrigações legais.',
        },
        {
          heading: '6. Segurança e seus direitos',
          body: 'O acesso aos cadastros deverá ser restrito à equipe autorizada. Você poderá solicitar confirmação de tratamento, acesso, correção e, quando aplicável, eliminação, bloqueio, portabilidade, informações sobre compartilhamento e revogação de consentimento, conforme a LGPD.',
        },
        {
          heading: '7. Contato e atualização da política',
          body: 'Para questões sobre seus dados, utilize o canal oficial de atendimento do Porto FC. O e-mail institucional e o WhatsApp definitivo estão em definição. O contato provisório será indicado após autorização da responsável.\n\nEsta minuta deverá ser revisada antes de entrar em vigor e sempre que houver mudança relevante no tratamento dos dados.',
        },
      ],
    },
    'termos-de-uso': {
      slug: 'termos-de-uso',
      eyebrow: 'INSTITUCIONAL',
      title: 'TERMOS DE USO',
      statusLabel: 'MINUTA · PARA VALIDAÇÃO',
      intro:
        'Estes termos apresentam as condições de utilização do site do PORTO FC, o funcionamento da lista de interesse e da pré-inscrição, e as principais orientações para participação no projeto.',
      sections: [
        {
          heading: '1. Sobre o Porto FC',
          body: 'O PORTO FC é um projeto social independente de futebol feminino. Esta página divulga as atividades, as categorias, os contatos e as informações sobre o processo de ingresso. A responsável pelo projeto é Nayara Santos Sousa Morais.',
        },
        {
          heading: '2. Lista de interesse e pré-inscrição',
          body: 'A lista de interesse permite receber informações sobre a abertura de inscrições. Quando as inscrições estiverem abertas, a pré-inscrição poderá ser disponibilizada pelo mesmo formulário.\n\nO envio dos dados não confirma matrícula nem garante vaga. Após o contato da equipe, a atleta ou seu responsável deverá preencher a ficha oficial, apresentar as autorizações necessárias e aguardar a homologação.',
        },
        {
          heading: '3. Categorias e horários',
          body: 'Sub-15/17: atletas a partir de 14 anos e menores de 18 anos, com treinos às segundas-feiras, das 20h às 22h, na Escola São José.\n\nAdulto: atletas a partir de 18 anos, com treinos às quintas-feiras, das 21h às 22h30, na Escola Centrão. Os endereços completos serão confirmados pela coordenação.',
        },
        {
          heading: '4. Participação e convivência',
          body: 'A inscrição e as atividades da categoria adulta são gratuitas. As condições da categoria juvenil serão informadas pela coordenação.\n\nAs atletas devem respeitar a equipe, colegas e demais participantes, zelar pelos espaços e manter a assiduidade. Mais de duas faltas injustificadas podem levar ao desligamento. Menores precisam de autorização assinada pelo responsável legal.',
        },
        {
          heading: '5. Uso responsável do site',
          body: 'Forneça informações verdadeiras e atualizadas nos formulários. Não utilize o site para praticar fraudes, enviar conteúdo ofensivo, prejudicar seu funcionamento ou acessar dados de outras pessoas. Os materiais institucionais devem ser utilizados com respeito aos direitos de seus titulares.',
        },
        {
          heading: '6. Privacidade, contato e atualizações',
          body: 'O tratamento de dados pessoais é explicado na Política de Privacidade. O uso de imagem é tratado em autorização separada na ficha oficial, e não é condição para participar.\n\nDúvidas sobre inscrições e atividades podem ser encaminhadas à coordenação pelos canais oficiais publicados no site. Estes termos serão revisados quando houver alterações no projeto ou no funcionamento da página.',
        },
      ],
    },
    'politica-de-cookies': {
      slug: 'politica-de-cookies',
      eyebrow: 'INSTITUCIONAL',
      title: 'POLÍTICA DE COOKIES',
      statusLabel: 'MINUTA · PARA VALIDAÇÃO',
      intro:
        'Esta política explica o que são cookies, como tecnologias semelhantes podem ser utilizadas no site do PORTO FC e como você poderá gerenciar suas preferências.',
      sections: [
        {
          heading: '1. O que são cookies',
          body: 'Cookies são pequenos arquivos armazenados pelo navegador quando você acessa um site. Podem ajudar no funcionamento de páginas, na preservação de preferências e, quando utilizados, na medição de audiência.',
        },
        {
          heading: '2. Cookies necessários e tecnologias semelhantes',
          body: 'Algumas tecnologias podem ser necessárias para oferecer recursos solicitados, preservar segurança ou manter uma sessão autenticada. O formulário de pré-inscrição foi planejado para manter os dados temporariamente em memória durante o preenchimento, sem utilizar cookies para guardar as informações pessoais digitadas.',
        },
        {
          heading: '3. Cookies opcionais',
          body: 'Cookies analíticos, de publicidade e de personalização não devem ser ativados sem a avaliação de sua finalidade, base legal e, quando aplicável, a escolha do visitante. A existência e a configuração desses recursos ainda serão verificadas no ambiente publicado.',
        },
        {
          heading: '4. Como gerenciar suas preferências',
          body: 'Você pode consultar e excluir cookies nas configurações do navegador. Caso sejam utilizados cookies opcionais sujeitos a consentimento, o site deverá permitir aceitá-los ou recusá-los e alterar a escolha posteriormente.',
        },
        {
          heading: '5. Serviços externos e inventário de cookies',
          body: 'Ao acessar links para serviços como WhatsApp ou Instagram, consulte as políticas dessas plataformas. Antes da publicação definitiva, será verificado se a hospedagem, os scripts e as integrações utilizam cookies ou armazenamento semelhante. A versão final deverá identificar as tecnologias efetivamente usadas, suas finalidades, duração e fornecedores, quando aplicável.',
        },
        {
          heading: '6. Contato e atualização',
          body: 'Para dúvidas sobre cookies e proteção de dados, utilize os canais oficiais do Porto FC, após confirmação pela coordenação. Consulte também a Política de Privacidade. Esta minuta será atualizada após a auditoria técnica do site.',
        },
      ],
    },
  },
};
