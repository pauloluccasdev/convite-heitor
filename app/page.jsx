import Rsvp from './rsvp';

export default function Page() {
  return (
    <main className="page">
<div className="logo-frame"><div className="toplogo">ROBLOX</div></div>
<div className="cast" aria-label="Personagens Roblox do convite"></div>
<div className="banner">VOCÊ É O MEU<br />CONVIDADO!</div>
<section className="nameplate"><div className="smalltitle">ANIVERSÁRIO DO</div><div className="heitor">HEITOR</div><div className="agebar"><strong>6</strong><span>ANOS</span></div></section>
<div className="tag">Venha viver uma aventura inesquecível comigo no meu <em>universo Roblox!</em></div>
<section className="info">
<div className="info-card"><b>DATA</b><strong>06/02/2027</strong></div>
<div className="info-card"><b>HORÁRIO</b><strong>13h</strong></div>
<div className="info-card"><b>LOCAL</b><div><strong style={{fontSize: "0.9em"}}>Rua Alexandre Benatti, nº 22 Bairro Chácaras Recanto Orquídeas – Monte Mor</strong><br /></div></div>
</section>

      <Rsvp />
      <a className="organizer" href="/organizadores">Área dos organizadores</a>
    </main>
  );
}
