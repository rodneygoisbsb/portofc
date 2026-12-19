import { execFileSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';

const ADMIN_BASE_URL = process.env.E2E_ADMIN_URL || 'http://localhost:5173';
const API_BASE_URL = process.env.E2E_API_URL || 'http://localhost:8081';

const TEST_PASSWORD = 'SenhaE2E@2026';
const ADMIN_EMAIL = 'admin.e2e@portofc.local';
const GESTOR_EMAIL = 'gestor.e2e@portofc.local';
const PROF_EMAIL = 'prof.e2e@portofc.local';

function runPsql(sql: string): void {
  execFileSync(
    'docker',
    ['exec', '-i', 'portofc-postgres', 'psql', '-U', 'portofc_user', '-d', 'portofc_test', '-v', 'ON_ERROR_STOP=1'],
    { input: sql, stdio: ['pipe', 'pipe', 'pipe'] },
  );
}

function seedTestDatabase(): void {
  const sql = `
    CREATE EXTENSION IF NOT EXISTS pgcrypto;

    DELETE FROM pre_cadastro_historico;
    DELETE FROM pre_cadastros;

    INSERT INTO usuarios_sistema (nome, email, senha_hash, cargo, perfil, status, criado_em, atualizado_em)
    VALUES
      ('Nayara Admin E2E', '${ADMIN_EMAIL}', crypt('${TEST_PASSWORD}', gen_salt('bf', 10)), 'Coordenadora Geral', 'ADMIN', 'ATIVO', NOW(), NOW()),
      ('Tainara Gestora E2E', '${GESTOR_EMAIL}', crypt('${TEST_PASSWORD}', gen_salt('bf', 10)), 'Gestora de Inscrições', 'GESTOR', 'ATIVO', NOW(), NOW()),
      ('Carla Professora E2E', '${PROF_EMAIL}', crypt('${TEST_PASSWORD}', gen_salt('bf', 10)), 'Treinadora', 'PROFESSOR', 'ATIVO', NOW(), NOW())
    ON CONFLICT (email) DO UPDATE SET
      senha_hash = EXCLUDED.senha_hash,
      perfil = EXCLUDED.perfil,
      status = 'ATIVO';

    INSERT INTO pre_cadastros (
      id, tipo, categoria, nome_atleta, data_nascimento, whatsapp,
      nome_responsavel, declaracao_responsavel, possui_experiencia, posicao,
      versao_politica_privacidade, ciencia_privacidade_em, status, chave_idempotencia, criado_em, atualizado_em
    ) VALUES
      ('10000000-0000-4000-8000-000000000001', 'LISTA_INTERESSE', 'ADULTO', 'Beatriz Silva Adulta', '1998-04-12', '61991000001', NULL, NULL, TRUE, 'GOLEIRA', '1.0-minuta', NOW() - INTERVAL '1 hour', 'RECEBIDO', '20000000-0000-4000-8000-000000000001', NOW() - INTERVAL '1 hour', NOW() - INTERVAL '1 hour'),
      ('10000000-0000-4000-8000-000000000002', 'PRE_INSCRICAO', 'SUB_15_17', 'Helena Costa Juvenil', '2011-08-20', '61991000002', 'Marcos Costa', TRUE, TRUE, 'ALA', '1.0-minuta', NOW() - INTERVAL '2 hours', 'RECEBIDO', '20000000-0000-4000-8000-000000000002', NOW() - INTERVAL '2 hours', NOW() - INTERVAL '2 hours'),
      ('10000000-0000-4000-8000-000000000003', 'LISTA_INTERESSE', 'ADULTO', 'Camila Rocha', '1996-11-03', '61991000003', NULL, NULL, FALSE, 'FIXA', '1.0-minuta', NOW() - INTERVAL '3 hours', 'EM_CONTATO', '20000000-0000-4000-8000-000000000003', NOW() - INTERVAL '3 hours', NOW() - INTERVAL '3 hours'),
      ('10000000-0000-4000-8000-000000000004', 'PRE_INSCRICAO', 'SUB_15_17', 'Sofia Almeida', '2010-02-15', '61991000004', 'Patricia Almeida', TRUE, TRUE, 'PIVO', '1.0-minuta', NOW() - INTERVAL '4 hours', 'AGUARDANDO_FICHA', '20000000-0000-4000-8000-000000000004', NOW() - INTERVAL '4 hours', NOW() - INTERVAL '4 hours'),
      ('10000000-0000-4000-8000-000000000005', 'LISTA_INTERESSE', 'ADULTO', 'Larissa Mendes', '2000-06-25', '61991000005', NULL, NULL, TRUE, 'INDEFINIDA', '1.0-minuta', NOW() - INTERVAL '5 hours', 'ENCERRADO', '20000000-0000-4000-8000-000000000005', NOW() - INTERVAL '5 hours', NOW() - INTERVAL '5 hours'),
      ('10000000-0000-4000-8000-000000000006', 'LISTA_INTERESSE', 'ADULTO', 'Fernanda Lima', '1999-01-19', '61991000006', NULL, NULL, TRUE, 'ALA', '1.0-minuta', NOW() - INTERVAL '6 hours', 'RECEBIDO', '20000000-0000-4000-8000-000000000006', NOW() - INTERVAL '6 hours', NOW() - INTERVAL '6 hours'),
      ('10000000-0000-4000-8000-000000000007', 'LISTA_INTERESSE', 'SUB_15_17', 'Manuela Duarte', '2011-05-09', '61991000007', 'Renata Duarte', TRUE, FALSE, NULL, '1.0-minuta', NOW() - INTERVAL '7 hours', 'RECEBIDO', '20000000-0000-4000-8000-000000000007', NOW() - INTERVAL '7 hours', NOW() - INTERVAL '7 hours'),
      ('10000000-0000-4000-8000-000000000008', 'PRE_INSCRICAO', 'ADULTO', 'Juliana Ferreira', '1997-09-30', '61991000008', NULL, NULL, TRUE, 'FIXA', '1.0-minuta', NOW() - INTERVAL '8 hours', 'RECEBIDO', '20000000-0000-4000-8000-000000000008', NOW() - INTERVAL '8 hours', NOW() - INTERVAL '8 hours'),
      ('10000000-0000-4000-8000-000000000009', 'LISTA_INTERESSE', 'ADULTO', 'Gabriela Nunes', '2001-12-10', '61991000009', NULL, NULL, FALSE, 'ALA', '1.0-minuta', NOW() - INTERVAL '9 hours', 'RECEBIDO', '20000000-0000-4000-8000-000000000009', NOW() - INTERVAL '9 hours', NOW() - INTERVAL '9 hours'),
      ('10000000-0000-4000-8000-000000000010', 'LISTA_INTERESSE', 'SUB_15_17', 'Laura Oliveira', '2010-07-04', '61991000010', 'Sandra Oliveira', TRUE, TRUE, 'GOLEIRA', '1.0-minuta', NOW() - INTERVAL '10 hours', 'EM_CONTATO', '20000000-0000-4000-8000-000000000010', NOW() - INTERVAL '10 hours', NOW() - INTERVAL '10 hours'),
      ('10000000-0000-4000-8000-000000000011', 'LISTA_INTERESSE', 'ADULTO', 'Mariana Souza Pag2', '1995-03-22', '61991000011', NULL, NULL, TRUE, 'PIVO', '1.0-minuta', NOW() - INTERVAL '11 hours', 'RECEBIDO', '20000000-0000-4000-8000-000000000011', NOW() - INTERVAL '11 hours', NOW() - INTERVAL '11 hours'),
      ('10000000-0000-4000-8000-000000000012', 'PRE_INSCRICAO', 'SUB_15_17', 'Valentina Reis Pag2', '2011-10-18', '61991000012', 'Eduardo Reis', TRUE, FALSE, 'INDEFINIDA', '1.0-minuta', NOW() - INTERVAL '12 hours', 'RECEBIDO', '20000000-0000-4000-8000-000000000012', NOW() - INTERVAL '12 hours', NOW() - INTERVAL '12 hours');
  `;
  runPsql(sql);
}

async function loginAdminPanel(page: Page, email: string): Promise<void> {
  await page.goto(ADMIN_BASE_URL, { waitUntil: 'domcontentloaded' });
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(TEST_PASSWORD);
  await page.getByRole('button', { name: 'Entrar no Sistema' }).click();
  await expect(page.locator('aside nav')).toBeVisible({ timeout: 15_000 });
}

test.describe('PORTO FC — Módulo Administrativo Lista de Interesse', () => {
  test.beforeAll(() => {
    seedTestDatabase();
  });

  test('1. Controle de acesso por perfil e posicionamento no menu lateral (imediatamente antes de Alunos)', async ({
    page,
    request,
  }) => {
    // ADMIN vê Lista de Interesse imediatamente antes de Alunos
    await loginAdminPanel(page, ADMIN_EMAIL);
    const adminLabels = await page.locator('aside nav button').allTextContents();
    const idxLista = adminLabels.findIndex(t => t.includes('Lista de Interesse'));
    const idxAlunos = adminLabels.findIndex(t => t.includes('Alunos'));
    expect(idxLista).toBeGreaterThan(-1);
    expect(idxAlunos).toBe(idxLista + 1);

    // GESTOR também visualiza e acessa o módulo
    await page.evaluate(() => localStorage.clear());
    await loginAdminPanel(page, GESTOR_EMAIL);
    await expect(page.locator('aside nav button', { hasText: 'Lista de Interesse' })).toBeVisible();
    await page.locator('aside nav button', { hasText: 'Lista de Interesse' }).click();
    await expect(page.getByRole('heading', { name: 'Lista de Interesse' })).toBeVisible();
    await expect(page.locator('tbody').getByText('Beatriz Silva Adulta')).toBeVisible();

    // PROFESSOR não vê Lista de Interesse no menu e recebe 403 diretamente no backend
    await page.evaluate(() => localStorage.clear());
    await loginAdminPanel(page, PROF_EMAIL);
    await expect(page.locator('aside nav button', { hasText: 'Lista de Interesse' })).toHaveCount(0);

    const profToken = await page.evaluate(() => localStorage.getItem('portofc_auth_token') || '');
    expect(profToken).not.toBe('');
    const forbiddenRes = await request.get(`${API_BASE_URL}/api/admin/pre-cadastros`, {
      headers: { Authorization: `Bearer ${profToken}` },
    });
    expect(forbiddenRes.status()).toBe(403);
  });

  test('2. Listagem paginada (12 registros: página 1 com 10, página 2 com 2) e navegação Anterior/Próxima', async ({
    page,
  }) => {
    await loginAdminPanel(page, ADMIN_EMAIL);
    await page.locator('aside nav button', { hasText: 'Lista de Interesse' }).click();

    await expect(page.getByText('12 solicitações')).toBeVisible();
    await expect(page.locator('tbody').getByText('Beatriz Silva Adulta')).toBeVisible();
    await expect(page.locator('tbody').getByText('Mariana Souza Pag2')).toHaveCount(0);

    // Avança para página 2
    await page.getByRole('button', { name: /Próxima/i }).click();
    await expect(page.locator('tbody').getByText('Mariana Souza Pag2')).toBeVisible();
    await expect(page.locator('tbody').getByText('Valentina Reis Pag2')).toBeVisible();
    await expect(page.getByRole('button', { name: /Próxima/i })).toBeDisabled();

    // Retorna para página 1
    await page.getByRole('button', { name: /Anterior/i }).click();
    await expect(page.locator('tbody').getByText('Beatriz Silva Adulta')).toBeVisible();
    await expect(page.getByRole('button', { name: /Anterior/i })).toBeDisabled();
  });

  test('3. Filtros por categoria, tipo e status + limpar filtros', async ({ page }) => {
    await loginAdminPanel(page, ADMIN_EMAIL);
    await page.locator('aside nav button', { hasText: 'Lista de Interesse' }).click();
    await expect(page.locator('tbody').getByText('Beatriz Silva Adulta')).toBeVisible();

    // Filtra categoria Sub-15/17
    await page.getByRole('group', { name: 'Filtrar por categoria' }).getByRole('button', { name: 'Sub-15/17' }).click();
    await expect(page.locator('tbody').getByText('Helena Costa Juvenil')).toBeVisible();
    await expect(page.locator('tbody').getByText('Beatriz Silva Adulta')).toHaveCount(0);

    // Combina com tipo Pré-inscrição
    await page.getByLabel('Filtrar por tipo').selectOption('PRE_INSCRICAO');
    await expect(page.locator('tbody').getByText('Helena Costa Juvenil')).toBeVisible();
    await expect(page.locator('tbody').getByText('Manuela Duarte')).toHaveCount(0);

    // Combina com status Aguardando Ficha
    await page.getByLabel('Filtrar por status').selectOption('AGUARDANDO_FICHA');
    await expect(page.locator('tbody').getByText('Sofia Almeida')).toBeVisible();
    await expect(page.locator('tbody').getByText('Helena Costa Juvenil')).toHaveCount(0);

    // Limpa filtros
    await page.getByRole('button', { name: /Limpar filtros/i }).click();
    await expect(page.getByText('12 solicitações')).toBeVisible();
    await expect(page.locator('tbody').getByText('Beatriz Silva Adulta')).toBeVisible();
  });

  test('4. Detalhes de pré-cadastro adulto e menor de idade (responsável + link explícito WhatsApp)', async ({
    page,
  }) => {
    await loginAdminPanel(page, ADMIN_EMAIL);
    await page.locator('aside nav button', { hasText: 'Lista de Interesse' }).click();

    // Abre detalhes da atleta adulta
    const adultRow = page.locator('tbody tr', { hasText: 'Beatriz Silva Adulta' });
    await adultRow.getByRole('button', { name: /Detalhes/i }).click();

    const modal = page.locator('.fixed.inset-0');
    await expect(modal.getByRole('heading', { name: 'Beatriz Silva Adulta' })).toBeVisible();
    await expect(modal.getByText('(61) 99100-0001')).toBeVisible();
    await expect(modal.getByText('Goleira')).toBeVisible();
    await expect(modal.getByText('Responsável Legal')).toHaveCount(0);

    const waLink = modal.getByRole('link', { name: /Contatar via WhatsApp/i });
    await expect(waLink).toHaveAttribute('href', /^https:\/\/wa\.me\/5561991000001\?text=/);
    await expect(waLink).toHaveAttribute('target', '_blank');

    await page.keyboard.press('Escape');

    // Abre detalhes da atleta menor de idade (Sub-15/17)
    const minorRow = page.locator('tbody tr', { hasText: 'Helena Costa Juvenil' });
    await minorRow.getByRole('button', { name: /Detalhes/i }).click();

    await expect(modal.getByRole('heading', { name: 'Helena Costa Juvenil' })).toBeVisible();
    await expect(modal.getByText(/Responsável Legal/i)).toBeVisible();
    await expect(modal.getByText('Marcos Costa')).toBeVisible();
    await expect(modal.getByText('Confirmada no envio')).toBeVisible();
  });

  test('5. Transições válidas, histórico de atendimento e bloqueio de transições inválidas (MATRICULADO / ENCERRADO)', async ({
    page,
    request,
  }) => {
    await loginAdminPanel(page, ADMIN_EMAIL);
    await page.locator('aside nav button', { hasText: 'Lista de Interesse' }).click();

    // Abre Beatriz Silva Adulta (status RECEBIDO)
    const row = page.locator('tbody tr', { hasText: 'Beatriz Silva Adulta' });
    await row.getByRole('button', { name: /Detalhes/i }).click();

    // Nunca oferece MATRICULADO como ação na UI
    await expect(page.getByRole('button', { name: /Mover para Matriculado/i })).toHaveCount(0);

    // Transição RECEBIDO -> EM_CONTATO
    await page.getByRole('button', { name: /Mover para Em Contato/i }).click();
    await expect(page.getByText(/Status atualizado para "Em Contato"/i)).toBeVisible();
    await expect(page.getByText(ADMIN_EMAIL)).toBeVisible();

    // Transição EM_CONTATO -> AGUARDANDO_FICHA
    await page.getByRole('button', { name: /Mover para Aguardando Ficha/i }).click();
    await expect(page.getByText(/Status atualizado para "Aguardando Ficha"/i)).toBeVisible();

    // Transição AGUARDANDO_FICHA -> ENCERRADO (estado final)
    await page.getByRole('button', { name: /Mover para Encerrado/i }).click();
    await expect(page.getByText(/estado final \(Encerrado\)/i)).toBeVisible();
    await expect(page.getByText(/Histórico de Atendimento \(3\)/i)).toBeVisible();

    // Valida diretamente no backend que transições inválidas (MATRICULADO e ENCERRADO -> RECEBIDO) são rejeitadas com 400
    const adminToken = await page.evaluate(() => localStorage.getItem('portofc_auth_token') || '');
    const invalidMatriculado = await request.patch(
      `${API_BASE_URL}/api/admin/pre-cadastros/10000000-0000-4000-8000-000000000002/status`,
      {
        headers: { Authorization: `Bearer ${adminToken}` },
        data: { status: 'MATRICULADO' },
      },
    );
    expect(invalidMatriculado.status()).toBe(400);

    const invalidFromEncerrado = await request.patch(
      `${API_BASE_URL}/api/admin/pre-cadastros/10000000-0000-4000-8000-000000000001/status`,
      {
        headers: { Authorization: `Bearer ${adminToken}` },
        data: { status: 'RECEBIDO' },
      },
    );
    expect(invalidFromEncerrado.status()).toBe(400);
  });

  test('6. Estado vazio, erro de comunicação (500), HTTP 403 e HTTP 401', async ({ page }) => {
    await loginAdminPanel(page, ADMIN_EMAIL);
    await page.locator('aside nav button', { hasText: 'Lista de Interesse' }).click();
    await expect(page.locator('tbody').getByText('Beatriz Silva Adulta')).toBeVisible();

    // Estado vazio via filtro sem correspondência (MATRICULADO)
    await page.getByLabel('Filtrar por status').selectOption('MATRICULADO');
    await expect(
      page.getByText(/Nenhuma solicitação encontrada para os filtros selecionados/i),
    ).toBeVisible();
    await page.getByRole('button', { name: /Limpar filtros/i }).first().click();
    await expect(page.locator('tbody').getByText('Beatriz Silva Adulta')).toBeVisible();

    // Simula erro 500 e verifica botão Tentar novamente
    let mockMode: 'none' | '500' | '403' | '401' = '500';
    await page.route('**/api/admin/pre-cadastros**', async route => {
      if (mockMode === '500') {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Erro interno simulado' }),
        });
        return;
      }
      if (mockMode === '403') {
        await route.fulfill({
          status: 403,
          contentType: 'application/json',
          body: JSON.stringify({ code: 'ACESSO_NEGADO', message: 'Sem permissão para esta ação.' }),
        });
        return;
      }
      if (mockMode === '401') {
        await route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({ code: 'NAO_AUTORIZADO', message: 'Sessão expirada.' }),
        });
        return;
      }
      await route.continue();
    });

    await page.getByRole('button', { name: /Atualizar/i }).click();
    await expect(page.getByText('Erro ao carregar solicitações')).toBeVisible();

    // Simula HTTP 403
    mockMode = '403';
    await page.getByRole('button', { name: /Tentar novamente/i }).click();
    await expect(page.getByText('Permissão insuficiente')).toBeVisible();

    // Simula HTTP 401
    mockMode = '401';
    await page.getByRole('button', { name: /Atualizar/i }).click();
    await expect(page.getByText('Sessão expirada ou não autenticada')).toBeVisible();
    await expect(page.getByRole('button', { name: /Fazer login novamente/i })).toBeVisible();
  });
});
