import { expect, test, type Page } from '@playwright/test';

const ADMIN_BASE_URL = process.env.E2E_ADMIN_URL || 'http://localhost:5173';

async function fillAdultFormUntilReview(page: Page, name: string): Promise<void> {
  const heroCta = page.locator('#hero button').first();
  await expect(heroCta).toBeVisible();
  await heroCta.click();
  await expect(page.getByRole('dialog')).toBeVisible();

  await page.getByRole('radio', { name: /ADULTO/i }).click();
  await page.getByRole('button', { name: /^CONTINUAR$/i }).click();

  await page.locator('#interest-athlete-name').fill(name);
  await page.locator('#interest-birth-date').fill('15051999');
  await page.locator('#interest-whatsapp').fill('61981112233');
  await page.getByRole('button', { name: /^CONTINUAR$/i }).click();

  await page.locator('#interest-played-futsal').selectOption('sim');
  await page.getByRole('button', { name: /^CONTINUAR$/i }).click();

  await page.locator('#interest-privacy-consent').check({ force: true });
}

test.describe('PORTO FC — Inicialização Antecipada (Render Cold Start)', () => {
  test('1. Backend disponível imediatamente: warmup dispara 1x na abertura da landing sem abrir formulário', async ({
    page,
  }) => {
    let healthCalls = 0;
    page.on('request', req => {
      if (req.url().includes('/api/health') && req.method() === 'GET') {
        healthCalls += 1;
      }
    });

    const healthResponse = page.waitForResponse(
      res => res.url().includes('/api/health') && res.request().method() === 'GET',
    );
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const res = await healthResponse;

    expect(res.status()).toBe(200);
    expect(healthCalls).toBe(1);
    await expect(page.locator('#landing-hero-title')).toBeVisible();
  });

  test('2. Backend em inicialização: permite preenchimento, exibe mensagem de preparação e conclui ao ficar pronto', async ({
    page,
  }) => {
    let healthAttempt = 0;

    await page.route('**/api/health', async route => {
      healthAttempt += 1;
      if (healthAttempt <= 2) {
        // Simula Render ainda inicializando (503 temporário)
        await new Promise(resolve => setTimeout(resolve, 400));
        await route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ status: 'DOWN', database: 'DOWN' }),
        });
        return;
      }
      // Na 3ª tentativa, o backend está pronto
      await route.continue();
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await fillAdultFormUntilReview(page, 'Atleta E2E Cold Start');

    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    // Deve informar claramente que o sistema está sendo preparado
    await expect(
      page.getByText('Estamos preparando o sistema. Aguarde um instante.'),
    ).toBeVisible();

    // Ao ficar disponível, conclui com resposta real da API
    await expect(
      page.getByRole('heading', { name: /INTERESSE REGISTRADO!/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test('3. Banco indisponível (503 persistente): respeita orçamento de 90s, preserva dados e não exibe confirmação', async ({
    page,
  }) => {
    await page.clock.install();

    let healthCalls = 0;
    await page.route('**/api/health', async route => {
      healthCalls += 1;
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ status: 'DOWN', database: 'DOWN' }),
      });
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await fillAdultFormUntilReview(page, 'Atleta E2E Banco Fora');

    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    // Avança o orçamento total de 90s em passos para exercitar o backoff progressivo
    for (let step = 0; step < 12; step += 1) {
      await page.clock.runFor(10_000);
    }

    await expect(page.locator('.interest-submit-error')).toContainText(
      /temporariamente indisponível/i,
    );
    const callsAtBudgetEnd = healthCalls;
    expect(callsAtBudgetEnd).toBeGreaterThanOrEqual(4);
    // Confirma que parou após estourar o orçamento de 90s (sem loop infinito)
    await page.clock.runFor(30_000);
    expect(healthCalls).toBe(callsAtBudgetEnd);
    // Dados preservados em memória e sem confirmação falsa
    await expect(page.getByText('Atleta E2E Banco Fora')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: /INTERESSE REGISTRADO!/i }),
    ).toHaveCount(0);
  });

  test('4. Formulário aberto por mais de 15 minutos verifica a cada 5 min e interrompe ao fechar', async ({
    page,
  }) => {
    await page.clock.install();

    let healthCalls = 0;
    await page.route('**/api/health', async route => {
      healthCalls += 1;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ status: 'UP', database: 'UP' }),
      });
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect.poll(() => healthCalls).toBe(1);

    // Abre o formulário
    await page.locator('#hero button').first().click();
    await expect(page.getByRole('dialog')).toBeVisible();

    const callsWhenOpened = healthCalls;

    // Avança 16 minutos (deve disparar pings em 5m, 10m e 15m -> +3 chamadas)
    await page.clock.runFor(5 * 60 * 1000 + 100);
    await expect.poll(() => healthCalls).toBe(callsWhenOpened + 1);

    await page.clock.runFor(5 * 60 * 1000 + 100);
    await expect.poll(() => healthCalls).toBe(callsWhenOpened + 2);

    await page.clock.runFor(5 * 60 * 1000 + 100);
    await expect.poll(() => healthCalls).toBe(callsWhenOpened + 3);

    // Fecha o formulário (Escape) e avança mais 11 minutos -> nenhuma nova chamada
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    const callsAfterClose = healthCalls;
    await page.clock.runFor(11 * 60 * 1000);
    expect(healthCalls).toBe(callsAfterClose);
  });

  test('5. Aba minimizada interrompe verificações e reaberta retoma o keep-alive', async ({
    page,
  }) => {
    await page.clock.install();

    let healthCalls = 0;
    await page.route('**/api/health', async route => {
      healthCalls += 1;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ status: 'UP', database: 'UP' }),
      });
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect.poll(() => healthCalls).toBe(1);

    // Abre o formulário
    await page.locator('#hero button').first().click();
    await expect(page.getByRole('dialog')).toBeVisible();

    // Simula aba oculta/minimizada
    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        get: () => 'hidden',
      });
      document.dispatchEvent(new Event('visibilitychange'));
    });

    const callsWhenHidden = healthCalls;

    // Avança 12 minutos com a aba oculta -> 0 chamadas
    await page.clock.runFor(12 * 60 * 1000);
    expect(healthCalls).toBe(callsWhenHidden);

    // Reabre a aba -> dispara verificação imediata (já passaram > 4 min) e retoma ciclo de 5 min
    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        get: () => 'visible',
      });
      document.dispatchEvent(new Event('visibilitychange'));
    });

    await expect.poll(() => healthCalls).toBe(callsWhenHidden + 1);

    await page.clock.runFor(5 * 60 * 1000 + 100);
    await expect.poll(() => healthCalls).toBe(callsWhenHidden + 2);
  });

  test('6. Abertura do painel administrativo dispara GET /api/health 1x e preserva fluxo de autenticação', async ({
    page,
  }) => {
    let adminHealthCalls = 0;
    await page.route('**/api/health', async route => {
      adminHealthCalls += 1;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ status: 'UP', database: 'UP' }),
      });
    });

    await page.goto(ADMIN_BASE_URL, { waitUntil: 'networkidle' });

    // Verifica que o health check foi disparado exatamente 1 vez (deduplicado mesmo em Strict Mode)
    await expect.poll(() => adminHealthCalls).toBe(1);

    // Verifica que a tela de autenticação do painel foi preservada
    await expect(page.locator('input[type="email"]')).toBeVisible();
  });

  test('7. Falha ao carregar configuração pública interrompe envio sem usar fallback e preserva dados', async ({
    page,
  }) => {
    let configShouldFail = true;
    let postAttempted = false;

    await page.route('**/api/publico/inscricoes/config', async route => {
      if (configShouldFail) {
        await route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Configuração temporariamente indisponível' }),
        });
        return;
      }
      await route.continue();
    });

    page.on('request', req => {
      if (req.url().includes('/api/publico/pre-cadastros') && req.method() === 'POST') {
        postAttempted = true;
      }
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await fillAdultFormUntilReview(page, 'Atleta E2E Config Falha');

    // Tenta enviar enquanto /config falha -> deve interromper antes do POST
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    await expect(page.locator('.interest-submit-error')).toContainText(
      /Não foi possível validar as configurações atuais de inscrição/i,
    );
    expect(postAttempted).toBe(false);
    // Dados preenchidos preservados em memória
    await expect(page.getByText('Atleta E2E Config Falha')).toBeVisible();

    // Config volta a ficar disponível -> exige confirmação de ciência na versão oficial carregada e conclui
    configShouldFail = false;
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    await expect(page.locator('#interest-privacy-consent')).not.toBeChecked();
    await expect(page.locator('#interest-privacy-consent-error')).toContainText(
      /Política de Privacidade foi atualizada/i,
    );
    expect(postAttempted).toBe(false);

    // Após nova confirmação explícita da ciência, envia com sucesso
    await page.locator('#interest-privacy-consent').check({ force: true });
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    await expect(
      page.getByRole('heading', { name: /INTERESSE REGISTRADO!/i }),
    ).toBeVisible();
    expect(postAttempted).toBe(true);
  });

  test('8. Alteração da versão da política após ciência exige nova confirmação e preserva dados', async ({
    page,
  }) => {
    let policyVersion = '1.0-minuta';
    const submittedVersions: string[] = [];

    await page.route('**/api/publico/inscricoes/config', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          modo: 'LISTA_INTERESSE',
          habilitado: true,
          versaoPoliticaPrivacidade: policyVersion,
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

    await page.route('**/api/publico/pre-cadastros', async route => {
      const payload = route.request().postDataJSON() as { versaoPoliticaPrivacidade: string };
      submittedVersions.push(payload.versaoPoliticaPrivacidade);

      if (payload.versaoPoliticaPrivacidade !== '2.0-oficial') {
        policyVersion = '2.0-oficial';
        await route.fulfill({
          status: 409,
          contentType: 'application/json',
          body: JSON.stringify({
            status: 409,
            code: 'VERSAO_POLITICA_DESATUALIZADA',
            message: 'A versão da Política de Privacidade informada não corresponde à versão vigente.',
          }),
        });
        return;
      }

      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          id: '11111111-2222-4333-8444-555555555555',
          tipo: 'LISTA_INTERESSE',
          status: 'RECEBIDO',
          criadoEm: new Date().toISOString(),
          mensagem: 'Solicitação registrada com sucesso.',
        }),
      });
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await fillAdultFormUntilReview(page, 'Atleta E2E Politica Nova');

    // 1º envio com versão 1.0-minuta recebe 409 VERSAO_POLITICA_DESATUALIZADA
    // Como o documento publicado ainda é 1.0-minuta e a API passou a exigir 2.0-oficial,
    // bloqueia consentimento sobre texto desatualizado e orienta recarregar a página.
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    await expect(page.locator('#interest-privacy-consent')).not.toBeChecked();
    await expect(page.locator('#interest-privacy-consent-error')).toContainText(
      /2\.0-oficial/i,
    );
    await expect(page.locator('.interest-submit-error')).toContainText(
      /Recarregue a página/i,
    );
    // Dados preservados em memória
    await expect(page.getByText('Atleta E2E Politica Nova')).toBeVisible();

    // Mesmo marcando novamente o checkbox com documento desatualizado, não envia payload divergente
    await page.locator('#interest-privacy-consent').check({ force: true });
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();
    expect(submittedVersions).toEqual(['1.0-minuta']);
  });

  test('9. HTTP 200 contendo HTML não indica disponibilidade', async ({ page }) => {
    await page.clock.install();
    let postAttempted = false;

    await page.route('**/api/health', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: '<!doctype html><html><body>Starting service...</body></html>',
      });
    });

    page.on('request', req => {
      if (req.url().includes('/api/publico/pre-cadastros') && req.method() === 'POST') {
        postAttempted = true;
      }
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await fillAdultFormUntilReview(page, 'Atleta E2E Html200');
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    await page.clock.runFor(95_000);

    await expect(page.locator('.interest-submit-error')).toContainText(
      /temporariamente indisponível/i,
    );
    expect(postAttempted).toBe(false);
    await expect(page.getByText('Atleta E2E Html200')).toBeVisible();
  });

  test('10. HTTP 200 com JSON inválido não indica disponibilidade', async ({ page }) => {
    await page.clock.install();
    let postAttempted = false;

    await page.route('**/api/health', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '{"status": "UP", quebrado',
      });
    });

    page.on('request', req => {
      if (req.url().includes('/api/publico/pre-cadastros') && req.method() === 'POST') {
        postAttempted = true;
      }
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await fillAdultFormUntilReview(page, 'Atleta E2E JsonInvalido');
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    await page.clock.runFor(95_000);

    await expect(page.locator('.interest-submit-error')).toContainText(
      /temporariamente indisponível/i,
    );
    expect(postAttempted).toBe(false);
    await expect(page.getByText('Atleta E2E JsonInvalido')).toBeVisible();
  });

  test('11. HTTP 200 com database DOWN não indica disponibilidade', async ({ page }) => {
    await page.clock.install();
    let postAttempted = false;

    await page.route('**/api/health', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ status: 'UP', database: 'DOWN' }),
      });
    });

    page.on('request', req => {
      if (req.url().includes('/api/publico/pre-cadastros') && req.method() === 'POST') {
        postAttempted = true;
      }
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await fillAdultFormUntilReview(page, 'Atleta E2E DbDown200');
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    await page.clock.runFor(95_000);

    await expect(page.locator('.interest-submit-error')).toContainText(
      /temporariamente indisponível/i,
    );
    expect(postAttempted).toBe(false);
    await expect(page.getByText('Atleta E2E DbDown200')).toBeVisible();
  });

  test('12. Falha inicial (HTML 200 + 503) seguida de recuperação conclui envio com sucesso', async ({
    page,
  }) => {
    let attempts = 0;

    await page.route('**/api/health', async route => {
      attempts += 1;
      if (attempts === 1) {
        await route.fulfill({
          status: 200,
          contentType: 'text/html',
          body: '<html><body>Cold start</body></html>',
        });
        return;
      }
      if (attempts === 2) {
        await route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ status: 'DOWN', database: 'DOWN' }),
        });
        return;
      }
      await route.continue();
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await fillAdultFormUntilReview(page, 'Atleta E2E Recuperacao');
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    await expect(
      page.getByRole('heading', { name: /INTERESSE REGISTRADO!/i }),
    ).toBeVisible({ timeout: 15_000 });
    expect(attempts).toBeGreaterThanOrEqual(3);
  });

  test('13. Painel administrativo: deduplicação após falha nunca retorna true e rejeita 200 HTML', async ({
    page,
  }) => {
    let calls = 0;
    await page.route('**/api/health', async route => {
      calls += 1;
      await route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<html><body>Proxy fallback</body></html>',
      });
    });

    await page.goto(ADMIN_BASE_URL, { waitUntil: 'networkidle' });
    await expect.poll(() => calls).toBe(1);

    // Invoca warmupAdminBackend() duas vezes consecutivas na mesma instância do módulo:
    // 1ª chamada recebe 200 HTML -> retorna false; 2ª dentro da janela de 15s deduplica
    // sem disparar nova chamada e retorna false (jamais true após falha).
    const callsBeforeEval = calls;
    const [firstResult, dedupResult] = await page.evaluate(async () => {
      const mod = await import('/src/services/healthService.ts');
      const r1 = await mod.warmupAdminBackend();
      const r2 = await mod.warmupAdminBackend();
      return [r1, r2] as const;
    });

    expect(firstResult).toBe(false);
    expect(dedupResult).toBe(false);
    expect(calls - callsBeforeEval).toBeLessThanOrEqual(1);
    await expect(page.locator('input[type="email"]')).toBeVisible();
  });
});
