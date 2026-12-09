import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import ctaArrow from '../../assets/landing/intro/cta-arrow.svg';
import crest from '../../assets/landing/intro/escudo-oficial.png';
import menuIcon from '../../assets/landing/intro/menu.svg';
import { LandingCta } from './LandingCta';

const links = [
  { id: 'projeto', text: 'O Projeto' },
  { id: 'categorias', text: 'Categorias' },
  { id: 'como-funciona', text: 'Como Funciona' },
  { id: 'contato', text: 'Contato' },
];

export function LandingHeader({ onInterest }: { onInterest: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [activeSection, setActiveSection] = useState<string>();
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let compactOnScroll = window.scrollY >= 80;
    setCompact(compactOnScroll);

    function updateHeader() {
      const nextCompact = window.scrollY >= 80;
      if (nextCompact === compactOnScroll) return;
      compactOnScroll = nextCompact;
      setCompact(nextCompact);
    }

    window.addEventListener('scroll', updateHeader, { passive: true });
    return () => window.removeEventListener('scroll', updateHeader);
  }, []);

  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>('#landing-main > section[id]')];
    let observer: IntersectionObserver | undefined;

    function observeSections() {
      observer?.disconnect();
      const viewportHeight = document.documentElement.clientHeight;
      const readingLine = Math.round(viewportHeight / 3);
      observer = new IntersectionObserver(() => {
        const section = sections.find(element => {
          const { top, bottom } = element.getBoundingClientRect();
          return top <= readingLine && bottom > readingLine;
        });
        setActiveSection(section?.id);
      }, { rootMargin: `-${readingLine}px 0px -${viewportHeight - readingLine - 1}px 0px` });
      sections.forEach(section => observer?.observe(section));
    }

    observeSections();
    window.addEventListener('resize', observeSections);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', observeSections);
    };
  }, []);

  function closeOnEscape(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape' && menuOpen) {
      setMenuOpen(false);
      menuButton.current?.focus();
    }
  }

  return (
    <header
      className="landing-header group/header pointer-events-none sticky top-0 z-[2] h-[72px]
        min-[768px]:h-[calc(84px+var(--wide-header-extension,0px))]"
      data-compact={compact}
      onKeyDown={closeOnEscape}
    >
      <div className="landing-header-bar pointer-events-auto relative h-[72px] bg-(--navy) min-[768px]:h-[84px]
        group-data-[compact=true]/header:h-[68px] motion-safe:transition-[height] motion-safe:duration-[220ms]
        after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-(--gold)
        after:opacity-0 after:shadow-[0_5px_12px_#050d1a66] group-data-[compact=true]/header:after:opacity-100
        motion-safe:after:transition-opacity motion-safe:after:duration-[220ms]">
        <div className="landing-header-inner relative mx-auto grid h-full w-full max-w-[1440px]
          grid-cols-[1fr_auto_1fr] items-center px-[16px] min-[1200px]:max-w-none">
          <a
            className="landing-brand absolute top-(--landing-crest-top) left-[16px] z-[1] origin-top-left
              motion-safe:transition-[transform,opacity] motion-safe:duration-[220ms] motion-safe:ease-out
              group-data-[compact=true]/header:pointer-events-none group-data-[compact=true]/header:opacity-0
              group-data-[compact=true]/header:scale-90
              min-[768px]:group-data-[compact=true]/header:[transform:scale(var(--landing-crest-compact-scale))]"
            href="#hero"
            aria-label="Porto FC, início"
            aria-hidden={compact || undefined}
            tabIndex={compact ? -1 : undefined}
            onClick={() => setMenuOpen(false)}
          >
            <img className="landing-crest block w-[56.55px]" src={crest} alt="" width="325" height="412" />
          </a>
          <span
            className="landing-brand-name col-start-2 font-[family-name:var(--font-barlow-condensed)] text-[2rem]
              leading-none font-bold tracking-[.0375rem] uppercase min-[768px]:hidden"
            aria-hidden="true"
          >
            Porto FC
          </span>
          <button
            ref={menuButton}
            className="landing-menu-toggle col-start-3 grid size-[44px] place-items-center justify-self-end
              cursor-pointer rounded-[9px] bg-(--blue) min-[768px]:hidden"
            type="button"
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuOpen}
            aria-controls="landing-navigation"
            onClick={() => setMenuOpen(open => !open)}
          >
            {menuOpen ? <X size={24} aria-hidden="true" /> : <img src={menuIcon} alt="" width="24" height="24" />}
          </button>
          <nav
            id="landing-navigation"
            aria-label="Menu principal"
            data-open={menuOpen}
            className="absolute inset-x-0 top-full grid border-b border-(--rule) bg-(--navy) p-4 font-[family-name:var(--font-inter)] text-base/[1.375] font-semibold data-[open=false]:hidden
              min-[768px]:static min-[768px]:col-start-2 min-[768px]:flex min-[768px]:items-center min-[768px]:justify-between min-[768px]:border-0 min-[768px]:p-0 min-[768px]:data-[open=false]:flex"
          >
            {links.map(({ id, text }) => (
              <a
                key={id}
                className="group/link flex min-h-[44px] items-center px-[10px] text-(--ice) hover:text-(--light-gold)
                  focus-visible:text-(--light-gold) aria-[current=location]:text-(--light-gold) min-[768px]:px-0
                  motion-safe:transition-colors motion-safe:duration-[220ms]"
                href={'#' + id}
                aria-current={activeSection === id ? 'location' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <span className="relative after:absolute after:inset-x-0 after:-bottom-1 after:h-[2px] after:origin-left
                  after:scale-x-0 after:bg-(--gold) group-hover/link:after:scale-x-100
                  group-focus-visible/link:after:scale-x-100 group-aria-[current=location]/link:after:scale-x-100
                  motion-safe:after:transition-transform motion-safe:after:duration-[220ms]">
                  {text}
                </span>
              </a>
            ))}
          </nav>
          <LandingCta onActivate={onInterest} arrow={ctaArrow} mouseHoverEffect />
        </div>
      </div>
    </header>
  );
}
