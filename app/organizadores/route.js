import {createHash, timingSafeEqual} from 'node:crypto';
import {ipAddress} from '@vercel/functions';
import {listResponses} from '../../lib/responses';
import {headers, readForm} from '../../lib/http';

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

function html(body, status = 200) {
  return new Response(body, {status, headers: {...headers, 'Content-Type': 'text/html; charset=utf-8'}});
}

function organizers(content = '', status = 200) {
  return html(`<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>Área dos organizadores · Aniversário do Heitor</title>
  <link rel="stylesheet" href="/organizadores.css">
</head>
<body>
  <main>
    <a class="back" href="/">Voltar ao convite</a>
    <section class="panel" aria-labelledby="heading">
      <p class="event">Aniversário do Heitor</p>
      <h1 id="heading">Área dos organizadores</h1>
      <p class="description">Digite a senha para consultar as confirmações ou baixar a planilha.</p>
      <form method="post" action="/organizadores">
        <label for="senha">Senha dos organizadores</label>
        <input id="senha" name="senha" type="password" autocomplete="current-password" required maxlength="128">
        <div class="actions">
          <button class="primary" name="acao" value="ver">Ver confirmações</button>
          <button class="secondary" name="acao" value="baixar">Baixar planilha CSV</button>
        </div>
      </form>
      ${status >= 400 ? `<div class="alert" role="alert">${content}</div>` : ''}
    </section>
    ${status < 400 ? content : ''}
  </main>
</body>
</html>`, status);
}

const attempts = new Map();
let attemptWindow = -1;

function allowAttempt(ip) {
  const window = Math.floor(Date.now() / 600000);
  if (window !== attemptWindow) {
    attempts.clear();
    attemptWindow = window;
  }
  const count = attempts.get(ip) || 0;
  if (count >= 5 || (!count && attempts.size >= 10000)) return false;
  attempts.set(ip, count + 1);
  return true;
}

function csvCell(value) {
  let cell = String(value);
  if (/^[\s]*[=+@-]|^[\t\r\n]/u.test(cell)) cell = "'" + cell;
  return '"' + cell.replaceAll('"', '""') + '"';
}

export function GET() {
  return organizers();
}

export async function POST(request) {
  const form = await readForm(request);
  if (!form) return organizers('<p>Requisição inválida.</p>', 400);
  const password = process.env.ORGANIZER_PASSWORD;
  if (!password || (process.env.VERCEL && password.length < 24)) return organizers('<p>A área dos organizadores está indisponível.</p>', 503);

  try {
    const ip = ipAddress(request) || 'local';
    if (!allowAttempt(ip)) {
      return organizers('<p>Muitas tentativas. Tente novamente em alguns minutos.</p>', 429);
    }
    const hash = (value) => createHash('sha256').update(value).digest();
    if (!timingSafeEqual(hash(form.get('senha') || ''), hash(password))) {
      return organizers('<p>Senha incorreta.</p>', 403);
    }
    attempts.delete(ip);

    const results = await listResponses();
    const rows = results.map(row => [
      row.nome, row.resposta,
      new Date(row.recebido_em).toLocaleString('pt-BR', {timeZone: 'America/Sao_Paulo'})
    ]);
    if (form.get('acao') === 'baixar') {
      const csv = [['Nome', 'Resposta', 'Recebido em'], ...rows]
        .map(row => row.map(csvCell).join(';')).join('\r\n');
      return new Response('\ufeff' + csv, {headers: {
        ...headers, 'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="confirmacoes-heitor.csv"'
      }});
    }
    const items = rows.map(row => '<tr>' + row.map(cell => '<td>' + escapeHtml(cell) + '</td>').join('') + '</tr>').join('');
    const count = rows.length === 1 ? '1 resposta' : `${rows.length} respostas`;
    if (!rows.length) return organizers('<section class="panel results"><h2>Presenças</h2><p>Nenhuma resposta recebida ainda.</p></section>');
    return organizers(`<section class="panel results">
<h2>Presenças</h2><p>${count}</p><div class="table"><table>
<thead><tr><th>Nome</th><th>Resposta</th><th>Recebido em</th></tr></thead>
<tbody>${items}</tbody></table></div></section>`);
  } catch (error) {
    console.error('Falha ao consultar confirmações', error);
    return organizers('<p>A área dos organizadores está indisponível.</p>', 503);
  }
}
