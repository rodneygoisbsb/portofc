import { expect, test } from '@playwright/test';

const CAPTURE_DIR = process.env.MOMENTS_SCREENSHOT_DIR;

test.describe('Seção 06 — Momentos reais (alinhamento Figma v2.0)', () => {
  test('1. Responsividade, medidas e ausência de overflow em 360, 390, 768, 1055, 1440, 1600 e 1920 px', async ({
    page,
  }) => {
    const viewports = [
      { width: 360, height: 780 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1055, height: 900 },
      { width: 1440, height: 900 },
      { width: 1600, height: 900 },
      { width: 1920, height: 1080 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto('/', { waitUntil: 'domcontentloaded' });

      const section = page.locator('#momentos');
      await section.scrollIntoViewIfNeeded();
      await page.waitForTimeout(350);

      await expect(section.locator('.landing-moments-kicker')).toHaveText('PORTO EM QUADRA');
      await expect(section.locator('#landing-moments-title')).toHaveText('MOMENTOS REAIS.');
      await expect(section.getByRole('button', { name: /VER TODAS AS FOTOS/i })).toHaveCount(0);
      await expect(section.locator('.landing-moments-arrow')).toHaveCount(0);
      await expect(section.locator('.landing-moment-item')).toHaveCount(12);
      await expect(section.locator('.landing-moments-counter')).toHaveText('01 / 12 fotos');

      // Verifica dimensões da barra de progresso (400×4 desktop/tablet, 192×4 mobile)
      const progressBox = await section.locator('.landing-moments-progress-track').boundingBox();
      expect(progressBox).not.toBeNull();
      expect(Math.round(progressBox!.height)).toBe(4);
      expect(Math.round(progressBox!.width)).toBe(vp.width >= 768 ? 400 : 192);

      // Verifica dimensões exatas em 1440px e 390px
      if (vp.width === 1440) {
        const trackBox = await section.locator('.landing-moments-track').boundingBox();
        const photoBox = await section.locator('.landing-moment-item').first().boundingBox();
        expect(Math.round(trackBox!.width)).toBe(1248);
        expect(Math.round(trackBox!.height)).toBe(510);
        expect(Math.round(photoBox!.height)).toBe(460);
        if (CAPTURE_DIR) {
          await section.screenshot({ path: `${CAPTURE_DIR}/momentos-v2-desktop-1440.png` });
        }
      }

      if (vp.width === 390) {
        const trackBox = await section.locator('.landing-moments-track').boundingBox();
        const photoBox = await section.locator('.landing-moment-item').first().boundingBox();
        expect(Math.round(trackBox!.width)).toBe(342);
        expect(Math.round(photoBox!.height)).toBe(200);
        if (CAPTURE_DIR) {
          await section.screenshot({ path: `${CAPTURE_DIR}/momentos-v2-mobile-390.png` });
        }
      }

      // Ausência de overflow horizontal na página inteira
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(hasOverflow, `Overflow horizontal detectado em ${vp.width}px`).toBe(false);
    }
  });

  test('2. Arraste horizontal com mouse, hover scale(1.04) sem layout shift e navegação por teclado', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const section = page.locator('#momentos');
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);

    const track = section.locator('.landing-moments-track');
    const firstItem = section.locator('.landing-moment-item').first();
    const firstImg = firstItem.locator('.landing-moment-img');
    const counter = section.locator('.landing-moments-counter');
    const segment = section.locator('.landing-moments-progress-segment');

    // Hover scale(1.04) sem alterar largura ocupada pelo item no trilho
    const widthBeforeHover = (await firstItem.boundingBox())!.width;
    await firstItem.hover();
    await page.waitForTimeout(260);
    const widthDuringHover = (await firstItem.boundingBox())!.width;
    const transformDuringHover = await firstImg.evaluate(
      el => window.getComputedStyle(el).transform,
    );
    expect(Math.abs(widthDuringHover - widthBeforeHover)).toBeLessThan(1);
    expect(transformDuringHover).toContain('1.04');

    // Arraste horizontal com mouse não deve abrir ampliação acidentalmente
    const trackBox = (await track.boundingBox())!;
    const segmentBeforeDrag = (await segment.boundingBox())!;
    await page.mouse.move(trackBox.x + trackBox.width * 0.7, trackBox.y + trackBox.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(trackBox.x + trackBox.width * 0.2, trackBox.y + trackBox.height * 0.5, {
      steps: 10,
    });
    await page.mouse.up();
    await page.waitForTimeout(260);

    await expect(section.locator('.landing-moments-lightbox')).not.toHaveAttribute('open', '');
    await expect(counter).not.toHaveText('01 / 12 fotos');

    const segmentAfterDrag = (await segment.boundingBox())!;
    expect(Math.abs(segmentAfterDrag.width - segmentBeforeDrag.width)).toBeLessThan(1);
    expect(segmentAfterDrag.x).toBeGreaterThan(segmentBeforeDrag.x);

    // Navegação por teclado (Home -> 01, ArrowRight -> 02, ArrowLeft -> 01)
    await track.focus();
    await page.keyboard.press('Home');
    await page.waitForTimeout(350);
    await expect(counter).toHaveText('01 / 12 fotos');

    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(350);
    await expect(counter).toHaveText('02 / 12 fotos');

    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(350);
    await expect(counter).toHaveText('01 / 12 fotos');
  });

  test('3. Ampliação desktop e mobile: foto exata, FECHAR ×, sem contador, navegação circular, Escape e bloqueio de scroll', async ({
    page,
  }) => {
    // Desktop 1440
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const section = page.locator('#momentos');
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);

    const secondItem = section.locator('.landing-moment-item').nth(1);
    const secondSrc = await secondItem.locator('img').getAttribute('src');
    const firstSrc = await section.locator('.landing-moment-item').first().locator('img').getAttribute('src');
    const lastSrc = await section.locator('.landing-moment-item').last().locator('img').getAttribute('src');

    await secondItem.click();

    const dialog = section.locator('.landing-moments-lightbox');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.landing-lightbox-counter')).toHaveCount(0);
    await expect(dialog.getByRole('button', { name: /Fechar ampliação/i })).toHaveText('FECHAR ×');
    await expect(dialog.locator('.landing-lightbox-img')).toHaveAttribute('src', secondSrc!);

    // Scroll do fundo bloqueado
    const bodyOverflow = await page.evaluate(() => document.body.style.overflow);
    expect(bodyOverflow).toBe('hidden');

    // Setas 48x48 no desktop posicionadas sobre as bordas da foto
    const prevBtn = dialog.getByRole('button', { name: 'Foto anterior' });
    const nextBtn = dialog.getByRole('button', { name: 'Próxima foto' });
    const prevBox = (await prevBtn.boundingBox())!;
    const imgBox = (await dialog.locator('.landing-lightbox-img').boundingBox())!;
    expect(Math.round(prevBox.width)).toBe(48);
    expect(Math.round(prevBox.height)).toBe(48);
    expect(prevBox.x).toBeGreaterThanOrEqual(imgBox.x);
    expect(prevBox.x).toBeLessThanOrEqual(imgBox.x + 24);

    if (CAPTURE_DIR) {
      await page.waitForTimeout(260);
      await page.screenshot({ path: `${CAPTURE_DIR}/momentos-v2-lightbox-desktop-1440.png` });
    }

    // Navegação circular: foto 2 -> foto 1 -> foto 12 -> foto 1
    await prevBtn.click();
    await expect(dialog.locator('.landing-lightbox-img')).toHaveAttribute('src', firstSrc!);

    await prevBtn.click();
    await expect(dialog.locator('.landing-lightbox-img')).toHaveAttribute('src', lastSrc!);

    await nextBtn.click();
    await expect(dialog.locator('.landing-lightbox-img')).toHaveAttribute('src', firstSrc!);

    // Escape fecha e libera scroll
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    const overflowRestored = await page.evaluate(() => document.body.style.overflow);
    expect(overflowRestored).toBe('');

    // Mobile 390
    await page.setViewportSize({ width: 390, height: 844 });
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);

    await section.locator('.landing-moment-item').first().click();
    await expect(dialog).toBeVisible();
    const mobilePrevBox = (await prevBtn.boundingBox())!;
    expect(Math.round(mobilePrevBox.width)).toBe(44);
    expect(Math.round(mobilePrevBox.height)).toBe(44);

    if (CAPTURE_DIR) {
      await page.waitForTimeout(260);
      await page.screenshot({ path: `${CAPTURE_DIR}/momentos-v2-lightbox-mobile-390.png` });
    }

    await dialog.getByRole('button', { name: /Fechar ampliação/i }).click();
    await expect(dialog).toBeHidden();
  });

  test('4. Respeita prefers-reduced-motion sem animações ou transições', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const section = page.locator('#momentos');
    await section.scrollIntoViewIfNeeded();

    const transitionDuration = await section
      .locator('.landing-moment-img')
      .first()
      .evaluate(el => window.getComputedStyle(el).transitionDuration);
    expect(transitionDuration).toBe('0s');
  });
});
