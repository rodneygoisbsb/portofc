import { useState } from 'react';
import { Camera, MessageCircle, Share2 } from 'lucide-react';
import { LandingCta } from './LandingCta';
import type { LandingContent } from './landingContent';

type ClosingProps = {
  contacts: LandingContent['contacts'];
  onInterest: () => void;
};

export function LandingClosing({ contacts, onInterest }: ClosingProps) {
  const [shareMessage, setShareMessage] = useState('');
  const [shareLink, setShareLink] = useState('');

  async function sharePage() {
    const url = new URL(window.location.href);
    url.hash = '';
    url.search = '';
    url.pathname = '/site';
    setShareMessage('');
    setShareLink('');

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Porto FC', url: url.href });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(url.href);
      setShareMessage('Link copiado.');
    } catch {
      setShareMessage('Copie o endereço para compartilhar.');
      setShareLink(url.href);
    }
  }

  return (
    <section id="contato" className="landing-section landing-closing" aria-labelledby="landing-closing-title">
      <div className="landing-shell landing-closing-inner">
        <div className="landing-closing-brand">
          <img className="landing-crest" src="/logo.png" width="128" height="164" alt="Escudo do Porto FC" loading="lazy" />
          <h2 id="landing-closing-title" className="landing-title landing-brush">Faça parte <em>dessa história.</em></h2>
        </div>
        <div className="landing-closing-action">
          <p className="landing-description">Manifeste seu interesse em jogar futebol ou futsal feminino no Porto FC.</p>
          <LandingCta onActivate={onInterest} />
        </div>
      </div>
      <footer className="landing-shell landing-footer">
        <span>Porto FC · Projeto social esportivo</span>
        <div className="landing-footer-actions">
          {contacts.whatsapp && <a href={contacts.whatsapp}><MessageCircle aria-hidden="true" />WhatsApp</a>}
          {contacts.instagram && <a href={contacts.instagram}><Camera aria-hidden="true" />Instagram</a>}
          <button type="button" onClick={sharePage}><Share2 aria-hidden="true" />Compartilhar</button>
        </div>
        <p role="status">
          {shareMessage}
          {shareLink && <> <a href={shareLink}>{shareLink}</a></>}
        </p>
      </footer>
    </section>
  );
}
