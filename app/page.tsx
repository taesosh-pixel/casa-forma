"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Armchair, BadgeCheck, Box, Check, ChevronDown, Clock3, Instagram, Menu, PackageCheck, Ruler, Sofa, Truck, X, ShoppingBag, Plus, Minus, Trash2 } from "lucide-react";

const ambientes = [
  { id: "sala", nome: "Sala de estar", descricao: "Conforto para compartilhar bons momentos.", foto: "https://thun-exklusiv.ch/cdn/shop/files/02_25_ThunEX_RamStu_4_cc6714f9-95c2-4c94-b370-0399a7f4f544.png?v=5921514374767468240", tag: "Mais procurados" },
  { id: "quarto", nome: "Quarto", descricao: "Seu espaço de descanso, do seu jeito.", foto: "https://www.aykah.ca/cdn/shop/collections/Aura_Butter_Lifestyle_2_640x640_crop_center.png?v=1772135513", tag: "Aconchego" },
  { id: "cozinha", nome: "Cozinha e jantar", descricao: "Praticidade e beleza em cada detalhe.", foto: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=85", tag: "Funcionalidade" },
  { id: "escritorio", nome: "Home office", descricao: "Inspiração para trabalhar e criar.", foto: "https://cdn.shopify.com/s/files/1/0959/8536/9387/files/minimalist-home-office-design-ideas-clean-desk.jpg?v=1775957327", tag: "Seu ritmo" }
];

const produtos = [
  { id: "sofa-serena", nome: "Sofá Serena", categoria: "Sala de estar", preco: 3290, foto: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=85", medida: "220 × 90 × 85 cm" },
  { id: "poltrona-aurora", nome: "Poltrona Aurora", categoria: "Sala de estar", preco: 1490, foto: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1000&q=85", medida: "82 × 78 × 85 cm" },
  { id: "mesa-nordica", nome: "Mesa Nórdica", categoria: "Cozinha e jantar", preco: 2150, foto: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85", medida: "180 × 90 × 75 cm" },
  { id: "cama-olivia", nome: "Cama Olívia", categoria: "Quarto", preco: 2890, foto: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=85", medida: "198 × 158 × 110 cm" },
  { id: "escrivaninha-line", nome: "Escrivaninha Line", categoria: "Home office", preco: 890, foto: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1000&q=85", medida: "120 × 60 × 75 cm" }
];

export default function Home() {
  const [catalogo, setCatalogo] = useState<Array<{id:string;nome:string;categoria:string;preco:number;foto:string;medida:string;estoque?:number;nota?:number;avaliacoes?:number}>>(produtos);
  const [cupom, setCupom] = useState("");
  const [favoritos, setFavoritos] = useState<string[]>([]);
  useEffect(() => { fetch("/api/products").then(r=>r.ok?r.json():[]).then((lista:any[])=>{ if(Array.isArray(lista)&&lista.length) setCatalogo(lista.map(p=>({id:p.id,nome:p.name,categoria:p.category,preco:p.price,foto:p.image,medida:p.dimensions,estoque:p.stock,nota:p.averageRating,avaliacoes:p.reviewCount}))); }).catch(()=>{}); }, []);
  const [menuOpen, setMenuOpen] = useState(false);
  const [ambienteSelecionado, setAmbienteSelecionado] = useState<string | null>(null);
  const [carrinhoAberto, setCarrinhoAberto] = useState(false);
  const [carrinho, setCarrinho] = useState<{id:string; quantidade:number}[]>([]);
  const totalItens = carrinho.reduce((s, item) => s + item.quantidade, 0);
  const totalCompra = carrinho.reduce((s, item) => s + (catalogo.find(p => p.id === item.id)?.preco || 0) * item.quantidade, 0);
  const adicionarCarrinho = (id: string) => setCarrinho(atual => atual.some(i => i.id === id) ? atual.map(i => i.id === id ? {...i, quantidade:i.quantidade+1} : i) : [...atual, {id, quantidade:1}]);
  const alterarQuantidade = (id: string, delta: number) => setCarrinho(atual => atual.map(i => i.id === id ? {...i, quantidade:i.quantidade+delta} : i).filter(i => i.quantidade > 0));
  const removerCarrinho = (id: string) => setCarrinho(atual => atual.filter(i => i.id !== id));
  const [largura, setLargura] = useState("2.20");
  const [altura, setAltura] = useState("0.90");
  const [profundidade, setProfundidade] = useState("0.85");
  const [quantidade, setQuantidade] = useState("1");
  const [montagem, setMontagem] = useState({ nome: "", email: "", telefone: "", ambiente: "Sala de estar", endereco: "", descricao: "" });
  const [enviado, setEnviado] = useState(false);
  const volume = useMemo(() => {
    const l = Number(largura), a = Number(altura), p = Number(profundidade), q = Number(quantidade);
    if ([l,a,p,q].some(v => !Number.isFinite(v) || v < 0) || !l || !a || !p || !q) return 0;
    return l * a * p * q;
  }, [largura, altura, profundidade, quantidade]);

  async function enviarSolicitacao(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const resposta = await fetch("/api/assemblies", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(montagem) });
    const dados = await resposta.json();
    if (!resposta.ok) { alert(dados.error || "Não foi possível enviar a solicitação."); return; }
    setEnviado(true);
  }

  return (
    <main>
      <div className="topbar">ENTREGA ESPECIAL • Consulte condições para sua região</div>
      <header className="header">
        <a className="logo" href="#"><span className="logo-mark">c.</span><span>casa<span className="logo-light">&forma</span><small>MÓVEIS E DECORAÇÃO</small></span></a>
        <button className="mobile-menu" aria-label="Abrir menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
        <nav className={menuOpen ? "nav nav-open" : "nav"}>
          <a href="#ambientes" onClick={() => setMenuOpen(false)}>Ambientes</a>
          <a href="#produtos" onClick={() => setMenuOpen(false)}>Produtos</a>
          <a href="#cubagem" onClick={() => setMenuOpen(false)}>Calcular frete</a>
          <a href="#montagem" onClick={() => setMenuOpen(false)}>Montagem</a>
        </nav>
        <div className="header-actions"><button className="cart-trigger" onClick={() => setCarrinhoAberto(true)} aria-label="Abrir carrinho"><ShoppingBag size={19}/><span>Carrinho</span>{totalItens > 0 && <b>{totalItens}</b>}</button><a className="header-cta" href="/login">Minha conta <ArrowRight size={16}/></a><a className="text-link" href="/conta/pedidos">Meus pedidos</a></div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span/> DESIGN QUE ACOLHE</span>
          <h1>Um lar com a<br/><em>sua personalidade.</em></h1>
          <p>Móveis e detalhes que transformam espaços em histórias. Encontre inspiração para cada cantinho da sua casa.</p>
          <div className="hero-actions"><a className="btn-primary" href="#ambientes">Explore os ambientes <ArrowRight size={17}/></a><a className="text-link" href="#produtos">Ver coleção</a></div>
          <div className="hero-note"><span className="note-icon"><BadgeCheck size={18}/></span><span><b>Escolhas para durar</b><small>Design, conforto e qualidade em harmonia.</small></span></div>
        </div>
        <div className="hero-image"><div className="hero-image-overlay"/><div className="image-caption"><span>01 / INSPIRAÇÃO</span><b>Naturalmente elegante.</b></div></div>
        <div className="hero-vertical">CASA & FORMA — DESIGN PARA VIVER</div>
      </section>

      <section className="trust-strip">
        <div><Truck/><span><b>Entrega planejada</b><small>Logística para móveis e volumes grandes</small></span></div>
        <div><Ruler/><span><b>Medidas transparentes</b><small>Informações para comprar com segurança</small></span></div>
        <div><PackageCheck/><span><b>Montagem facilitada</b><small>Solicite atendimento para sua casa</small></span></div>
      </section>

      <section className="section" id="ambientes">
        <div className="section-heading"><div><span className="eyebrow">ENCONTRE SEU ESTILO</span><h2>Inspiração para <em>cada ambiente.</em></h2></div><p>Ideias que combinam funcionalidade, conforto e beleza para acompanhar sua rotina.</p></div>
        <div className="room-grid">{ambientes.map((item, i) => <button type="button" className={`room-card room-${i}`} key={item.id} style={{backgroundImage: `url("${item.foto}")`}} onClick={() => setAmbienteSelecionado(item.nome)}><div className="room-shade"/><span className="room-tag">{item.tag}</span><div className="room-info"><h3>{item.nome}</h3><p>{item.descricao}</p><span className="round-arrow"><ArrowRight size={18}/></span></div></button>)}</div>
      </section>

      <section className="products-section" id="produtos">
        <div className="section-heading"><div><span className="eyebrow">CURADORIA CASA & FORMA</span><h2>Peças que fazem <em>sentido.</em></h2></div><a className="text-link" href="#montagem">Consulte a coleção <ArrowRight size={16}/></a></div>
        <div className="product-grid">{catalogo.slice(0,3).map((p, i) => <article className="product-card" key={p.id}><div className="product-photo"><img src={p.foto} alt={p.nome}/><span className="product-number">0{i+1}</span><button className="favorite-button" onClick={async()=>{const r=await fetch("/api/favorites",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({productId:p.id})});if(r.status===401){window.location.href="/login";return;}const d=await r.json();setFavoritos(v=>d.saved?[...v,p.id]:v.filter(x=>x!==p.id));}} aria-label="Salvar nos favoritos">{favoritos.includes(p.id)?"♥":"♡"}</button></div><div className="product-meta"><span>{p.categoria}</span><span>{p.medida}</span></div><h3>{p.nome}</h3><b className="price">{p.preco.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</b>{p.nota>0&&<small>★ {(p.nota ?? 0) > 0 && (
  <small>
    ★ {(p.nota ?? 0).toFixed(1)} ({p.avaliacoes ?? 0})
  </small>
)}<small>{p.estoque!==undefined?`${p.estoque} em estoque`:"Disponibilidade sob consulta"}</small><button className="add-cart-button" onClick={() => adicionarCarrinho(p.id)}><ShoppingBag size={15}/> Adicionar ao carrinho</button><button className="text-link" onClick={async()=>{const nota=Number(prompt("Avalie de 1 a 5 estrelas:"));if(!Number.isInteger(nota)||nota<1||nota>5)return;const comentario=prompt("Comentário (opcional):")||"";const r=await fetch("/api/reviews",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({productId:p.id,rating:nota,comment:comentario})});const d=await r.json();if(!r.ok){alert(d.error||"Não foi possível avaliar.");return;}alert("Avaliação registrada!");const lista=await fetch("/api/products").then(x=>x.json());setCatalogo(lista.map((x:any)=>({id:x.id,nome:x.name,categoria:x.category,preco:x.price,foto:x.image,medida:x.dimensions,estoque:x.stock,nota:x.averageRating,avaliacoes:x.reviewCount})));}}>Avaliar produto</button></article>)}</div>
        <p className="disclaimer">Imagens ilustrativas. Consulte disponibilidade, medidas e condições comerciais.</p>
      </section>

      {ambienteSelecionado && <div className="overlay" onMouseDown={e => {if(e.target === e.currentTarget) setAmbienteSelecionado(null);}}>
        <section className="catalog-modal" role="dialog" aria-modal="true" aria-label={`Catálogo de ${ambienteSelecionado}`}>
          <div className="modal-heading"><div><span className="eyebrow">CATÁLOGO DO AMBIENTE</span><h2>{ambienteSelecionado}</h2><p>Confira os móveis selecionados para este espaço.</p></div><button className="icon-button" onClick={() => setAmbienteSelecionado(null)} aria-label="Fechar catálogo"><X/></button></div>
          <div className="modal-products">{catalogo.filter(p => p.categoria === ambienteSelecionado).map(p => <article className="modal-product" key={p.id}><img src={p.foto} alt={p.nome}/><div className="modal-product-info"><span>{p.medida}</span><h3>{p.nome}</h3><b>{p.preco.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</b><button className="btn-primary" onClick={() => adicionarCarrinho(p.id)}><ShoppingBag size={15}/> Adicionar</button></div></article>)}
          {catalogo.every(p => p.categoria !== ambienteSelecionado) && <p className="empty-catalog">Estamos preparando a seleção deste ambiente. Em breve, novidades!</p>}</div>
        </section>
      </div>}
      {carrinhoAberto && <div className="overlay cart-overlay" onMouseDown={e => {if(e.target === e.currentTarget) setCarrinhoAberto(false);}}>
        <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Carrinho de compras">
          <div className="cart-heading"><div><span className="eyebrow">SUA SELEÇÃO</span><h2>Meu carrinho <small>({totalItens})</small></h2></div><button className="icon-button" onClick={() => setCarrinhoAberto(false)} aria-label="Fechar carrinho"><X/></button></div>
          {carrinho.length === 0 ? <div className="cart-empty"><ShoppingBag size={35}/><h3>Seu carrinho está vazio</h3><p>Explore os ambientes e encontre peças para sua casa.</p><button className="btn-primary" onClick={() => setCarrinhoAberto(false)}>Continuar comprando</button></div> :
          <><div className="cart-items">{carrinho.map(item => {const p = catalogo.find(prod => prod.id === item.id)!; return <article className="cart-item" key={item.id}><img src={p.foto} alt={p.nome}/><div className="cart-item-info"><h3>{p.nome}</h3><b>{p.preco.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</b><div className="quantity-control"><button onClick={() => alterarQuantidade(item.id,-1)} aria-label="Diminuir quantidade"><Minus size={13}/></button><span>{item.quantidade}</span><button onClick={() => alterarQuantidade(item.id,1)} aria-label="Aumentar quantidade"><Plus size={13}/></button><button className="remove-item" onClick={() => removerCarrinho(item.id)} aria-label="Remover produto"><Trash2 size={14}/></button></div></div></article>})}</div><div className="cart-summary"><label className="coupon-field">Cupom de desconto<input value={cupom} onChange={e=>setCupom(e.target.value.toUpperCase())} placeholder="Digite seu cupom"/></label><div><span>Subtotal</span><b>{totalCompra.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</b></div><p>Frete e montagem serão calculados/confirmados conforme endereço e produtos.</p><button className="btn-primary" onClick={async () => { const me = await fetch("/api/auth/me").then(r=>r.json()); if (!me.user) { window.location.href="/login"; return; } const items = carrinho.map(item => { const p=catalogo.find(prod=>prod.id===item.id)!; return { id:p.id, quantity:item.quantidade }; }); const r=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({items,couponCode:cupom})}); const d=await r.json(); if(!r.ok){alert(d.error||"Não foi possível registrar o pedido.");return;} setCarrinho([]); setCupom(""); setCarrinhoAberto(false); alert("Pedido registrado com sucesso! Número: "+d.orderId); window.location.href="/conta/pedidos"; }}>Registrar pedido <ArrowRight size={16}/></button></div></>}
        </aside>
      </div>}
      <section className="calculator-section" id="cubagem">
        <div className="calc-intro"><span className="eyebrow">LOGÍSTICA SEM SURPRESAS</span><h2>Seu móvel tem espaço.<br/><em>Seu frete também.</em></h2><p>Informe as dimensões da peça para estimar o volume ocupado no transporte. O resultado ajuda no planejamento do frete de itens grandes.</p><div className="calc-tip"><Box size={20}/><span><b>Como medir?</b><small>Use metros. Exemplo: 2,20 m de largura, 0,90 m de altura e 0,85 m de profundidade.</small></span></div></div>
        <div className="calc-card"><div className="calc-title"><span className="calc-icon"><Ruler/></span><div><h3>Calculadora de cubagem</h3><p>Preencha as medidas do produto</p></div></div>
          <div className="measure-grid"><label>Largura (m)<input type="number" min="0" step="0.01" value={largura} onChange={e=>setLargura(e.target.value)}/></label><label>Altura (m)<input type="number" min="0" step="0.01" value={altura} onChange={e=>setAltura(e.target.value)}/></label><label>Profundidade (m)<input type="number" min="0" step="0.01" value={profundidade} onChange={e=>setProfundidade(e.target.value)}/></label><label>Quantidade<input type="number" min="1" step="1" value={quantidade} onChange={e=>setQuantidade(e.target.value)}/></label></div>
          <div className="volume-result"><span>Volume total estimado</span><strong>{volume.toLocaleString("pt-BR",{minimumFractionDigits:3,maximumFractionDigits:3})} <small>m³</small></strong><p>Fórmula: largura × altura × profundidade × quantidade</p></div>
          <p className="calc-warning">Esta é uma estimativa de cubagem, não o preço do frete. O valor final depende de distância, peso, embalagem, transportadora e condições de entrega.</p>
        </div>
      </section>

      <section className="assembly-section" id="montagem">
        <div className="assembly-image"><div className="assembly-label"><Armchair size={18}/> CUIDADO EM CADA DETALHE</div></div>
        <div className="assembly-content"><span className="eyebrow">DO NOSSO ESPAÇO PARA O SEU</span><h2>Deixe a montagem<br/>com a <em>gente.</em></h2><p>Conte um pouco sobre o que você precisa. Nossa equipe poderá entrar em contato para entender os detalhes e combinar o melhor atendimento.</p>
          {enviado ? <div className="success-message"><span><Check/></span><div><b>Solicitação preenchida!</b><p>Sua solicitação foi registrada. Nossa equipe poderá entrar em contato para combinar o atendimento.</p><button onClick={()=>setEnviado(false)}>Enviar outra solicitação</button></div></div> :
          <form className="assembly-form" onSubmit={enviarSolicitacao}>
            <div className="form-row"><label>Seu nome<input required value={montagem.nome} onChange={e=>setMontagem({...montagem,nome:e.target.value})} placeholder="Como podemos chamar você?"/></label><label>E-mail<input required type="email" value={montagem.email} onChange={e=>setMontagem({...montagem,email:e.target.value})} placeholder="voce@email.com"/></label></div>
            <div className="form-row"><label>Telefone / WhatsApp<input required value={montagem.telefone} onChange={e=>setMontagem({...montagem,telefone:e.target.value})} placeholder="(00) 00000-0000"/></label><label>Ambiente<select value={montagem.ambiente} onChange={e=>setMontagem({...montagem,ambiente:e.target.value})}><option>Sala de estar</option><option>Quarto</option><option>Cozinha e jantar</option><option>Home office</option><option>Outro</option></select></label></div>
            <label>Endereço para atendimento<input value={montagem.endereco} onChange={e=>setMontagem({...montagem,endereco:e.target.value})} placeholder="Rua, número, cidade"/></label>
            <label>O que precisa ser montado?<textarea rows={3} value={montagem.descricao} onChange={e=>setMontagem({...montagem,descricao:e.target.value})} placeholder="Conte quais móveis e detalhes importantes..."/></label>
            <button className="btn-primary form-submit" type="submit">Solicitar contato <ArrowRight size={17}/></button>
          </form>}
        </div>
      </section>

      <section className="closing"><span className="eyebrow">CASA É ONDE A VIDA ACONTECE</span><h2>Vamos criar um espaço<br/><em>que tenha a sua cara?</em></h2><a href="#ambientes" className="btn-light">Encontre sua inspiração <ArrowRight size={17}/></a></section>
      <footer className="footer"><a className="logo footer-logo" href="#"><span className="logo-mark">c.</span><span>casa<span className="logo-light">&forma</span><small>MÓVEIS E DECORAÇÃO</small></span></a><p>Design para viver bem, todos os dias.</p><div className="footer-links"><a href="#ambientes">Ambientes</a><a href="#cubagem">Cubagem</a><a href="#montagem">Montagem</a><a href="https://instagram.com" aria-label="Instagram"><Instagram size={18}/></a></div><small>© 2026 Casa & Forma. Projeto demonstrativo.</small></footer>
    </main>
  );
}