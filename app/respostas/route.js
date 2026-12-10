import {saveResponse} from '../../lib/responses';
import {headers, readForm} from '../../lib/http';

import {maxGuests, maxNameLength} from '../../lib/rsvp-limits';

const choices = new Set(['Sim, estarei lá!', 'Não poderei ir']);

export async function POST(request) {
  const form = await readForm(request, 12 * 1024);
  const names = form?.getAll('nome').map(name => name.trim()) ?? [];
  const answer = form?.get('resposta');
  if (!names.length || names.length > maxGuests || names.some(name => !name || name.length > maxNameLength || /[\u0000-\u001f\u007f]/u.test(name)) || !choices.has(answer)) {
    return new Response(null, {status: 400, headers});
  }

  try {
    await saveResponse(names, answer);
    return new Response(null, {status: 201, headers});
  } catch (error) {
    console.error('Falha ao registrar confirmação', error);
    return new Response(null, {status: 503, headers});
  }
}
