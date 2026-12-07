import {createHash, timingSafeEqual} from 'node:crypto';
import {ipAddress} from '@vercel/functions';
import {database} from '../../lib/database';
import {headers, readForm} from '../../lib/http';

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

function html(body, status = 200) {
  return new Response(body, {status, headers: {...headers, 'Content-Type': 'text/html; charset=utf-8'}});
}

function organizers(content = '', status = 200) {
  return html(`<!doctype html><html lang="pt-BR"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Área dos organizadores</title>
<style>
body{font:1rem system-ui;color:#102044;background:#eaf7ff;margin:2rem auto;padding:0 1rem;max-width:64rem}
form,table{margin:1rem 0}input,button{font:inherit;padding:.65rem;margin:.25rem}
input{max-width:80%}td,th{padding:.6rem;text-align:left;border-bottom:1px solid #92b6cd}
.table{overflow:auto}
</style>
<main><a href="/">Voltar ao convite</a><h1>Área dos organizadores</h1>
<form method="post" action="/organizadores" autocomplete="off">
<label for="senha">Senha</label>
<input id="senha" name="senha" type="password" required maxlength="128">
<button name="acao" value="ver">Ver confirmações</button>
<button name="acao" value="baixar">Baixar planilha CSV</button>
</form>${content}</main></html>`, status);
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
  if (!password) return organizers('<p>A área dos organizadores está indisponível.</p>', 503);

  try {
    const sql = database();
    const window = Math.floor(Date.now() / 600000);
    const ip = ipAddress(request) || 'local';
    const [attempt] = await sql`
      INSERT INTO tentativas (ip, janela, total) VALUES (${ip}, ${window}, 1)
      ON CONFLICT(ip) DO UPDATE SET
        total = CASE WHEN tentativas.janela = excluded.janela
          THEN least(tentativas.total + 1, 6) ELSE 1 END,
        janela = excluded.janela
      RETURNING total
    `;
    if (attempt.total > 5) return organizers('<p>Muitas tentativas. Tente novamente em alguns minutos.</p>', 429);

    const hash = (value) => createHash('sha256').update(value).digest();
    if (!timingSafeEqual(hash(form.get('senha') || ''), hash(password))) {
      return organizers('<p>Senha incorreta.</p>', 403);
    }

    const results = await sql`SELECT nome, resposta, recebido_em FROM respostas ORDER BY id DESC`;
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
    return organizers(`<p>${rows.length} resposta(s)</p><div class="table"><table>
<thead><tr><th>Nome</th><th>Resposta</th><th>Recebido em</th></tr></thead>
<tbody>${items}</tbody></table></div>`);
  } catch (error) {
    console.error('Falha ao consultar confirmações', error);
    return organizers('<p>A área dos organizadores está indisponível.</p>', 503);
  }
}
