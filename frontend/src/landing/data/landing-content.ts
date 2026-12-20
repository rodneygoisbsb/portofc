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
      statusLabel: 'VERSÃO 1.0 · VIGÊNCIA A PARTIR DA PUBLICAÇÃO OFICIAL',
      intro:
        'O PORTO FC respeita a privacidade de atletas, responsáveis legais e visitantes. Esta Política de Privacidade explica como coletamos, utilizamos, armazenamos e protegemos dados pessoais, observando a Lei Geral de Proteção de Dados Pessoais (LGPD).',
      sections: [
        {
          heading: '1. Quem somos',
          body: 'O PORTO FC é um projeto social independente de futebol feminino, atualmente sem CNPJ, com formalização institucional em andamento.\n\nNayara Santos Sousa Morais é a responsável pelo projeto e controladora dos dados pessoais tratados pelo PORTO FC.\n\nO acompanhamento das inscrições é realizado pela coordenação do projeto, com acesso restrito às pessoas autorizadas.',
        },
        {
          heading: '2. Dados pessoais coletados',
          body: 'Durante o preenchimento da lista de interesse ou pré-inscrição, coletamos:\n\n- Nome completo da atleta;\n- Data de nascimento;\n- Número de WhatsApp para contato (da própria atleta na categoria Adulto e do responsável legal na categoria Sub-15/17);\n- Categoria pretendida;\n- Tipo de inscrição;\n- Informação sobre experiência esportiva;\n- Posição em quadra, quando informada.\n\nPara atletas menores de 18 anos (categoria Sub-15/17), coletamos o nome do responsável legal, o número de WhatsApp do responsável legal para contato e sua declaração de responsabilidade.\n\nO sistema registra a ciência desta Política de Privacidade, sua versão, a data e a hora do registro e identificadores técnicos necessários ao processamento da solicitação.\n\nNa etapa inicial, não solicitamos documentos pessoais, endereço residencial, informações de saúde, fotografias ou assinaturas.\n\nInformações adicionais poderão ser solicitadas posteriormente, na etapa de inscrição definitiva, mediante orientações específicas sobre seu tratamento.',
        },
        {
          heading: '3. Finalidades e bases legais do tratamento',
          body: 'Os dados pessoais são utilizados para:\n\n- Organizar a lista de interesse e as pré-inscrições;\n- Identificar a categoria adequada à idade da atleta;\n- Entrar em contato com atletas e responsáveis;\n- Informar sobre horários, treinos, disponibilidade de vagas e procedimentos de inscrição;\n- Organizar a participação nas atividades esportivas;\n- Garantir a segurança e a integridade das solicitações;\n- Cumprir obrigações legais e exercer regularmente direitos, quando aplicável.\n\nO tratamento observará as bases legais previstas na LGPD, conforme a finalidade e as circunstâncias de cada operação, incluindo procedimentos preliminares relacionados à participação solicitada pela titular ou responsável, cumprimento de obrigações legais e consentimento, quando aplicável.\n\nA ciência desta Política de Privacidade não representa autorização genérica para utilização dos dados pessoais em outras finalidades.',
        },
        {
          heading: '4. Dados de crianças e adolescentes',
          body: 'O tratamento de dados pessoais de menores de idade observará seu melhor interesse, sua segurança e sua privacidade.\n\nA pré-inscrição de atletas menores de 18 anos deverá ser realizada pelo responsável legal, conforme as regras de participação do PORTO FC.\n\nA participação definitiva dependerá da autorização do responsável legal.\n\nEventuais dados sensíveis, incluindo informações de saúde, serão solicitados somente quando necessários e tratados de acordo com as hipóteses legais aplicáveis.',
        },
        {
          heading: '5. Uso de imagem e voz',
          body: 'A utilização de imagens, fotografias, vídeos e gravações de voz para divulgação institucional será objeto de autorização específica e separada.\n\nNo caso de menores de idade, a autorização deverá ser concedida pelo responsável legal.\n\nA recusa ou revogação da autorização de uso de imagem e voz não impedirá a participação nas atividades esportivas do projeto.',
        },
        {
          heading: '6. Armazenamento e compartilhamento',
          body: 'O acesso aos dados pessoais é restrito à equipe autorizada do PORTO FC e aos prestadores de serviços necessários ao funcionamento da infraestrutura tecnológica.\n\nAtualmente, utilizamos:\n\n- **Cloudflare Pages:** hospedagem e distribuição do site e do painel administrativo;\n- **Render:** hospedagem e execução do sistema responsável pelo processamento das inscrições;\n- **Supabase:** armazenamento dos registros em banco de dados;\n- **WhatsApp:** comunicação com atletas e responsáveis legais;\n- **Instagram:** divulgação institucional do projeto.\n\nOs links para WhatsApp e Instagram direcionam o visitante a plataformas externas, sujeitas às respectivas políticas de privacidade.\n\nO PORTO FC não comercializa dados pessoais nem compartilha contatos com terceiros para fins publicitários.\n\nOs dados também poderão ser compartilhados quando necessário ao cumprimento de obrigações legais ou determinações de autoridades competentes.',
        },
        {
          heading: '7. Transferência internacional de dados',
          body: 'A infraestrutura tecnológica utilizada pelo PORTO FC inclui serviços hospedados fora do Brasil.\n\nAtualmente, o sistema de processamento das inscrições, hospedado no Render, e o banco de dados, hospedado no Supabase, utilizam infraestrutura localizada nos Estados Unidos, na região de Oregon.\n\nA Cloudflare utiliza uma infraestrutura global de distribuição de conteúdo.\n\nEssas operações podem envolver transferência internacional de dados pessoais e deverão observar os requisitos previstos na LGPD e nas regulamentações da Autoridade Nacional de Proteção de Dados (ANPD).',
        },
        {
          heading: '8. Prazo de armazenamento',
          body: 'Os dados das interessadas que não efetivarem sua inscrição serão mantidos por até 30 dias após o encerramento do respectivo processo de atendimento ou inscrição.\n\nApós esse período, os dados serão eliminados ou anonimizados, ressalvadas as hipóteses de conservação permitidas ou exigidas pela legislação.\n\nOs dados das atletas que ingressarem no projeto serão mantidos pelo período necessário à sua participação e ao cumprimento das obrigações aplicáveis.\n\nCópias de segurança poderão permanecer temporariamente armazenadas conforme os ciclos de retenção dos fornecedores, com acesso restrito e observância das medidas de segurança aplicáveis.',
        },
        {
          heading: '9. Segurança das informações',
          body: 'O PORTO FC adota medidas técnicas e administrativas destinadas à proteção dos dados pessoais contra acessos não autorizados, perda, alteração, divulgação e outras formas de tratamento inadequado.\n\nEntre as medidas adotadas estão:\n\n- Autenticação para acesso ao painel administrativo;\n- Restrição de acesso aos dados pessoais;\n- Comunicação por conexões criptografadas;\n- Controle de permissões dos usuários;\n- Proteção dos registros armazenados.\n\nNenhum sistema é completamente imune a riscos. Eventuais incidentes de segurança serão tratados conforme a legislação aplicável.',
        },
        {
          heading: '10. Direitos dos titulares',
          body: 'Nos termos da LGPD, atletas e responsáveis legais poderão solicitar, conforme aplicável:\n\n- Confirmação da existência de tratamento;\n- Acesso aos dados pessoais;\n- Correção de informações incompletas, inexatas ou desatualizadas;\n- Anonimização, bloqueio ou eliminação de dados desnecessários ou tratados irregularmente;\n- Portabilidade dos dados, conforme regulamentação aplicável;\n- Informações sobre compartilhamento;\n- Informações sobre as consequências de não fornecer consentimento;\n- Revogação do consentimento;\n- Eliminação dos dados tratados com consentimento, observadas as exceções legais;\n- Oposição ao tratamento realizado em desconformidade com a legislação.\n\nO titular também poderá apresentar petição à Autoridade Nacional de Proteção de Dados (ANPD), nos termos da legislação.',
        },
        {
          heading: '11. Cookies e informações de navegação',
          body: 'O site público do PORTO FC não utiliza atualmente cookies próprios de rastreamento, ferramentas de análise de audiência ou scripts de publicidade.\n\nOs prestadores de infraestrutura poderão tratar informações técnicas necessárias ao funcionamento, à segurança e à disponibilidade dos serviços, incluindo endereço IP, informações do navegador e registros de acesso.\n\nO painel administrativo utiliza armazenamento local do navegador para manter informações necessárias à sessão autenticada dos usuários autorizados.\n\nCaso sejam adotadas novas tecnologias de análise de navegação, publicidade ou rastreamento, esta política será atualizada e serão disponibilizados os mecanismos exigidos pela legislação.',
        },
        {
          heading: '12. Canal de atendimento',
          body: 'Para esclarecer dúvidas, exercer direitos ou solicitar informações relacionadas ao tratamento de dados pessoais, entre em contato pelo canal oficial de atendimento.\n\n**Responsável:** Nayara Santos Sousa Morais\n**WhatsApp:** [(61) 99108-2597](https://wa.me/5561991082597)\n**Link direto:** [https://wa.me/5561991082597](https://wa.me/5561991082597)',
        },
        {
          heading: '13. Atualizações desta política',
          body: 'Esta Política de Privacidade poderá ser atualizada sempre que houver alterações nas atividades do projeto, nos procedimentos de tratamento de dados ou na legislação aplicável.\n\nA versão vigente estará disponível no site oficial do PORTO FC:\n[https://portofc.pages.dev/](https://portofc.pages.dev/)\n\n**PORTO FC — Projeto Social de Futebol Feminino**',
        },
      ],
    },
    'termos-de-uso': {
      slug: 'termos-de-uso',
      eyebrow: 'INSTITUCIONAL',
      title: 'TERMOS DE USO',
      statusLabel: 'VERSÃO 1.0 · VIGÊNCIA A PARTIR DA PUBLICAÇÃO OFICIAL',
      intro:
        'Estes Termos de Uso estabelecem as condições de utilização do site oficial do PORTO FC, o funcionamento da lista de interesse e da pré-inscrição, e as orientações institucionais para participação no projeto.',
      sections: [
        {
          heading: '1. Sobre o PORTO FC',
          body: 'O PORTO FC é um projeto social independente de futebol feminino, atualmente sem CNPJ, com formalização institucional em andamento.\n\nNayara Santos Sousa Morais é a responsável pelo projeto. O acompanhamento das inscrições é realizado pela coordenação, com acesso restrito às pessoas autorizadas.\n\nEste site divulga as atividades, as categorias, os canais oficiais de contato e os procedimentos de manifestação de interesse e pré-inscrição.',
        },
        {
          heading: '2. Lista de interesse, pré-inscrição e matrícula definitiva',
          body: 'O PORTO FC organiza o ingresso em etapas distintas:\n\n- **Lista de interesse:** manifestação de interesse para receber informações quando novas vagas ou inscrições estiverem disponíveis;\n- **Pré-inscrição:** cadastro inicial realizado quando as inscrições estiverem abertas, utilizando o mesmo formulário;\n- **Matrícula definitiva:** etapa posterior com preenchimento da ficha oficial, entrega das autorizações necessárias, conferência e homologação pela coordenação.\n\nO envio do formulário de lista de interesse ou de pré-inscrição não confirma matrícula nem garante vaga no projeto.',
        },
        {
          heading: '3. Categorias, horários e locais de treino',
          body: 'As categorias atualmente divulgadas pelo PORTO FC são:\n\n- **Sub-15/17:** atletas de 14 a 17 anos, com treinos às segundas-feiras, das 20h às 22h, na Escola São José;\n- **Adulto:** atletas a partir de 18 anos, com treinos às quintas-feiras, das 21h às 22h30, na Escola Centrão.\n\nA inscrição e as atividades da categoria adulta são gratuitas. As condições de participação da categoria juvenil e eventuais orientações complementares sobre os locais de treino são informadas pela coordenação durante o atendimento.',
        },
        {
          heading: '4. Participação de menores e regras de convivência',
          body: 'A manifestação de interesse e a pré-inscrição de atletas menores de 18 anos devem ser realizadas pelo responsável legal.\n\nA participação definitiva de menores depende de autorização expressa e assinada pelo responsável legal na etapa oficial de matrícula.\n\nTodas as participantes devem zelar pelo respeito à equipe técnica, às colegas e aos espaços de treino, mantendo a assiduidade. Mais de duas faltas injustificadas podem resultar no desligamento do projeto.',
        },
        {
          heading: '5. Uso responsável do site e propriedade institucional',
          body: 'Ao utilizar o site e seus formulários, o usuário compromete-se a fornecer informações verdadeiras e atualizadas e a não praticar fraudes, envios automatizados abusivos, tentativas de acesso não autorizado ou ações que comprometam a disponibilidade dos serviços.\n\nA marca, o escudo, as fotografias e os conteúdos publicados no site pertencem ao PORTO FC ou são utilizados mediante autorização, não podendo ser reproduzidos para fins indevidos ou comerciais sem autorização prévia.',
        },
        {
          heading: '6. Privacidade, uso de imagem e canal de atendimento',
          body: 'O tratamento de dados pessoais observa a Política de Privacidade publicada no site oficial. A autorização para uso de imagem e voz para divulgação institucional é tratada em instrumento específico e separado, não sendo condição para participar das atividades esportivas.\n\nPara dúvidas sobre inscrições, categorias ou estes Termos de Uso, utilize o canal oficial de atendimento:\n\n**Responsável:** Nayara Santos Sousa Morais\n**WhatsApp:** [(61) 99108-2597](https://wa.me/5561991082597)\n**Link direto:** [https://wa.me/5561991082597](https://wa.me/5561991082597)\n\nEstes Termos de Uso poderão ser atualizados sempre que houver alterações nas atividades do projeto ou no funcionamento do site, mantendo-se a versão vigente disponível em [https://portofc.pages.dev/](https://portofc.pages.dev/).',
        },
      ],
    },
    'politica-de-cookies': {
      slug: 'politica-de-cookies',
      eyebrow: 'INSTITUCIONAL',
      title: 'POLÍTICA DE COOKIES',
      statusLabel: 'VERSÃO 1.0 · VIGÊNCIA A PARTIR DA PUBLICAÇÃO OFICIAL',
      intro:
        'Esta Política de Cookies explica a diferença entre cookies e armazenamento local do navegador, informa quais tecnologias são efetivamente utilizadas no site público e no painel administrativo do PORTO FC e orienta como gerenciar suas preferências.',
      sections: [
        {
          heading: '1. Diferença entre cookies e armazenamento local',
          body: 'Cookies são pequenos arquivos de texto gravados pelo navegador e enviados automaticamente ao servidor em requisições compatíveis, podendo ser usados para funcionamento técnico, preferências ou medição de audiência.\n\nO armazenamento local do navegador (localStorage e sessionStorage) permite guardar dados diretamente no dispositivo do usuário sem enviá-los automaticamente a cada requisição, sendo frequentemente utilizado para manter o estado de uma sessão autenticada.',
        },
        {
          heading: '2. Uso na landing page pública',
          body: 'Conforme verificação técnica do ambiente publicado, o site público do PORTO FC ([https://portofc.pages.dev/](https://portofc.pages.dev/)) não utiliza atualmente cookies próprios de rastreamento, ferramentas de analytics, pixels de conversão ou scripts de publicidade.\n\nO formulário de lista de interesse e pré-inscrição mantém os dados preenchidos apenas em memória durante o uso, sem gravar dados pessoais em cookies, localStorage ou sessionStorage.',
        },
        {
          heading: '3. Uso no painel administrativo',
          body: 'O painel administrativo de uso restrito da equipe autorizada do PORTO FC utiliza armazenamento local do navegador (localStorage) estritamente para manter as informações necessárias à sessão autenticada dos usuários autorizados.\n\nEsse mecanismo não é utilizado para rastreamento de visitantes da página pública nem para fins publicitários.',
        },
        {
          heading: '4. Fornecedores de infraestrutura e serviços externos',
          body: 'Os prestadores de infraestrutura utilizados para disponibilizar e proteger o site e o sistema de inscrições — **Cloudflare Pages**, **Render** e **Supabase** — podem tratar informações técnicas necessárias à entrega de conteúdo, segurança, disponibilidade e prevenção contra abusos, incluindo endereço IP, cabeçalhos do navegador e registros técnicos de acesso.\n\nOs links publicados para **WhatsApp** e **Instagram** direcionam o visitante para plataformas externas, que aplicam suas próprias políticas de privacidade e de cookies.',
        },
        {
          heading: '5. Gerenciamento de preferências e futuras atualizações',
          body: 'Você pode consultar, bloquear ou excluir cookies e dados de armazenamento local diretamente nas configurações do seu navegador. O bloqueio de armazenamento local no painel administrativo pode impedir a manutenção da sessão autenticada.\n\nCaso o PORTO FC venha a adotar cookies opcionais de análise de audiência, personalização ou publicidade no futuro, esta política será atualizada previamente e serão disponibilizados os mecanismos de transparência e gestão de preferências exigidos pela LGPD.',
        },
        {
          heading: '6. Canal de atendimento',
          body: 'Para dúvidas relacionadas a esta Política de Cookies ou ao tratamento de dados pessoais, consulte também a Política de Privacidade ou entre em contato pelo canal oficial:\n\n**Responsável:** Nayara Santos Sousa Morais\n**WhatsApp:** [(61) 99108-2597](https://wa.me/5561991082597)\n**Link direto:** [https://wa.me/5561991082597](https://wa.me/5561991082597)',
        },
      ],
    },
  },
};
