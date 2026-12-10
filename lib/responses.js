import {randomUUID} from 'node:crypto';
import {mkdir, readFile, readdir, rename, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {get, list, put} from '@vercel/blob';

const prefix = 'heitor/respostas/';
const privateAccess = {access: 'private'};
const localDirectory = () => join(process.cwd(), '.respostas');

function useBlob() {
  return Boolean(process.env.VERCEL || process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
}

export async function saveResponse(nomes, resposta) {
  const id = randomUUID();
  const body = JSON.stringify({nomes, resposta, recebido_em: new Date().toISOString()});
  if (useBlob()) {
    await put(prefix + id + '.json', body, {
      ...privateAccess, contentType: 'application/json'
    });
    return;
  }

  const directory = localDirectory();
  await mkdir(directory, {recursive: true, mode: 0o700});
  const temporary = join(directory, id + '.tmp');
  await writeFile(temporary, body, {mode: 0o600, flag: 'wx'});
  await rename(temporary, join(directory, id + '.json'));
}

async function readBlobs() {
  const responses = [];
  let cursor;
  do {
    const page = await list({prefix, cursor, limit: 100});
    for (let start = 0; start < page.blobs.length; start += 10) {
      const batch = await Promise.all(page.blobs.slice(start, start + 10).map(async ({pathname}) => {
        const result = await get(pathname, privateAccess);
        if (result?.statusCode !== 200) throw new Error('Arquivo de resposta indisponível');
        return new Response(result.stream).json();
      }));
      responses.push(...batch);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return responses;
}

async function readLocalResponses() {
  const directory = localDirectory();
  let entries;
  try {
    entries = await readdir(directory);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  return Promise.all(entries.filter(name => name.endsWith('.json')).map(async name => (
    JSON.parse(await readFile(join(directory, name), 'utf8'))
  )));
}

export async function listResponses() {
  const responses = await (useBlob() ? readBlobs() : readLocalResponses());
  return responses
    .sort((a, b) => b.recebido_em.localeCompare(a.recebido_em))
    .flatMap(({nomes, nome, resposta, recebido_em}) =>
      (nomes ?? [nome]).map(guest => ({nome: guest, resposta, recebido_em}))
    );
}
