import { execFileSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';

const PG_CONTAINER = process.env.E2E_PG_CONTAINER || 'portofc-postgres';
const PG_USER = process.env.E2E_PG_USER || 'portofc_user';
const PG_DB = process.env.E2E_PG_DB || 'portofc_test';

function queryPostgres(sql: string): string {
  return execFileSync(
    'docker',
    ['exec', PG_CONTAINER, 'psql', '-U', PG_USER, '-d', PG_DB, '-tA', '-c', sql],
    { encoding: 'utf-8' },
  ).trim();
}

function cleanTestPreCadastros(): void {
  queryPostgres('DELETE FROM pre_cadastro_historico; DELETE FROM pre_cadastros;');
}

async function openInterestModal(page: Page): Promise<void> {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const heroCta = page.locator('#hero button').first();
  await expect(heroCta).toBeVisible();
  await heroCta.click();
  await expect(page.getByRole('dialog')).toBeVisible();
}

test.describe('PORTO FC — Fluxo E2E de Pré-Cadastro na Landing Page', () => {
  test.beforeEach(() => {
    cleanTestPreCadastros();
  });

  test('1. Cadastro adulto pela landing page persiste no PostgreSQL sem vazar PII no storage', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openInterestModal(page);

    // Etapa 1: Categoria Adulto
    await page.getByRole('radio', { name: /ADULTO/i }).click();
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();

    // Etapa 2: Dados
    await page.locator('#interest-athlete-name').fill('Atleta E2E Adulta');
    await page.locator('#interest-birth-date').fill('15051999');
    await page.locator('#interest-whatsapp').fill('61981112233');
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();

    // Etapa 3: Perfil esportivo
    await page.locator('#interest-played-futsal').selectOption('sim');
    await page.locator('#interest-court-position').selectOption('Ala');
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();

    // Etapa 4: Revisão e envio real
    await page.locator('#interest-privacy-consent').check({ force: true });

    const responsePromise = page.waitForResponse(
      res =>
        res.url().includes('/api/publico/pre-cadastros') &&
        res.request().method() === 'POST',
    );
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    const response = await responsePromise;
    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.status).toBe('RECEBIDO');

    await expect(
      page.getByRole('heading', { name: /INTERESSE REGISTRADO!/i }),
    ).toBeVisible();

    // Verifica persistência real no PostgreSQL isolado
    const row = queryPostgres(
      "SELECT categoria || '|' || nome_atleta || '|' || whatsapp || '|' || status || '|' || COALESCE(nome_responsavel, 'NULL') FROM pre_cadastros WHERE nome_atleta = 'Atleta E2E Adulta';",
    );
    expect(row).toBe('ADULTO|Atleta E2E Adulta|+5561981112233|RECEBIDO|NULL');

    // Garante ausência de PII em localStorage e sessionStorage
    const storageDump = await page.evaluate(() => ({
      local: JSON.stringify(window.localStorage),
      session: JSON.stringify(window.sessionStorage),
    }));
    expect(storageDump.local).not.toContain('Atleta E2E Adulta');
    expect(storageDump.local).not.toContain('98111');
    expect(storageDump.session).not.toContain('Atleta E2E Adulta');
    expect(storageDump.session).not.toContain('98111');
  });

  test('2. Cadastro juvenil (Sub-15/17) com responsável legal persiste no PostgreSQL', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openInterestModal(page);

    await page.getByRole('radio', { name: /SUB-15\/17/i }).click();
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();

    await expect(
      page.getByText(/responsável legal da atleta menor de idade/i),
    ).toBeVisible();

    await page.locator('#interest-athlete-name').fill('Atleta E2E Juvenil');
    await page.locator('#interest-birth-date').fill('10062011');
    await page.locator('#interest-guardian-name').fill('Responsavel E2E Teste');
    await page.locator('#interest-whatsapp').fill('61982223344');
    await page.locator('#interest-legal-guardian').check({ force: true });
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();

    await page.locator('#interest-played-futsal').selectOption('nao');
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();

    await page.locator('#interest-privacy-consent').check({ force: true });

    const responsePromise = page.waitForResponse(
      res =>
        res.url().includes('/api/publico/pre-cadastros') &&
        res.request().method() === 'POST',
    );
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    const response = await responsePromise;
    expect(response.status()).toBe(201);

    await expect(
      page.getByRole('heading', { name: /INTERESSE REGISTRADO!/i }),
    ).toBeVisible();

    const row = queryPostgres(
      "SELECT categoria || '|' || nome_atleta || '|' || nome_responsavel || '|' || declaracao_responsavel || '|' || whatsapp FROM pre_cadastros WHERE nome_atleta = 'Atleta E2E Juvenil';",
    );
    expect(row).toBe(
      'SUB_15_17|Atleta E2E Juvenil|Responsavel E2E Teste|true|+5561982223344',
    );
  });

  test('3. Validações dos campos obrigatórios impedem avanço com dados ausentes ou inválidos', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openInterestModal(page);

    // Botão continuar desabilitado sem categoria
    await expect(
      page.getByRole('button', { name: /^CONTINUAR$/i }),
    ).toBeDisabled();

    await page.getByRole('radio', { name: /SUB-15\/17/i }).click();
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();

    // Tenta avançar etapa 2 vazia
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();
    await expect(page.locator('#interest-athlete-name-error')).toBeVisible();
    await expect(page.locator('#interest-birth-date-error')).toBeVisible();
    await expect(page.locator('#interest-guardian-name-error')).toBeVisible();
    await expect(page.locator('#interest-whatsapp-error')).toBeVisible();
    await expect(page.locator('#interest-legal-guardian-error')).toBeVisible();

    // Idade incompatível (adulta tentando Sub-15/17)
    await page.locator('#interest-athlete-name').fill('Atleta Idade Errada');
    await page.locator('#interest-birth-date').fill('01012000');
    await page.locator('#interest-guardian-name').fill('Responsavel Teste');
    await page.locator('#interest-whatsapp').fill('61981112233');
    await page.locator('#interest-legal-guardian').check({ force: true });
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();
    await expect(page.locator('#interest-birth-date-error')).toContainText(
      /14 a 17 anos/i,
    );

    expect(queryPostgres('SELECT count(*) FROM pre_cadastros;')).toBe('0');
  });

  test('4. Falha de comunicação com a API preserva dados e reutiliza Idempotency-Key na nova tentativa', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openInterestModal(page);

    await page.getByRole('radio', { name: /ADULTO/i }).click();
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();

    await page.locator('#interest-athlete-name').fill('Atleta E2E Retry');
    await page.locator('#interest-birth-date').fill('20031998');
    await page.locator('#interest-whatsapp').fill('61983334455');
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();

    await page.locator('#interest-played-futsal').selectOption('sim');
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();
    await page.locator('#interest-privacy-consent').check({ force: true });

    const observedKeys: string[] = [];
    let failFirst = true;

    await page.route('**/api/publico/pre-cadastros', async route => {
      const key = route.request().headers()['idempotency-key'];
      if (key) observedKeys.push(key);
      if (failFirst) {
        failFirst = false;
        await route.abort('failed');
        return;
      }
      await route.continue();
    });

    // 1ª tentativa falha por rede
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();
    await expect(page.locator('.interest-submit-error')).toContainText(
      /Não foi possível conectar ao servidor/i,
    );
    // Dados preservados na revisão
    await expect(page.getByText('Atleta E2E Retry')).toBeVisible();

    // 2ª tentativa vai ao backend real com a mesma Idempotency-Key
    const retryResponse = page.waitForResponse(
      res =>
        res.url().includes('/api/publico/pre-cadastros') &&
        res.request().method() === 'POST',
    );
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();
    const res = await retryResponse;
    expect(res.status()).toBe(201);

    await expect(
      page.getByRole('heading', { name: /INTERESSE REGISTRADO!/i }),
    ).toBeVisible();

    expect(observedKeys).toHaveLength(2);
    expect(observedKeys[0]).toBe(observedKeys[1]);
    expect(
      queryPostgres(
        "SELECT count(*) FROM pre_cadastros WHERE nome_atleta = 'Atleta E2E Retry';",
      ),
    ).toBe('1');
  });

  test('5. Inscrições desabilitadas bloqueiam avanço e exibem aviso claro', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.route('**/api/publico/inscricoes/config', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          modo: 'LISTA_INTERESSE',
          habilitado: false,
          versaoPoliticaPrivacidade: '1.0',
          categorias: [
            {
              codigo: 'SUB_15_17',
              label: 'Sub-15/17',
              idadeMinima: 14,
              idadeMaxima: 17,
              horarioTreino: 'Segunda-feira, 20h às 22h',
              localTreino: 'Escola São José',
              exigeResponsavel: true,
            },
            {
              codigo: 'ADULTO',
              label: 'Adulto',
              idadeMinima: 18,
              idadeMaxima: null,
              horarioTreino: 'Quinta-feira, 21h às 22h30',
              localTreino: 'Escola Centrão',
              exigeResponsavel: false,
            },
          ],
        }),
      });
    });

    await openInterestModal(page);
    await expect(
      page.getByText(/temporariamente indisponíveis/i),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: /^CONTINUAR$/i }),
    ).toBeDisabled();
  });

  test('6. Prevenção de registros duplicados em cliques repetidos no botão de envio', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openInterestModal(page);

    await page.getByRole('radio', { name: /ADULTO/i }).click();
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();

    await page.locator('#interest-athlete-name').fill('Atleta E2E Sem Duplicar');
    await page.locator('#interest-birth-date').fill('12041997');
    await page.locator('#interest-whatsapp').fill('61984445566');
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();

    await page.locator('#interest-played-futsal').selectOption('sim');
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();
    await page.locator('#interest-privacy-consent').check({ force: true });

    let postCount = 0;
    await page.route('**/api/publico/pre-cadastros', async route => {
      if (route.request().method() === 'POST') {
        postCount += 1;
        await new Promise(resolve => setTimeout(resolve, 350));
      }
      await route.continue();
    });

    const submitBtn = page.locator('button[type="submit"]');
    await submitBtn.click();
    await expect(submitBtn).toBeDisabled();
    // Tenta cliques extras enquanto o envio está em andamento
    await submitBtn.dispatchEvent('click');
    await submitBtn.dispatchEvent('click');

    await expect(
      page.getByRole('heading', { name: /INTERESSE REGISTRADO!/i }),
    ).toBeVisible();

    expect(postCount).toBe(1);
    expect(
      queryPostgres(
        "SELECT count(*) FROM pre_cadastros WHERE nome_atleta = 'Atleta E2E Sem Duplicar';",
      ),
    ).toBe('1');
  });

  test('7. Funcionamento completo no mobile (390×844) com persistência real no PostgreSQL', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openInterestModal(page);

    await page.getByRole('radio', { name: /ADULTO/i }).click();
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();

    await page.locator('#interest-athlete-name').fill('Atleta E2E Mobile');
    await page.locator('#interest-birth-date').fill('08082001');
    await page.locator('#interest-whatsapp').fill('61985556677');
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();

    await page.locator('#interest-played-futsal').selectOption('nao');
    await page.getByRole('button', { name: /^CONTINUAR$/i }).click();
    await page.locator('#interest-privacy-consent').check({ force: true });

    const responsePromise = page.waitForResponse(
      res =>
        res.url().includes('/api/publico/pre-cadastros') &&
        res.request().method() === 'POST',
    );
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();
    const res = await responsePromise;
    expect(res.status()).toBe(201);

    await expect(
      page.getByRole('heading', { name: /INTERESSE REGISTRADO!/i }),
    ).toBeVisible();

    // Confirma ausência de overflow horizontal no mobile
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasOverflow).toBe(false);

    expect(
      queryPostgres(
        "SELECT count(*) FROM pre_cadastros WHERE nome_atleta = 'Atleta E2E Mobile';",
      ),
    ).toBe('1');
  });

  test('8. Acessibilidade, foco inicial, navegação por teclado (Tab) e fechamento via Escape', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const heroCta = page.locator('#hero button').first();
    await heroCta.focus();
    await page.keyboard.press('Enter');

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-modal', 'true');

    // Foco deve permanecer dentro do modal ao navegar com Tab
    await page.keyboard.press('Tab');
    const focusedInsideModal = await page.evaluate(() => {
      const modal = document.querySelector('[role="dialog"]');
      return Boolean(modal && modal.contains(document.activeElement));
    });
    expect(focusedInsideModal).toBe(true);

    // Fechar com Escape (sem dados preenchidos fecha direto e devolve foco ao CTA)
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('9. Páginas legais exibem Política v1.0, WhatsApp clicável, noindex e responsividade sem overflow', async ({
    page,
  }) => {
    const viewports = [
      { width: 1440, height: 900 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
    ];

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto('/politica-de-privacidade', { waitUntil: 'domcontentloaded' });

      await expect(
        page.getByRole('heading', { level: 1, name: /POLÍTICA DE PRIVACIDADE/i }),
      ).toBeVisible();
      await expect(page.getByText(/VERSÃO 1\.0 · VIGÊNCIA A PARTIR DE 20\/12\/2026/i)).toBeVisible();
      await expect(page.getByText(/Nayara Santos Sousa Morais/i).first()).toBeVisible();
      await expect(page.getByText(/responsável legal na categoria Sub-15\/17/i)).toBeVisible();
      await expect(page.getByText(/até 30 dias/i)).toBeVisible();

      const whatsappLink = page.locator('a[href="https://wa.me/5561991082597"]').first();
      await expect(whatsappLink).toBeVisible();
      await expect(whatsappLink).toHaveText(/\(61\) 99108-2597/);

      const robotsContent = await page
        .locator('meta[name="robots"]')
        .getAttribute('content');
      expect(robotsContent).toBe('noindex, nofollow');

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(hasOverflow).toBe(false);
    }

    // Valida navegação pelos links legais de Termos de Uso e Política de Cookies
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/termos-de-uso', { waitUntil: 'domcontentloaded' });
    await expect(
      page.getByRole('heading', { level: 1, name: /TERMOS DE USO/i }),
    ).toBeVisible();
    await expect(
      page.locator('a[href="https://wa.me/5561991082597"]').first(),
    ).toBeVisible();

    await page.goto('/politica-de-cookies', { waitUntil: 'domcontentloaded' });
    await expect(
      page.getByRole('heading', { level: 1, name: /POLÍTICA DE COOKIES/i }),
    ).toBeVisible();
    await expect(page.getByText(/localStorage/i).first()).toBeVisible();
  });
});
