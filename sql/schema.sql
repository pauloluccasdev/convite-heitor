CREATE TABLE IF NOT EXISTS respostas (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome text NOT NULL,
  resposta text NOT NULL CHECK (resposta IN ('Sim, estarei lá!', 'Não poderei ir')),
  recebido_em timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tentativas (
  ip text PRIMARY KEY,
  janela bigint NOT NULL,
  total integer NOT NULL
);
