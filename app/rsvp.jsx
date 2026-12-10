'use client';

import {useState} from 'react';
import {maxGuests, maxNameLength} from '../lib/rsvp-limits';

const choices = [
  {value: 'Sim, estarei lá!', label: 'SIM, VOU!', style: 'yes'},
  {value: 'Não poderei ir', label: 'NÃO PODEREI', style: 'no'}
];

export default function Rsvp() {
  const [guests, setGuests] = useState([0]);
  const [answer, setAnswer] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (!answer) {
      setMessage('Escolha uma resposta.');
      return;
    }
    const form = event.currentTarget;
    const data = new URLSearchParams(new FormData(form));
    if (data.getAll('nome').some(name => !name.trim())) {
      setMessage('Preencha o nome de cada pessoa.');
      return;
    }
    data.set('resposta', answer);
    setSending(true);
    setMessage('Enviando…');
    try {
      const response = await fetch('/respostas', {
        method: 'POST',
        body: data
      });
      if (!response.ok) throw new Error();
      form.reset();
      setGuests([0]);
      setAnswer('');
      setMessage(guests.length === 1 ? 'Resposta registrada! Obrigado 💙' : 'Respostas registradas! Obrigado 💙');
    } catch {
      setMessage('Não foi possível registrar sua resposta. Tente novamente.');
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="form-area">
      <h2>Confirme sua presença</h2>
      <form onSubmit={submit}>
        {guests.map((guest, index) => (
          <div className="guest" key={guest}>
            <div className="guest-heading">
              <label htmlFor={`nome-${guest}`}>{index === 0 ? 'SEU NOME' : `ACOMPANHANTE ${index}`}</label>
              {index === 0 && guests.length < maxGuests && (
                <button type="button" className="guest-action guest-add" disabled={sending}
                  onClick={() => setGuests(current => [...current, current.at(-1) + 1])}>
                  <span aria-hidden="true">+</span> Adicionar acompanhante
                </button>
              )}
              {index > 0 && (
                <button type="button" className="guest-action guest-remove" disabled={sending}
                  aria-label={`Remover acompanhante ${index}`}
                  onClick={() => setGuests(current => current.filter(id => id !== guest))}>
                  Remover
                </button>
              )}
            </div>
            <input id={`nome-${guest}`} name="nome" maxLength={maxNameLength}
              placeholder="Digite o nome completo" required disabled={sending} />
          </div>
        ))}
        <label id="resposta">{guests.length === 1 ? 'VOCÊ VAI?' : 'QUAL É A RESPOSTA DO GRUPO?'}</label>
        <div className="choices" role="group" aria-labelledby="resposta">
          {choices.map(choice => (
            <button key={choice.value} type="button"
              className={`choice ${choice.style}${answer === choice.value ? ' active' : ''}`}
              aria-pressed={answer === choice.value} disabled={sending} onClick={() => setAnswer(choice.value)}>
              {choice.label}
            </button>
          ))}
        </div>
        <button className="send" type="submit" disabled={sending}>ENVIAR RESPOSTA</button>
        <div className="message" role="status">{message}</div>
      </form>
    </section>
  );
}
