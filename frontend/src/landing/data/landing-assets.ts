/* ==========================================================================
   Porto FC — Registro Centralizado de Recursos Visuais da Landing Page v2.0
   Centraliza caminhos, textos alternativos e metadados de enquadramento por
   responsabilidade, preservando os arquivos originais no repositório.
   ========================================================================== */

import crestOutlineCrown from '../../assets/landing/brand/crest-outline-crown.svg';
import crestOutlineFootball from '../../assets/landing/brand/crest-outline-football.svg';
import crestOutlineLaurelLeft from '../../assets/landing/brand/crest-outline-laurel-left.svg';
import crestOutlineLaurelRight from '../../assets/landing/brand/crest-outline-laurel-right.svg';
import crestOutlineShield from '../../assets/landing/brand/crest-outline-shield.svg';
import officialCrestWebp from '../../assets/landing/brand/escudo-oficial.webp';
import heroCourtWebp from '../../assets/landing/hero/hero-court.webp';
import heroPlayerWebp from '../../assets/landing/hero/hero-player.webp';
import heroWhatsAppIcon from '../../assets/landing/hero/hero-whatsapp.svg';
import projectAthletesCutoutWebp from '../../assets/landing/project/athletes-cutout.webp';
import projectEditorialCrosses from '../../assets/landing/project/editorial-crosses.svg';
import categorySubPhotoWebp from '../../assets/landing/categories/sub-15-17.webp';
import categorySubShadow from '../../assets/landing/categories/shadow-sub-15-17.svg';
import categorySubWatermarkPorto from '../../assets/landing/categories/watermark-porto.svg';
import categoryAdultoPhotoWebp from '../../assets/landing/categories/adulto-goleira.webp';
import categoryAdultoShadow from '../../assets/landing/categories/shadow-adulto-goleira.svg';
import communityScenePhotoWebp from '../../assets/landing/community/scene.webp';
import communityGroupCutoutWebp from '../../assets/landing/community/group-cutout.webp';
import closingThreeAthletesWebp from '../../assets/landing/closing/three-athletes.webp';
import iconInstagram from '../../assets/landing/shared/footer-instagram.svg';
import iconLinkedIn from '../../assets/landing/shared/footer-linkedin.svg';
import iconWhatsApp from '../../assets/landing/shared/footer-whatsapp.svg';

export type LandingImageAsset = {
  src: string;
  mobileSrc?: string;
  alt: string;
  objectPosition?: string;
  aspectRatio?: string;
};

export type LandingGalleryPhoto = {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  objectPosition?: string;
};

const galleryWebpModules = import.meta.glob<string>(
  '../../assets/landing/gallery/*.webp',
  { eager: true, import: 'default' },
);

const galleryPhotoMeta: Record<
  string,
  { alt?: string; width: number; height: number; objectPosition?: string }
> = {
  '01': { width: 929, height: 1280, objectPosition: 'center 20%' },
  '02': { width: 963, height: 1280, objectPosition: 'center 20%' },
  '03': { width: 930, height: 1280, objectPosition: 'center 20%' },
  '04': { width: 1280, height: 839, objectPosition: 'center center', alt: 'Elenco completo do Porto FC reunido na quadra à noite.' },
  '05': { width: 939, height: 1280, objectPosition: 'center 20%' },
  '06': { width: 961, height: 1280, objectPosition: 'center 20%' },
  '07': { width: 1280, height: 718, objectPosition: 'center center' },
  '08': { width: 960, height: 1280, objectPosition: 'center 20%' },
  '09': { width: 853, height: 1280, objectPosition: 'center 20%' },
  '10': { width: 853, height: 1280, objectPosition: 'center 20%' },
  '11': { width: 960, height: 1280, objectPosition: 'center 20%' },
  '12': { width: 852, height: 1280, objectPosition: 'center 20%' },
  '13': { width: 1280, height: 854, objectPosition: 'center center' },
  '14': { width: 960, height: 1280, objectPosition: 'center 20%' },
  '15': { width: 960, height: 1280, objectPosition: 'center 20%' },
  '16': { width: 852, height: 1280, objectPosition: 'center 20%' },
  '17': { width: 1280, height: 852, objectPosition: 'center center', alt: 'Atletas e treinador do Porto FC celebrando conquista com troféu.' },
};

const galleryPreferredOrder = ['04', '17', '07', '13', '05', '09', '16', '01', '02', '03', '06', '08', '10', '11', '12', '14', '15'];

const galleryById = new Map<string, string>();
Object.entries(galleryWebpModules).forEach(([path, src]) => {
  const match = path.match(/([^/]+)\.webp$/);
  if (match) galleryById.set(match[1], src);
});

const orderedGalleryIds = [
  ...galleryPreferredOrder.filter(id => galleryById.has(id)),
  ...[...galleryById.keys()].filter(id => !galleryPreferredOrder.includes(id)).sort(),
];

const galleryPhotos: readonly LandingGalleryPhoto[] = orderedGalleryIds.map((id, index) => {
  const meta = galleryPhotoMeta[id];
  return {
    id,
    src: galleryById.get(id)!,
    alt: meta?.alt ?? `Registro real do Porto FC em quadra — foto ${index + 1}`,
    width: meta?.width ?? 1280,
    height: meta?.height ?? 853,
    objectPosition: meta?.objectPosition ?? 'center center',
  };
});

export const landingAssets = {
  brand: {
    /** Escudo reduzido oficial (Figma 354:608 — Marca / Escudo reduzido / A · Outline) */
    crestOutline: {
      crown: crestOutlineCrown,
      shield: crestOutlineShield,
      football: crestOutlineFootball,
      laurelLeft: crestOutlineLaurelLeft,
      laurelRight: crestOutlineLaurelRight,
      aspectRatio: '160 / 180',
    },
    /** Escudo institucional colorido oficial otimizado em WebP (usado no Rodapé 399:51) */
    officialCrest: {
      src: officialCrestWebp,
      alt: 'Escudo oficial do Porto FC',
      aspectRatio: '325 / 412',
    } satisfies LandingImageAsset,
  },

  hero: {
    /**
     * Cenário da quadra sem atletas (Figma 430:989) otimizado em WebP (87 KB);
     * arquivo original `hero-court-original.png` (1,7 MB) preservado.
     */
    courtBackground: {
      src: heroCourtWebp,
      alt: '',
      objectPosition: 'center center',
      aspectRatio: '1536 / 1024',
    } satisfies LandingImageAsset,
    courtWidth: 1536,
    courtHeight: 1024,
    /**
     * Jogadora recortada independente (Figma 430:1065 — recorte interno 562 × 900 px)
     * otimizada em WebP com transparência (145 KB, 1034 × 1656 RGBA);
     * arquivo original `hero-player-original.png` (5,5 MB) preservado.
     */
    playerCutout: {
      src: heroPlayerWebp,
      alt: 'Atleta do Porto FC com uniforme preto e dourado em primeiro plano na quadra.',
      objectPosition: 'right bottom',
      aspectRatio: '562 / 900',
    } satisfies LandingImageAsset,
    playerWidth: 1034,
    playerHeight: 1656,
    /** Ícone oficial do WhatsApp no botão Entrar em contato (Figma 430:1042) */
    whatsappIcon: heroWhatsAppIcon,
    /** Alias compatível com LandingContent */
    cinematicBackground: {
      src: heroCourtWebp,
      alt: 'Quadra esportiva iluminada do Porto FC.',
      objectPosition: 'center center',
      aspectRatio: '1536 / 1024',
    } satisfies LandingImageAsset,
  },

  project: {
    /**
     * Recorte P&B das duas atletas com contorno azul integrado (Figma 355:3386).
     * Como o contorno acompanha exatamente a silhueta do recorte, ambos permanecem
     * associados em `athletesCutout` (WebP otimizado de 193 KB; original PNG 2 MB preservado).
     */
    athletesCutout: {
      src: projectAthletesCutoutWebp,
      alt: 'Duas atletas do Porto FC se abraçam sorrindo com a bola em quadra.',
      objectPosition: 'center bottom',
      aspectRatio: '1654 / 1322',
    } satisfies LandingImageAsset,
    /** Cruzamentos editoriais independentes (Figma 355:3410) */
    editorialCrosses: projectEditorialCrosses,
  },

  categories: {
    sub1517: {
      photo: {
        src: categorySubPhotoWebp,
        alt: 'Atleta do Porto FC com uniforme verde número 12, vista de costas.',
        objectPosition: 'center bottom',
        aspectRatio: '744 / 1024',
      } satisfies LandingImageAsset,
      shadow: categorySubShadow,
      watermarkSvg: categorySubWatermarkPorto,
      width: 744,
      height: 1024,
    },
    adulto: {
      photo: {
        src: categoryAdultoPhotoWebp,
        alt: 'Goleira da categoria adulto do Porto FC com uniforme verde segurando um troféu.',
        objectPosition: 'center bottom',
        aspectRatio: '900 / 1200',
      } satisfies LandingImageAsset,
      shadow: categoryAdultoShadow,
      width: 900,
      height: 1200,
    },
  },

  community: {
    /**
     * Cenário fotográfico (412:973) e recorte transparente do grupo (386:3520)
     * em WebP otimizado com dimensões idênticas (1920 × 1077 px) para alinhamento
     * 1:1 sem desalinhamento; arquivos originais (2,1 MB + 7,1 MB) preservados.
     */
    sceneBackground: {
      src: communityScenePhotoWebp,
      alt: 'Equipe completa do Porto FC reunida em campo com a bandeira do time.',
      objectPosition: 'center bottom',
      aspectRatio: '1920 / 1077',
    } satisfies LandingImageAsset,
    groupCutout: {
      src: communityGroupCutoutWebp,
      alt: 'Atletas e comissão técnica do Porto FC reunidas com a bandeira do time.',
      objectPosition: 'center bottom',
      aspectRatio: '1920 / 1077',
    } satisfies LandingImageAsset,
    width: 1920,
    height: 1077,
  },

  gallery: {
    photos: galleryPhotos,
  },

  closing: {
    /**
     * Recorte transparente das três atletas (Figma 293:185 / 403:181) otimizado em WebP
     * (243 KB, 1200 × 1595 RGBA); original `sections/close-photo-three.png` (6,8 MB) preservado.
     */
    threeAthletes: {
      src: closingThreeAthletesWebp,
      alt: 'Três atletas do Porto FC comemorando juntas com as mãos erguidas em quadra.',
      objectPosition: 'center bottom',
      aspectRatio: '1200 / 1595',
    } satisfies LandingImageAsset,
    width: 1200,
    height: 1595,
  },

  shared: {
    socialIcons: {
      instagram: iconInstagram,
      whatsapp: iconWhatsApp,
      linkedin: iconLinkedIn,
    },
  },
} as const;
