import { expect, test, type Page } from '@playwright/test';

const ADMIN_BASE_URL = process.env.E2E_ADMIN_URL || 'http://localhost:5173';

async function advanceWarmupBudget(
  page: Page,
  totalMs = 260_000,
  stepMs = 5_000,
): Promise<void> {
  const steps = Math.ceil(totalMs / stepMs);
  for (let i = 0; i < steps; i += 1) {
    await page.clock.runFor(stepMs);
  }
}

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

    // Deve informar claramente que o sistema está sendo preparado, com título, texto auxiliar e cronômetro MM:SS
    await expect(page.getByText('Só mais um pouquinho!')).toBeVisible();
    await expect(
      page.getByText('Estamos preparando tudo para registrar seu interesse.'),
    ).toBeVisible();
    await expect(page.locator('.interest-warmup-timer')).toHaveText(/^\d{2}:\d{2}$/);

    // Ao ficar disponível, conclui com resposta real da API
    await expect(
      page.getByRole('heading', { name: /INTERESSE REGISTRADO!/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test('3. Banco indisponível (503 persistente): respeita orçamento de 240s, preserva dados e não exibe confirmação', async ({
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

    // Avança além do orçamento total de 240s para exercitar todas as retentativas e backoff progressivo
    await advanceWarmupBudget(page, 260_000, 5_000);

    await expect(page.locator('.interest-submit-error')).toContainText(
      /temporariamente indisponível/i,
    );
    const callsAtBudgetEnd = healthCalls;
    expect(callsAtBudgetEnd).toBeGreaterThanOrEqual(10);
    expect(callsAtBudgetEnd).toBeLessThanOrEqual(16);
    // Confirma que parou após estourar o orçamento de 240s / limite de tentativas (sem loop infinito),
    // mantendo-se abaixo do intervalo de 5 min (300s) do keep-alive periódico do formulário
    await page.clock.runFor(25_000);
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
    // Dados preenchidos e ciência marcada preservados em memória
    await expect(page.getByText('Atleta E2E Config Falha')).toBeVisible();
    await expect(page.locator('#interest-privacy-consent')).toBeChecked();

    // Config volta a ficar disponível com a MESMA versão vigente (1.0-minuta):
    // preserva a ciência já marcada pela usuária (sem falso aviso de atualização) e conclui o envio
    configShouldFail = false;
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    await expect(page.locator('#interest-privacy-consent-error')).toHaveCount(0);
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

    await advanceWarmupBudget(page, 260_000, 15_000);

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

    await advanceWarmupBudget(page, 260_000, 15_000);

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

    await advanceWarmupBudget(page, 260_000, 15_000);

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
    await page.clock.install();

    let calls = 0;
    await page.route('**/api/health', async route => {
      calls += 1;
      await route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<html><body>Proxy fallback</body></html>',
      });
    });

    await page.goto(ADMIN_BASE_URL, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('input[type="email"]')).toBeVisible();

    // Inicia explicitamente o ciclo na instância importada do módulo e acompanha sua conclusão
    await page.evaluate(async () => {
      const mod = await import('/src/services/healthService.ts');
      const win = window as unknown as {
        __adminHealthMod?: typeof mod;
        __adminWarmupDone?: boolean;
        __adminWarmupResult?: boolean;
      };
      win.__adminHealthMod = mod;
      win.__adminWarmupDone = false;
      void mod.warmupAdminBackend().then(res => {
        win.__adminWarmupResult = res;
        win.__adminWarmupDone = true;
      });
    });

    // Avança o relógio passo a passo até o ciclo encerrar com falha (<= 240s / 16 tentativas),
    // parando imediatamente dentro da janela de deduplicação de 15s após o término.
    let done = false;
    for (let i = 0; i < 60 && !done; i += 1) {
      await page.clock.runFor(5_000);
      done = await page.evaluate(
        () => Boolean((window as unknown as { __adminWarmupDone?: boolean }).__adminWarmupDone),
      );
    }

    expect(done).toBe(true);
    const firstResult = await page.evaluate(
      () => (window as unknown as { __adminWarmupResult?: boolean }).__adminWarmupResult,
    );
    expect(firstResult).toBe(false);

    const callsAfterFirstCycle = calls;
    expect(callsAfterFirstCycle).toBeGreaterThanOrEqual(1);

    // Dentro da janela de 15s após o término do ciclo com falha, deduplica sem disparar
    // nova requisição e retorna false (jamais true após falha).
    const dedupResult = await page.evaluate(async () => {
      const win = window as unknown as {
        __adminHealthMod: { warmupAdminBackend: () => Promise<boolean> };
      };
      return win.__adminHealthMod.warmupAdminBackend();
    });

    expect(dedupResult).toBe(false);
    expect(calls).toBe(callsAfterFirstCycle);
    await expect(page.locator('input[type="email"]')).toBeVisible();
  });

  test('14. Cold start de 140s com timeout, 502, 503 e 200 HTML recupera sem duplicar warmup e conclui envio', async ({
    page,
  }) => {
    await page.clock.install();

    let healthCalls = 0;
    const pendingResolvers: Array<() => void> = [];
    page.on('requestfailed', req => {
      if (req.url().includes('/api/health')) {
        while (pendingResolvers.length > 0) {
          pendingResolvers.shift()?.();
        }
      }
    });

    await page.route('**/api/health', async route => {
      healthCalls += 1;
      // Tentativas 1 e 2: simulam socket travado no Render (abortam em 45s cada -> ~96s acumulados)
      if (healthCalls <= 2) {
        await new Promise<void>(resolve => {
          pendingResolvers.push(resolve);
        });
        return;
      }
      // Tentativa 3 (~96s): 502 Bad Gateway (+6s = 102s)
      if (healthCalls === 3) {
        await route.fulfill({
          status: 502,
          contentType: 'text/html',
          body: '<html><body>502 Bad Gateway</body></html>',
        });
        return;
      }
      // Tentativa 4 (~102s): 503 Service Unavailable (+10s = 112s)
      if (healthCalls === 4) {
        await route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ status: 'DOWN', database: 'DOWN' }),
        });
        return;
      }
      // Tentativa 5 (~112s): 200 HTML intermediário do Render (+15s = 127s)
      if (healthCalls === 5) {
        await route.fulfill({
          status: 200,
          contentType: 'text/html',
          body: '<!doctype html><html><body>Starting service...</body></html>',
        });
        return;
      }
      // Tentativa 6 (~127s): 504 Gateway Timeout (+15s = 142s)
      if (healthCalls === 6) {
        await route.fulfill({
          status: 504,
          contentType: 'text/html',
          body: '<html><body>504 Gateway Timeout</body></html>',
        });
        return;
      }
      // Tentativa 7 (~142s, após cold start real de ~140s): backend pronto!
      await route.continue();
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const startTime = await page.evaluate(() => Date.now());
    await expect.poll(() => healthCalls).toBe(1);

    // Preenche o formulário enquanto o warmup single-flight está em andamento
    await fillAdultFormUntilReview(page, 'Atleta E2E ColdStart 140s');
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    await expect(page.getByText('Só mais um pouquinho!')).toBeVisible();
    await expect(
      page.getByText('Estamos preparando tudo para registrar seu interesse.'),
    ).toBeVisible();
    await expect(page.locator('.interest-warmup-timer')).toHaveText('00:00');
    await page.clock.runFor(5_000);
    await expect(page.locator('.interest-warmup-timer')).toHaveText('00:05');

    // Avança o relógio além dos 140s para atravessar timeouts + 502 + 503 + 200 HTML + 504 -> 200 UP
    for (let i = 0; i < 20 && healthCalls < 7; i += 1) {
      await page.clock.runFor(15_000);
    }
    await page.clock.runFor(100);

    const elapsedMs = await page.evaluate(origin => Date.now() - origin, startTime);
    expect(elapsedMs).toBeGreaterThanOrEqual(140_000);
    expect(healthCalls).toBe(7);

    await expect(
      page.getByRole('heading', { name: /INTERESSE REGISTRADO!/i }),
    ).toBeVisible();
  });

  test('15. Cold start de 180s recupera dentro do orçamento de 240s e preserva Idempotency-Key em falha temporária', async ({
    page,
  }) => {
    await page.clock.install();

    let healthCalls = 0;
    const pendingResolvers: Array<() => void> = [];
    page.on('requestfailed', req => {
      if (req.url().includes('/api/health')) {
        while (pendingResolvers.length > 0) {
          pendingResolvers.shift()?.();
        }
      }
    });

    await page.route('**/api/health', async route => {
      healthCalls += 1;
      // Tentativas 1 e 2: timeouts de 45s (~96s acumulados)
      if (healthCalls <= 2) {
        await new Promise<void>(resolve => {
          pendingResolvers.push(resolve);
        });
        return;
      }
      // Tentativa 3 (~96s): 504 (+6s)
      if (healthCalls === 3) {
        await route.fulfill({
          status: 504,
          contentType: 'text/plain',
          body: 'Gateway Timeout',
        });
        return;
      }
      // Tentativa 4 (~102s): 200 HTML (+10s)
      if (healthCalls === 4) {
        await route.fulfill({
          status: 200,
          contentType: 'text/html',
          body: '<html><body>Booting...</body></html>',
        });
        return;
      }
      // Tentativa 5 (~112s): 503 (+15s)
      if (healthCalls === 5) {
        await route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ status: 'DOWN', database: 'DOWN' }),
        });
        return;
      }
      // Tentativa 6 (~127s): 502 (+15s)
      if (healthCalls === 6) {
        await route.fulfill({
          status: 502,
          contentType: 'text/html',
          body: '<html><body>502 Bad Gateway</body></html>',
        });
        return;
      }
      // Tentativa 7 (~142s): 504 (+15s)
      if (healthCalls === 7) {
        await route.fulfill({
          status: 504,
          contentType: 'text/plain',
          body: 'Gateway Timeout',
        });
        return;
      }
      // Tentativa 8 (~165s): 200 HTML (+15s -> >= 180s)
      if (healthCalls === 8) {
        await route.fulfill({
          status: 200,
          contentType: 'text/html',
          body: '<html><body>Almost ready...</body></html>',
        });
        return;
      }
      // Tentativa 9 (>= 180s e < 240s): backend UP dentro do mesmo ciclo single-flight
      await route.continue();
    });

    const idempotencyKeys: string[] = [];
    let postAttempts = 0;
    await page.route('**/api/publico/pre-cadastros', async route => {
      postAttempts += 1;
      const key = route.request().headers()['idempotency-key'] ?? '';
      idempotencyKeys.push(key);
      if (postAttempts === 1) {
        await route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Indisponível momentaneamente' }),
        });
        return;
      }
      await route.continue();
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const startTime = await page.evaluate(() => Date.now());
    await fillAdultFormUntilReview(page, 'Atleta E2E ColdStart 180s');
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    await expect(page.getByText('Só mais um pouquinho!')).toBeVisible();
    await expect(
      page.getByText('Estamos preparando tudo para registrar seu interesse.'),
    ).toBeVisible();
    await expect(page.locator('.interest-warmup-timer')).toHaveText('00:00');

    // Avança o relógio em passos de 5s até a tentativa 9 (>= 180s e < 240s) concluir e disparar o 1º POST
    for (let i = 0; i < 46 && healthCalls < 9; i += 1) {
      await page.clock.runFor(5_000);
    }
    await page.clock.runFor(100);

    const elapsedMs = await page.evaluate(origin => Date.now() - origin, startTime);
    expect(elapsedMs).toBeGreaterThanOrEqual(180_000);
    expect(elapsedMs).toBeLessThan(240_000);
    expect(healthCalls).toBe(9);

    // 1º POST sofreu 503 transitório: preserva dados e permite reenvio com a MESMA Idempotency-Key
    await expect(page.locator('.interest-submit-error')).toBeVisible();
    await expect(page.getByText('Atleta E2E ColdStart 180s')).toBeVisible();

    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    await expect(
      page.getByRole('heading', { name: /INTERESSE REGISTRADO!/i }),
    ).toBeVisible();

    expect(idempotencyKeys.length).toBe(2);
    expect(idempotencyKeys[0]).not.toBe('');
    expect(idempotencyKeys[1]).toBe(idempotencyKeys[0]);
  });

  test('16. Cold start de 180s com 503 imediato (sem timeout de 45s) não encerra prematuramente e conclui envio', async ({
    page,
  }) => {
    await page.clock.install();

    let healthCalls = 0;
    let recoveredAtMs = 0;
    let startTime = 0;

    await page.route('**/api/health', async route => {
      healthCalls += 1;
      const now = await page.evaluate(() => Date.now());
      const elapsed = startTime > 0 ? now - startTime : 0;

      // Todas as respostas anteriores a 180s retornam 503 imediatamente (0ms de espera)
      if (elapsed < 180_000) {
        await route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ status: 'DOWN', database: 'DOWN' }),
        });
        return;
      }

      recoveredAtMs = elapsed;
      await route.continue();
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    startTime = await page.evaluate(() => Date.now());
    await expect.poll(() => healthCalls).toBe(1);

    await fillAdultFormUntilReview(page, 'Atleta E2E Fast503 180s');
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    await expect(page.getByText('Só mais um pouquinho!')).toBeVisible();
    await expect(
      page.getByText('Estamos preparando tudo para registrar seu interesse.'),
    ).toBeVisible();
    await expect(page.locator('.interest-warmup-timer')).toHaveText('00:00');

    // Avança o relógio em passos de 1s (precisão exata do backoff 2/4/6/10/15/15/20s)
    // até o backend recuperar após 180s dentro do mesmo ciclo de 240s
    for (let i = 0; i < 210 && recoveredAtMs === 0; i += 1) {
      await page.clock.runFor(1_000);
    }
    await page.clock.runFor(100);

    expect(recoveredAtMs).toBeGreaterThanOrEqual(180_000);
    expect(recoveredAtMs).toBeLessThan(240_000);
    expect(healthCalls).toBeGreaterThanOrEqual(13);
    expect(healthCalls).toBeLessThanOrEqual(16);

    await expect(
      page.getByRole('heading', { name: /INTERESSE REGISTRADO!/i }),
    ).toBeVisible();
  });

  test('17. Novo ciclo após esgotamento do orçamento de 240s preserva dados preenchidos e conclui ao recuperar', async ({
    page,
  }) => {
    await page.clock.install();

    let healthCalls = 0;
    let backendOnline = false;

    await page.route('**/api/health', async route => {
      healthCalls += 1;
      if (!backendOnline) {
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
    await fillAdultFormUntilReview(page, 'Atleta E2E Novo Ciclo');
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    // Esgota completamente o 1º ciclo (240s / 16 tentativas)
    await advanceWarmupBudget(page, 260_000, 5_000);

    await expect(page.locator('.interest-submit-error')).toContainText(
      /temporariamente indisponível/i,
    );
    const callsAfterFirstCycle = healthCalls;
    expect(callsAfterFirstCycle).toBeGreaterThanOrEqual(10);
    expect(callsAfterFirstCycle).toBeLessThanOrEqual(16);

    // Dados preenchidos permanecem intactos no resumo
    await expect(page.getByText('Atleta E2E Novo Ciclo')).toBeVisible();

    // Backend volta ao ar e a usuária aciona um novo ciclo clicando novamente em ENVIAR INTERESSE
    backendOnline = true;
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    await expect(
      page.getByRole('heading', { name: /INTERESSE REGISTRADO!/i }),
    ).toBeVisible();
    expect(healthCalls).toBeGreaterThan(callsAfterFirstCycle);
  });

  test('18. Ciência marcada durante cold start permanece válida ao recuperar com a mesma versão (sem falso aviso)', async ({
    page,
  }) => {
    let backendReady = false;

    await page.route('**/api/health', async route => {
      if (!backendReady) {
        await route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ status: 'DOWN', database: 'DOWN' }),
        });
        return;
      }
      await route.continue();
    });

    await page.route('**/api/publico/inscricoes/config', async route => {
      if (!backendReady) {
        await route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Inicializando...' }),
        });
        return;
      }
      await route.continue();
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    // Preenche e marca ciência enquanto backend ainda está em cold start
    await fillAdultFormUntilReview(page, 'Atleta E2E Ciencia ColdStart');
    await expect(page.locator('#interest-privacy-consent')).toBeChecked();

    // Backend fica pronto com a mesma versão publicada (1.0-minuta)
    backendReady = true;
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    // Não deve exibir falso aviso de política atualizada nem perder a marcação
    await expect(page.locator('#interest-privacy-consent-error')).toHaveCount(0);
    await expect(
      page.getByRole('heading', { name: /INTERESSE REGISTRADO!/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test('19. Divergência real de versão da política após marcação durante cold start desmarca e bloqueia envio', async ({
    page,
  }) => {
    let configAvailable = false;
    let postAttempted = false;

    await page.route('**/api/publico/inscricoes/config', async route => {
      if (!configAvailable) {
        await route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Inicializando...' }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          modo: 'LISTA_INTERESSE',
          habilitado: true,
          versaoPoliticaPrivacidade: '2.0-oficial',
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

    page.on('request', req => {
      if (req.url().includes('/api/publico/pre-cadastros') && req.method() === 'POST') {
        postAttempted = true;
      }
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await fillAdultFormUntilReview(page, 'Atleta E2E Divergencia Real');
    await expect(page.locator('#interest-privacy-consent')).toBeChecked();

    // Backend responde com nova versão (2.0-oficial != 1.0-minuta publicada)
    configAvailable = true;
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    await expect(page.locator('#interest-privacy-consent')).not.toBeChecked();
    await expect(page.locator('#interest-privacy-consent-error')).toContainText(/2\.0-oficial/i);
    await expect(page.locator('.interest-submit-error')).toContainText(/Recarregue a página/i);
    expect(postAttempted).toBe(false);
    await expect(page.getByText('Atleta E2E Divergencia Real')).toBeVisible();
  });

  test('20. Desmarcação voluntária da ciência bloqueia envio e nunca remarca automaticamente', async ({
    page,
  }) => {
    let postAttempted = false;
    page.on('request', req => {
      if (req.url().includes('/api/publico/pre-cadastros') && req.method() === 'POST') {
        postAttempted = true;
      }
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await fillAdultFormUntilReview(page, 'Atleta E2E Desmarcacao');

    // Usuária desmarca voluntariamente a ciência
    await page.locator('#interest-privacy-consent').uncheck({ force: true });
    await expect(page.locator('#interest-privacy-consent')).not.toBeChecked();

    // Botão de envio permanece desabilitado sem ciência marcada
    await expect(page.getByRole('button', { name: /ENVIAR INTERESSE/i })).toBeDisabled();
    expect(postAttempted).toBe(false);

    // Somente após nova marcação explícita o envio é liberado e concluído
    await page.locator('#interest-privacy-consent').check({ force: true });
    await expect(page.getByRole('button', { name: /ENVIAR INTERESSE/i })).toBeEnabled();
    await page.getByRole('button', { name: /ENVIAR INTERESSE/i }).click();

    await expect(
      page.getByRole('heading', { name: /INTERESSE REGISTRADO!/i }),
    ).toBeVisible();
    expect(postAttempted).toBe(true);
  });
});
