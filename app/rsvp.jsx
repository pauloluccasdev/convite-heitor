'use client';

import {useState} from 'react';

const choices = [
  {value: 'Sim, estarei lá!', label: 'SIM, VOU!', style: 'yes'},
  {value: 'Não poderei ir', label: 'NÃO PODEREI', style: 'no'}
];

export default function Rsvp() {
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
    const data = new FormData(form);
    setSending(true);
    setMessage('Enviando…');
    try {
      const response = await fetch('/respostas', {
        method: 'POST',
        body: new URLSearchParams({nome: data.get('nome'), resposta: answer})
      });
      if (!response.ok) throw new Error();
      form.reset();
      setAnswer('');
      setMessage('Resposta registrada! Obrigado 💙');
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
        <label htmlFor="nome">SEU NOME</label>
        <input id="nome" name="nome" maxLength={90} placeholder="Digite seu nome completo" required />
        <label id="resposta">VOCÊ VAI?</label>
        <div className="choices" role="group" aria-labelledby="resposta">
          {choices.map(choice => (
            <button key={choice.value} type="button"
              className={`choice ${choice.style}${answer === choice.value ? ' active' : ''}`}
              aria-pressed={answer === choice.value} onClick={() => setAnswer(choice.value)}>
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
