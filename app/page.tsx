"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight, Armchair, BadgeCheck, Box, Check, Instagram, Menu,
  Minus, PackageCheck, Plus, Ruler, ShoppingBag, Trash2, Truck, X
} from "lucide-react";

type Produto = {
  id: string;
  nome: string;
  categoria: string;
  preco: number;
  foto: string;
  medida: string;
  estoque?: number;
  nota?: number;
  avaliacoes?: number;
};

type ItemCarrinho = { id: string; quantidade: number };

const ambientes = [
  { id: "sala", nome: "Sala de estar", descricao: "Conforto para compartilhar bons momentos.", foto: "https://thun-exklusiv.ch/cdn/shop/files/02_25_ThunEX_RamStu_4_cc6714f9-95c2-4c94-b370-0399a7f4f544.png?v=5921514374767468240", tag: "Mais procurados" },
  { id: "quarto", nome: "Quarto", descricao: "Seu espaço de descanso, do seu jeito.", foto: "https://www.aykah.ca/cdn/shop/collections/Aura_Butter_Lifestyle_2_640x640_crop_center.png?v=1772135513", tag: "Aconchego" },
  { id: "cozinha", nome: "Cozinha e jantar", descricao: "Praticidade e beleza em cada detalhe.", foto: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=85", tag: "Funcionalidade" },
  { id: "escritorio", nome: "Home office", descricao: "Inspiração para trabalhar e criar.", foto: "https://cdn.shopify.com/s/files/1/0959/8536/9387/files/minimalist-home-office-design-ideas-clean-desk.jpg?v=1775957327", tag: "Seu ritmo" }
];

const produtosIniciais: Produto[] = [
  { id: "sofa-serena", nome: "Sofá Serena", categoria: "Sala de estar", preco: 3290, foto: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=85", medida: "220 × 90 × 85 cm" },
  { id: "poltrona-aurora", nome: "Poltrona Aurora", categoria: "Sala de estar", preco: 1490, foto: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1000&q=85", medida: "82 × 78 × 85 cm" },
  { id: "mesa-nordica", nome: "Mesa Nórdica", categoria: "Cozinha e jantar", preco: 2150, foto: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85", medida: "180 × 90 × 75 cm" },
  { id: "cama-olivia", nome: "Cama Olívia", categoria: "Quarto", preco: 2890, foto: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=85", medida: "198 × 158 × 110 cm" },
  { id: "escrivaninha-line", nome: "Escrivaninha Line", categoria: "Home office", preco: 890, foto: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1000&q=85", medida: "120 × 60 × 75 cm" }
];

function moeda(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function normalizarCategoria(valor: string) {
  const texto = valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  if (texto.includes("cozinha") || texto.includes("jantar")) return "cozinha e jantar";
  if (texto.includes("sala") || texto.includes("living")) return "sala de estar";
  if (texto.includes("quarto") || texto.includes("dormitorio")) return "quarto";
  if (texto.includes("escritorio") || texto.includes("home office") || texto.includes("office")) return "home office";
  return texto;
}

function produtoPertenceAoAmbiente(produto: Produto, ambiente: string) {
  return normalizarCategoria(produto.categoria) === normalizarCategoria(ambiente);
}

export default function Home() {
  const [catalogo, setCatalogo] = useState<Produto[]>(produtosIniciais);
  const [cupom, setCupom] = useState("");
  const [favoritos, setFavoritos] = useState<string[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [ambienteSelecionado, setAmbienteSelecionado] = useState<string | null>(null);
  const [carrinhoAberto, setCarrinhoAberto] = useState(false);
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const [largura, setLargura] = useState("2.20");
  const [altura, setAltura] = useState("0.90");
  const [profundidade, setProfundidade] = useState("0.85");
  const [quantidade, setQuantidade] = useState("1");
  const [montagem, setMontagem] = useState({ nome: "", email: "", telefone: "", ambiente: "Sala de estar", endereco: "", descricao: "" });
  const [enviado, setEnviado] = useState(false);
  const [enviandoMontagem, setEnviandoMontagem] = useState(false);

  useEffect(() => {
    fetch("/api/products")
      .then((resposta) => (resposta.ok ? resposta.json() : []))
      .then((lista: any[]) => {
        if (Array.isArray(lista) && lista.length > 0) {
          setCatalogo(lista.map((produto) => ({
            id: produto.id,
            nome: produto.name,
            categoria: produto.category,
            preco: Number(produto.price),
            foto: produto.image,
            medida: produto.dimensions,
            estoque: produto.stock,
            nota: produto.averageRating,
            avaliacoes: produto.reviewCount
          })));
        }
      })
      .catch(() => undefined);
  }, []);

  async function abrirAmbiente(nomeAmbiente: string) {
    setAmbienteSelecionado(nomeAmbiente);

    // Atualiza o catálogo ao abrir o ambiente para incluir produtos recém-cadastrados no painel.
    try {
      const resposta = await fetch("/api/products", { cache: "no-store" });
      if (!resposta.ok) return;
      const lista = await resposta.json();
      if (!Array.isArray(lista)) return;

      setCatalogo(lista.map((produto) => ({
        id: produto.id,
        nome: produto.name,
        categoria: produto.category,
        preco: Number(produto.price),
        foto: produto.image,
        medida: produto.dimensions,
        estoque: produto.stock,
        nota: produto.averageRating,
        avaliacoes: produto.reviewCount
      })));
    } catch {
      // Mantém o catálogo que já está carregado se a atualização falhar.
    }
  }

  const totalItens = carrinho.reduce((total, item) => total + item.quantidade, 0);
  const totalCompra = carrinho.reduce((total, item) => {
    const produto = catalogo.find((p) => p.id === item.id);
    return total + (produto?.preco ?? 0) * item.quantidade;
  }, 0);

  const volume = useMemo(() => {
    const l = Number(largura);
    const a = Number(altura);
    const p = Number(profundidade);
    const q = Number(quantidade);
    if ([l, a, p, q].some((valor) => !Number.isFinite(valor) || valor <= 0)) return 0;
    return l * a * p * q;
  }, [largura, altura, profundidade, quantidade]);

  function adicionarCarrinho(id: string) {
    setCarrinho((atual) => {
      const existente = atual.find((item) => item.id === id);
      if (existente) {
        return atual.map((item) => item.id === id ? { ...item, quantidade: item.quantidade + 1 } : item);
      }
      return [...atual, { id, quantidade: 1 }];
    });
  }

  function alterarQuantidade(id: string, delta: number) {
    setCarrinho((atual) => atual
      .map((item) => item.id === id ? { ...item, quantidade: item.quantidade + delta } : item)
      .filter((item) => item.quantidade > 0));
  }

  function removerCarrinho(id: string) {
    setCarrinho((atual) => atual.filter((item) => item.id !== id));
  }

  async function alternarFavorito(productId: string) {
    const resposta = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId })
    });
    if (resposta.status === 401) {
      window.location.href = "/login";
      return;
    }
    const dados = await resposta.json();
    if (!resposta.ok) {
      alert(dados.error || "Não foi possível atualizar os favoritos.");
      return;
    }
    setFavoritos((atual) => dados.saved
      ? (atual.includes(productId) ? atual : [...atual, productId])
      : atual.filter((id) => id !== productId));
  }

  async function avaliarProduto(productId: string) {
    const nota = Number(prompt("Avalie de 1 a 5 estrelas:"));
    if (!Number.isInteger(nota) || nota < 1 || nota > 5) return;
    const comentario = prompt("Comentário (opcional):") || "";
    const resposta = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, rating: nota, comment: comentario })
    });
    const dados = await resposta.json();
    if (!resposta.ok) {
      alert(dados.error || "Não foi possível avaliar o produto.");
      return;
    }
    alert("Avaliação registrada!");
    const atualizacao = await fetch("/api/products");
    if (atualizacao.ok) {
      const lista: any[] = await atualizacao.json();
      setCatalogo(lista.map((produto) => ({
        id: produto.id,
        nome: produto.name,
        categoria: produto.category,
        preco: Number(produto.price),
        foto: produto.image,
        medida: produto.dimensions,
        estoque: produto.stock,
        nota: produto.averageRating,
        avaliacoes: produto.reviewCount
      })));
    }
  }

  async function enviarSolicitacao(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setEnviandoMontagem(true);
    try {
      const resposta = await fetch("/api/assemblies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(montagem)
      });
      const dados = await resposta.json();
      if (!resposta.ok) {
        alert(dados.error || "Não foi possível enviar a solicitação.");
        return;
      }
      setEnviado(true);
    } catch {
      alert("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setEnviandoMontagem(false);
    }
  }

  async function registrarPedido() {
    const sessao = await fetch("/api/auth/me").then((resposta) => resposta.json()).catch(() => null);
    if (!sessao?.user) {
      window.location.href = "/login";
      return;
    }
    const items = carrinho.map((item) => ({ id: item.id, quantity: item.quantidade }));
    const resposta = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items, couponCode: cupom })
    });
    const dados = await resposta.json();
    if (!resposta.ok) {
      alert(dados.error || "Não foi possível registrar o pedido.");
      return;
    }
    setCarrinho([]);
    setCupom("");
    setCarrinhoAberto(false);
    alert(`Pedido registrado com sucesso! Número: ${dados.orderId}`);
    window.location.href = "/conta/pedidos";
  }

  return (
    <main>
      <div className="topbar">ENTREGA ESPECIAL • Consulte condições para sua região</div>

      <header className="header">
        <a className="logo" href="#">
          <span className="logo-mark">c.</span>
          <span>casa<span className="logo-light">&forma</span><small>MÓVEIS E DECORAÇÃO</small></span>
        </a>
        <button className="mobile-menu" aria-label="Abrir menu" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X /> : <Menu />}
        </button>
        <nav className={menuOpen ? "nav nav-open" : "nav"}>
          <a href="#ambientes" onClick={() => setMenuOpen(false)}>Ambientes</a>
          <a href="#produtos" onClick={() => setMenuOpen(false)}>Produtos</a>
          <a href="#cubagem" onClick={() => setMenuOpen(false)}>Calcular frete</a>
          <a href="#montagem" onClick={() => setMenuOpen(false)}>Montagem</a>
        </nav>
        <div className="header-actions">
          <button className="cart-trigger" onClick={() => setCarrinhoAberto(true)} aria-label="Abrir carrinho">
            <ShoppingBag size={19} /><span>Carrinho</span>{totalItens > 0 && <b>{totalItens}</b>}
          </button>
          <a className="header-cta" href="/login">Minha conta <ArrowRight size={16} /></a>
          <a className="text-link" href="/conta/pedidos">Meus pedidos</a>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span /> DESIGN QUE ACOLHE</span>
          <h1>Um lar com a<br /><em>sua personalidade.</em></h1>
          <p>Móveis e detalhes que transformam espaços em histórias. Encontre inspiração para cada cantinho da sua casa.</p>
          <div className="hero-actions">
            <a className="btn-primary" href="#ambientes">Explore os ambientes <ArrowRight size={17} /></a>
            <a className="text-link" href="#produtos">Ver coleção</a>
          </div>
          <div className="hero-note">
            <span className="note-icon"><BadgeCheck size={18} /></span>
            <span><b>Escolhas para durar</b><small>Design, conforto e qualidade em harmonia.</small></span>
          </div>
        </div>
        <div className="hero-image">
          <div className="hero-image-overlay" />
          <div className="image-caption"><span>01 / INSPIRAÇÃO</span><b>Naturalmente elegante.</b></div>
        </div>
        <div className="hero-vertical">CASA & FORMA — DESIGN PARA VIVER</div>
      </section>

      <section className="trust-strip">
        <div><Truck /><span><b>Entrega planejada</b><small>Logística para móveis e volumes grandes</small></span></div>
        <div><Ruler /><span><b>Medidas transparentes</b><small>Informações para comprar com segurança</small></span></div>
        <div><PackageCheck /><span><b>Montagem facilitada</b><small>Solicite atendimento para sua casa</small></span></div>
      </section>

      <section className="section" id="ambientes">
        <div className="section-heading">
          <div><span className="eyebrow">ENCONTRE SEU ESTILO</span><h2>Inspiração para <em>cada ambiente.</em></h2></div>
          <p>Ideias que combinam funcionalidade, conforto e beleza para acompanhar sua rotina.</p>
        </div>
        <div className="room-grid">
          {ambientes.map((item, index) => (
            <button
              type="button"
              className={`room-card room-${index}`}
              key={item.id}
              style={{ backgroundImage: `url("${item.foto}")` }}
              onClick={() => abrirAmbiente(item.nome)}
            >
              <div className="room-shade" />
              <span className="room-tag">{item.tag}</span>
              <div className="room-info">
                <h3>{item.nome}</h3><p>{item.descricao}</p>
                <span className="round-arrow"><ArrowRight size={18} /></span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="products-section" id="produtos">
        <div className="section-heading">
          <div><span className="eyebrow">CURADORIA CASA & FORMA</span><h2>Peças que fazem <em>sentido.</em></h2></div>
          <a className="text-link" href="#montagem">Consulte a coleção <ArrowRight size={16} /></a>
        </div>
        <div className="product-grid">
          {catalogo.slice(0, 3).map((produto, index) => (
            <article className="product-card" key={produto.id}>
              <div className="product-photo">
                <img src={produto.foto} alt={produto.nome} />
                <span className="product-number">0{index + 1}</span>
                <button className="favorite-button" onClick={() => alternarFavorito(produto.id)} aria-label="Salvar nos favoritos">
                  {favoritos.includes(produto.id) ? "♥" : "♡"}
                </button>
              </div>
              <div className="product-meta"><span>{produto.categoria}</span><span>{produto.medida}</span></div>
              <h3>{produto.nome}</h3>
              <b className="price">{moeda(produto.preco)}</b>
              {(produto.nota ?? 0) > 0 && (
                <small>★ {(produto.nota ?? 0).toFixed(1)} ({produto.avaliacoes ?? 0})</small>
              )}
              <small>{produto.estoque !== undefined ? `${produto.estoque} em estoque` : "Disponibilidade sob consulta"}</small>
              <button className="add-cart-button" onClick={() => adicionarCarrinho(produto.id)}>
                <ShoppingBag size={15} /> Adicionar ao carrinho
              </button>
              <button className="text-link" onClick={() => avaliarProduto(produto.id)}>Avaliar produto</button>
            </article>
          ))}
        </div>
        <p className="disclaimer">Imagens ilustrativas. Consulte disponibilidade, medidas e condições comerciais.</p>
      </section>

      {ambienteSelecionado && (
        <div className="overlay" onMouseDown={(evento) => { if (evento.target === evento.currentTarget) setAmbienteSelecionado(null); }}>
          <section className="catalog-modal" role="dialog" aria-modal="true" aria-label={`Catálogo de ${ambienteSelecionado}`}>
            <div className="modal-heading">
              <div><span className="eyebrow">CATÁLOGO DO AMBIENTE</span><h2>{ambienteSelecionado}</h2><p>Confira os móveis selecionados para este espaço.</p></div>
              <button className="icon-button" onClick={() => setAmbienteSelecionado(null)} aria-label="Fechar catálogo"><X /></button>
            </div>
            <div className="modal-products">
              {catalogo.filter((produto) => produtoPertenceAoAmbiente(produto, ambienteSelecionado)).map((produto) => (
                <article className="modal-product" key={produto.id}>
                  <img src={produto.foto} alt={produto.nome} />
                  <div className="modal-product-info">
                    <span>{produto.medida}</span><h3>{produto.nome}</h3><b>{moeda(produto.preco)}</b>
                    <button className="btn-primary" onClick={() => adicionarCarrinho(produto.id)}><ShoppingBag size={15} /> Adicionar</button>
                  </div>
                </article>
              ))}
              {catalogo.every((produto) => !produtoPertenceAoAmbiente(produto, ambienteSelecionado)) && (
                <p className="empty-catalog">Estamos preparando a seleção deste ambiente. Em breve, novidades!</p>
              )}
            </div>
          </section>
        </div>
      )}

      {carrinhoAberto && (
        <div className="overlay cart-overlay" onMouseDown={(evento) => { if (evento.target === evento.currentTarget) setCarrinhoAberto(false); }}>
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Carrinho de compras">
            <div className="cart-heading">
              <div><span className="eyebrow">SUA SELEÇÃO</span><h2>Meu carrinho <small>({totalItens})</small></h2></div>
              <button className="icon-button" onClick={() => setCarrinhoAberto(false)} aria-label="Fechar carrinho"><X /></button>
            </div>
            {carrinho.length === 0 ? (
              <div className="cart-empty">
                <ShoppingBag size={35} /><h3>Seu carrinho está vazio</h3>
                <p>Explore os ambientes e encontre peças para sua casa.</p>
                <button className="btn-primary" onClick={() => setCarrinhoAberto(false)}>Continuar comprando</button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {carrinho.map((item) => {
                    const produto = catalogo.find((p) => p.id === item.id);
                    if (!produto) return null;
                    return (
                      <article className="cart-item" key={item.id}>
                        <img src={produto.foto} alt={produto.nome} />
                        <div className="cart-item-info">
                          <h3>{produto.nome}</h3><b>{moeda(produto.preco)}</b>
                          <div className="quantity-control">
                            <button onClick={() => alterarQuantidade(item.id, -1)} aria-label="Diminuir quantidade"><Minus size={13} /></button>
                            <span>{item.quantidade}</span>
                            <button onClick={() => alterarQuantidade(item.id, 1)} aria-label="Aumentar quantidade"><Plus size={13} /></button>
                            <button className="remove-item" onClick={() => removerCarrinho(item.id)} aria-label="Remover produto"><Trash2 size={14} /></button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
                <div className="cart-summary">
                  <label className="coupon-field">Cupom de desconto
                    <input value={cupom} onChange={(evento) => setCupom(evento.target.value.toUpperCase())} placeholder="Digite seu cupom" />
                  </label>
                  <div><span>Subtotal</span><b>{moeda(totalCompra)}</b></div>
                  <p>Frete e montagem serão calculados/confirmados conforme endereço e produtos.</p>
                  <button className="btn-primary" onClick={registrarPedido}>Registrar pedido <ArrowRight size={16} /></button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      <section className="calculator-section" id="cubagem">
        <div className="calc-intro">
          <span className="eyebrow">LOGÍSTICA SEM SURPRESAS</span>
          <h2>Seu móvel tem espaço.<br /><em>Seu frete também.</em></h2>
          <p>Informe as dimensões da peça para estimar o volume ocupado no transporte. O resultado ajuda no planejamento do frete de itens grandes.</p>
          <div className="calc-tip"><Box size={20} /><span><b>Como medir?</b><small>Use metros. Exemplo: 2,20 m de largura, 0,90 m de altura e 0,85 m de profundidade.</small></span></div>
        </div>
        <div className="calc-card">
          <div className="calc-title"><span className="calc-icon"><Ruler /></span><div><h3>Calculadora de cubagem</h3><p>Preencha as medidas do produto</p></div></div>
          <div className="measure-grid">
            <label>Largura (m)<input type="number" min="0" step="0.01" value={largura} onChange={(evento) => setLargura(evento.target.value)} /></label>
            <label>Altura (m)<input type="number" min="0" step="0.01" value={altura} onChange={(evento) => setAltura(evento.target.value)} /></label>
            <label>Profundidade (m)<input type="number" min="0" step="0.01" value={profundidade} onChange={(evento) => setProfundidade(evento.target.value)} /></label>
            <label>Quantidade<input type="number" min="1" step="1" value={quantidade} onChange={(evento) => setQuantidade(evento.target.value)} /></label>
          </div>
          <div className="volume-result"><span>Volume total estimado</span><strong>{volume.toLocaleString("pt-BR", { minimumFractionDigits: 3, maximumFractionDigits: 3 })} <small>m³</small></strong><p>Fórmula: largura × altura × profundidade × quantidade</p></div>
          <p className="calc-warning">Esta é uma estimativa de cubagem, não o preço do frete. O valor final depende de distância, peso, embalagem, transportadora e condições de entrega.</p>
        </div>
      </section>

      <section className="assembly-section" id="montagem">
        <div className="assembly-image"><div className="assembly-label"><Armchair size={18} /> CUIDADO EM CADA DETALHE</div></div>
        <div className="assembly-content">
          <span className="eyebrow">DO NOSSO ESPAÇO PARA O SEU</span>
          <h2>Deixe a montagem<br />com a <em>gente.</em></h2>
          <p>Conte um pouco sobre o que você precisa. Nossa equipe poderá entrar em contato para entender os detalhes e combinar o melhor atendimento.</p>
          {enviado ? (
            <div className="success-message">
              <span><Check /></span>
              <div><b>Solicitação preenchida!</b><p>Sua solicitação foi registrada. Nossa equipe poderá entrar em contato para combinar o atendimento.</p><button onClick={() => setEnviado(false)}>Enviar outra solicitação</button></div>
            </div>
          ) : (
            <form className="assembly-form" onSubmit={enviarSolicitacao}>
              <div className="form-row">
                <label>Seu nome<input required value={montagem.nome} onChange={(evento) => setMontagem({ ...montagem, nome: evento.target.value })} placeholder="Como podemos chamar você?" /></label>
                <label>E-mail<input required type="email" value={montagem.email} onChange={(evento) => setMontagem({ ...montagem, email: evento.target.value })} placeholder="voce@email.com" /></label>
              </div>
              <div className="form-row">
                <label>Telefone / WhatsApp<input required value={montagem.telefone} onChange={(evento) => setMontagem({ ...montagem, telefone: evento.target.value })} placeholder="(00) 00000-0000" /></label>
                <label>Ambiente<select value={montagem.ambiente} onChange={(evento) => setMontagem({ ...montagem, ambiente: evento.target.value })}><option>Sala de estar</option><option>Quarto</option><option>Cozinha e jantar</option><option>Home office</option><option>Outro</option></select></label>
              </div>
              <label>Endereço para atendimento<input value={montagem.endereco} onChange={(evento) => setMontagem({ ...montagem, endereco: evento.target.value })} placeholder="Rua, número, cidade" /></label>
              <label>O que precisa ser montado?<textarea rows={3} value={montagem.descricao} onChange={(evento) => setMontagem({ ...montagem, descricao: evento.target.value })} placeholder="Conte quais móveis e detalhes importantes..." /></label>
              <button className="btn-primary form-submit" type="submit" disabled={enviandoMontagem}>{enviandoMontagem ? "Enviando..." : "Solicitar contato"} <ArrowRight size={17} /></button>
            </form>
          )}
        </div>
      </section>

      <section className="closing">
        <span className="eyebrow">CASA É ONDE A VIDA ACONTECE</span>
        <h2>Vamos criar um espaço<br /><em>que tenha a sua cara?</em></h2>
        <a href="#ambientes" className="btn-light">Encontre sua inspiração <ArrowRight size={17} /></a>
      </section>

      <footer className="footer">
        <a className="logo footer-logo" href="#"><span className="logo-mark">c.</span><span>casa<span className="logo-light">&forma</span><small>MÓVEIS E DECORAÇÃO</small></span></a>
        <p>Design para viver bem, todos os dias.</p>
        <div className="footer-links"><a href="#ambientes">Ambientes</a><a href="#cubagem">Cubagem</a><a href="#montagem">Montagem</a><a href="https://instagram.com" aria-label="Instagram"><Instagram size={18} /></a></div>
        <small>© 2026 Casa & Forma. Projeto demonstrativo.</small>
      </footer>
    </main>
  );
}
