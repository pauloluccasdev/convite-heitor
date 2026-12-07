import {database} from '../../lib/database';
import {headers, readForm} from '../../lib/http';

const choices = new Set(['Sim, estarei lá!', 'Não poderei ir']);

export async function POST(request) {
  const form = await readForm(request);
  const name = form?.get('nome')?.trim();
  const answer = form?.get('resposta');
  if (!name || name.length > 90 || /[\u0000-\u001f\u007f]/u.test(name) || !choices.has(answer)) {
    return new Response(null, {status: 400, headers});
  }

  try {
    const sql = database();
    await sql`INSERT INTO respostas (nome, resposta) VALUES (${name}, ${answer})`;
    return new Response(null, {status: 201, headers});
  } catch (error) {
    console.error('Falha ao registrar confirmação', error);
    return new Response(null, {status: 503, headers});
  }
}
