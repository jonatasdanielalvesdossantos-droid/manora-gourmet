import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { CART_STORAGE_KEY, catalog, deliveryArea, type CartItem } from "@/data/catalog";
import {
  calculateSubtotal,
  createWhatsAppUrl,
  formatBRL,
  getCartItemCount,
  getCartLines,
  normaliseCart,
  type CheckoutDetails,
} from "@/lib/order";

type DrawerStep = "cart" | "checkout";
type FulfillmentChoice = "Entrega" | "Retirada";
type PaymentChoice = "Pix" | "Dinheiro" | "Cartão";

type ProductSelection = {
  sizeMl: number;
  quantity: number;
};

const initialSelections = Object.fromEntries(
  catalog.map((product) => [product.id, { sizeMl: product.sizes[0]?.ml ?? 300, quantity: 1 }]),
) as Record<string, ProductSelection>;

function pluralizeItems(count: number) {
  return `${count} ${count === 1 ? "item" : "itens"}`;
}

export default function Home() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      return saved ? normaliseCart(JSON.parse(saved)) : [];
    } catch {
      return [];
    }
  });
  const [selections, setSelections] = useState(initialSelections);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerStep, setDrawerStep] = useState<DrawerStep>("cart");
  const [notice, setNotice] = useState("");
  const [fulfillment, setFulfillment] = useState<FulfillmentChoice>("Entrega");
  const [payment, setPayment] = useState<PaymentChoice>("Pix");
  const [changeChoice, setChangeChoice] = useState<"yes" | "no" | "">("");
  const [searchTerm, setSearchTerm] = useState("");
  const heroArtRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // A storage quota/private-mode error must not prevent an in-session order.
    }
  }, [cart]);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsDrawerOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isDrawerOpen]);

  const cartLines = useMemo(() => getCartLines(cart), [cart]);
  const itemCount = getCartItemCount(cart);
  const subtotal = calculateSubtotal(cart);
  const visibleProducts = catalog.filter((product) =>
    product.available && `${product.name} ${product.description} ${product.category}`.toLocaleLowerCase("pt-BR").includes(searchTerm.trim().toLocaleLowerCase("pt-BR")),
  );

  function announce(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3200);
  }

  function updateSelection(productId: string, patch: Partial<ProductSelection>) {
    setSelections((current) => ({
      ...current,
      [productId]: { ...current[productId], ...patch },
    }));
  }

  function addProduct(productId: string) {
    const product = catalog.find((entry) => entry.id === productId);
    const selection = selections[productId];
    if (!product?.available || !selection) return;
    const validSize = product.sizes.some((entry) => entry.ml === selection.sizeMl);
    if (!validSize) return;

    const alreadyInCart = cart.find((entry) => entry.productId === product.id && entry.sizeMl === selection.sizeMl);
    if (alreadyInCart && alreadyInCart.quantity + selection.quantity > 99) {
      announce("O limite por item é 99 unidades.");
      return;
    }

    setCart((current) => {
      const existing = current.find((entry) => entry.productId === product.id && entry.sizeMl === selection.sizeMl);
      if (existing) {
        return current.map((entry) => entry === existing
          ? { ...entry, quantity: Math.min(99, entry.quantity + selection.quantity) }
          : entry);
      }
      return [...current, { productId: product.id, sizeMl: selection.sizeMl, quantity: selection.quantity }];
    });
    announce(`${product.name} · ${selection.sizeMl} ml adicionado à sacola.`);
  }

  function changeCartQuantity(productId: string, sizeMl: number, quantity: number) {
    if (quantity < 1) {
      setCart((current) => current.filter((entry) => !(entry.productId === productId && entry.sizeMl === sizeMl)));
      return;
    }
    setCart((current) => current.map((entry) =>
      entry.productId === productId && entry.sizeMl === sizeMl
        ? { ...entry, quantity: Math.min(99, quantity) }
        : entry,
    ));
  }

  function removeCartItem(productId: string, sizeMl: number) {
    setCart((current) => current.filter((entry) => !(entry.productId === productId && entry.sizeMl === sizeMl)));
  }

  function openCart() {
    setDrawerStep("cart");
    setIsDrawerOpen(true);
  }

  function openCheckout() {
    if (!cartLines.length) {
      openCart();
      return;
    }
    setDrawerStep("checkout");
    setIsDrawerOpen(true);
  }

  function handleCheckoutSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cartLines.length) {
      announce("Sua sacola está vazia.");
      setDrawerStep("cart");
      return;
    }

    const form = new FormData(event.currentTarget);
    const needsChange = payment === "Dinheiro" && changeChoice === "yes";
    const changeFor = needsChange ? Number(form.get("changeFor")) : undefined;
    if (needsChange && (!Number.isFinite(changeFor) || (changeFor ?? 0) < subtotal / 100)) {
      announce(`Informe um valor de troco igual ou maior que ${formatBRL(subtotal)}.`);
      return;
    }

    const details: CheckoutDetails = {
      name: String(form.get("name") ?? ""),
      phone: String(form.get("phone") ?? ""),
      fulfillment,
      address: String(form.get("address") ?? ""),
      neighborhood: String(form.get("neighborhood") ?? ""),
      reference: String(form.get("reference") ?? ""),
      payment,
      needsChange,
      changeFor,
      observations: String(form.get("observations") ?? ""),
    };

    // The browser opens WhatsApp with a prefilled message; the customer must send it.
    window.open(createWhatsAppUrl(details, cart), "_blank", "noopener,noreferrer");
    announce("O WhatsApp foi aberto com seu pedido. Envie a mensagem por lá para concluir.");
  }

  return (
    <main className="site-shell">
      <div className="announcement-bar">
        <span><MapPin size={13} strokeWidth={2} /> Atendemos em {deliveryArea}</span>
        <span className="announcement-divider" aria-hidden="true" />
        <span>Entrega ou retirada <span className="announcement-dot">·</span> taxa consultada pelo WhatsApp</span>
      </div>

      <header className="site-header">
        <a className="brand-lockup" href="#inicio" aria-label="MANORA GOURMET — início">
          <span className="brand-symbol" aria-hidden="true"><span>M</span><Sparkles size={10} /></span>
          <span className="brand-wordmark">
            <span className="brand-name">MANORA</span>
            <span className="brand-subtitle">G O U R M E T</span>
          </span>
        </a>
        <nav className="desktop-nav" aria-label="Navegação principal">
          <a href="#inicio">Início</a>
          <a href="#cardapio">Cardápio</a>
          <a href="#entrega">Entrega & retirada</a>
        </nav>
        <button className="header-cart-button" type="button" onClick={openCart} aria-label={`Abrir sacola, ${pluralizeItems(itemCount)}`}>
          <ShoppingBag size={17} strokeWidth={1.8} />
          <span className="header-cart-label">Sacola</span>
          <span className="cart-count">{itemCount}</span>
        </button>
      </header>

      <section
        className="hero-section"
        id="inicio"
        aria-labelledby="hero-title"
        onPointerMove={(event) => {
          const heroArt = heroArtRef.current;
          const supportsMouseParallax = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
          const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          if (!heroArt || event.pointerType !== "mouse" || !supportsMouseParallax || prefersReducedMotion) return;

          const bounds = event.currentTarget.getBoundingClientRect();
          if (!bounds.width || !bounds.height) return;
          const horizontal = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
          const vertical = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
          heroArt.style.setProperty("--parallax-x", `${(-horizontal * 3).toFixed(2)}px`);
          heroArt.style.setProperty("--parallax-y", `${(-vertical * 2).toFixed(2)}px`);
        }}
        onPointerLeave={() => {
          heroArtRef.current?.style.setProperty("--parallax-x", "0px");
          heroArtRef.current?.style.setProperty("--parallax-y", "0px");
        }}
      >
        <div className="hero-glow hero-glow-one" aria-hidden="true" />
        <div className="hero-glow hero-glow-two" aria-hidden="true" />
        <div className="hero-copy">
          <div className="eyebrow eyebrow-light"><span className="eyebrow-line" /> AÇAÍ GOURMET EM GARRAFAS</div>
          <h1 id="hero-title">Esse calor<br /><em>pede um açaí!</em></h1>
          <p className="hero-description">Refresque seu dia com a cremosidade e o sabor irresistível da MANORA GOURMET.</p>
          <div className="hero-actions">
            <a className="button button-gold" href="#cardapio">Ver nosso cardápio <ArrowRight size={17} /></a>
            <a className="hero-text-link" href="#entrega">Conheça as opções <ArrowDown size={15} /></a>
          </div>
          <div className="hero-footnote"><span className="tiny-sparkle">✦</span> Feito para os dias que pedem um momento especial</div>
        </div>
        <div ref={heroArtRef} className="hero-art-wrap">
          <div className="hero-art-frame">
            <img
              src="/images/manora-hero.webp"
              alt="Três garrafas de açaí MANORA GOURMET com frutas, gelo, respingos e o selo 100% Gelado."
              className="hero-art-image"
              width={1376}
              height={768}
              fetchPriority="high"
            />
          </div>
        </div>
        <a className="hero-scroll" href="#cardapio" aria-label="Descer para o cardápio"><span>DESLIZE PARA SABOREAR</span><ArrowDown size={15} /></a>
      </section>

      <section className="intro-strip" aria-label="Destaques da MANORA GOURMET">
        <div><span className="intro-icon"><Sparkles size={17} /></span><span><strong>Cremosidade que conquista</strong><small>Um carinho em cada garrafa</small></span></div>
        <span className="intro-separator" aria-hidden="true" />
        <div><span className="intro-icon"><Truck size={17} /></span><span><strong>Do nosso jeito até você</strong><small>Entrega ou retirada em Santa Cruz</small></span></div>
        <span className="intro-separator" aria-hidden="true" />
        <div><span className="intro-icon"><MessageCircle size={17} /></span><span><strong>Pedido simples e direto</strong><small>Finalize pelo WhatsApp</small></span></div>
      </section>

      <section className="menu-section" id="cardapio" aria-labelledby="menu-title">
        <div className="section-heading">
          <div>
            <div className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> O CARDÁPIO</div>
            <h2 id="menu-title">Seu próximo<br /><em>favorito está aqui.</em></h2>
          </div>
          <p>Escolha seu sabor, selecione o tamanho e monte sua sacola. Simples assim — do primeiro clique ao seu açaí.</p>
        </div>

        <div className="catalog-toolbar">
          <label className="catalog-search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Busque por um produto"
              aria-label="Busque por um produto"
            />
            {searchTerm && <button type="button" onClick={() => setSearchTerm("")} aria-label="Limpar busca"><X size={16} /></button>}
          </label>
          <span className="catalog-category"><span aria-hidden="true">●</span> Açaí em garrafa</span>
        </div>

        <div className="product-grid">
          {visibleProducts.map((product, index) => {
            const selection = selections[product.id] ?? { sizeMl: product.sizes[0]?.ml ?? 300, quantity: 1 };
            return (
              <article className={`product-card product-card-${index + 1}`} key={product.id}>
                <div className={`product-photo product-photo-${index + 1}`}>
                  <img
                    src={product.image}
                    alt={product.imageAlt}
                    style={{ objectPosition: product.imagePosition }}
                    loading="lazy"
                  />
                  <span className="product-index">0{index + 1}</span>
                </div>
                <div className="product-info">
                  <div className="product-label-row">
                    <span className="product-category">{product.category}</span>
                    {product.id === "acai-tradicional" && (
                      <span className="product-badge"><Sparkles size={11} aria-hidden="true" /> Mais pedido</span>
                    )}
                  </div>
                  <h3>{product.name}</h3>
                  <p className="product-description">{product.description}</p>
                  <div className="size-picker" aria-label={`Escolha o tamanho para ${product.name}`}>
                    {product.sizes.map((size) => (
                      <button
                        key={size.ml}
                        className={`size-option ${selection.sizeMl === size.ml ? "is-selected" : ""}`}
                        type="button"
                        aria-pressed={selection.sizeMl === size.ml}
                        onClick={() => updateSelection(product.id, { sizeMl: size.ml })}
                      >
                        <span>{size.ml} ml</span>
                        <strong>{formatBRL(size.priceCents)}</strong>
                      </button>
                    ))}
                  </div>
                  <div className="product-buy-row">
                    <div className="quantity-control" aria-label={`Quantidade de ${product.name}`}>
                      <button type="button" aria-label="Diminuir quantidade" onClick={() => updateSelection(product.id, { quantity: Math.max(1, selection.quantity - 1) })}><Minus size={14} /></button>
                      <span aria-live="polite">{selection.quantity}</span>
                      <button type="button" aria-label="Aumentar quantidade" onClick={() => updateSelection(product.id, { quantity: Math.min(99, selection.quantity + 1) })}><Plus size={14} /></button>
                    </div>
                    <button className="button button-dark add-button" type="button" onClick={() => addProduct(product.id)}>
                      <ShoppingBag size={15} /> Adicionar
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {visibleProducts.length === 0 ? (
          <p className="catalog-empty" role="status">Nenhum produto encontrado para “{searchTerm}”. Tente buscar outro termo.</p>
        ) : <p className="catalog-note"><Sparkles size={13} /> As imagens são ilustrativas e serão substituídas por fotografias próprias dos sabores.</p>}
      </section>

      <section className="quality-section" aria-label="Qualidade MANORA GOURMET">
        <div className="quality-mark"><span>MG</span><Sparkles size={14} /></div>
        <div className="quality-copy">
          <div className="eyebrow eyebrow-light"><span className="eyebrow-line" /> UM MOMENTO SÓ SEU</div>
          <h2>Textura cremosa.<br /><em>Sabor para lembrar.</em></h2>
          <p>Açaí em garrafas para refrescar sua rotina com aquele toque especial da MANORA GOURMET.</p>
        </div>
        <div className="quality-stamp" aria-hidden="true"><span>FEITO COM</span><strong>carinho</strong><span>EM CADA GARRAFA</span></div>
        <span className="quality-orb quality-orb-one" aria-hidden="true" />
        <span className="quality-orb quality-orb-two" aria-hidden="true" />
      </section>

      <section className="fulfillment-section" id="entrega" aria-labelledby="fulfillment-title">
        <div className="fulfillment-heading">
          <div className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> PERTO DE VOCÊ</div>
          <h2 id="fulfillment-title">Do seu jeito,<br /><em>na sua hora.</em></h2>
          <p>Estamos em Santa Cruz, Rio de Janeiro. Escolha como prefere receber seu pedido.</p>
        </div>
        <div className="fulfillment-options">
          <article className="fulfillment-card">
            <span className="fulfillment-icon"><Truck size={21} strokeWidth={1.7} /></span>
            <div className="fulfillment-text"><h3>Receba em casa</h3><p>Informe seu endereço e bairro no checkout. A taxa de entrega é consultada pelo WhatsApp conforme a localização.</p></div>
            <span className="fulfillment-number">01</span>
          </article>
          <article className="fulfillment-card">
            <span className="fulfillment-icon"><MapPin size={21} strokeWidth={1.7} /></span>
            <div className="fulfillment-text"><h3>Retire seu pedido</h3><p>Prefere buscar? Escolha retirada e combine os detalhes diretamente pelo WhatsApp.</p></div>
            <span className="fulfillment-number">02</span>
          </article>
          <button className="delivery-question" type="button" onClick={() => window.open("https://wa.me/5521989314769?text=Ol%C3%A1!%20Gostaria%20de%20consultar%20a%20entrega%20da%20MANORA%20GOURMET.", "_blank", "noopener,noreferrer")}>
            <MessageCircle size={17} /> Consultar entrega pelo WhatsApp <ArrowRight size={16} />
          </button>
        </div>
      </section>

      <section className="last-call">
        <div className="last-call-inner">
          <span className="last-call-kicker">SEU MOMENTO MANORA COMEÇA AQUI</span>
          <h2>O calor chamou.<br /><em>O açaí respondeu.</em></h2>
          <a className="button button-gold" href="#cardapio">Escolher meu açaí <ArrowRight size={17} /></a>
        </div>
        <span className="last-call-decoration" aria-hidden="true">✧</span>
      </section>

      <footer className="site-footer">
        <a className="brand-lockup footer-brand" href="#inicio" aria-label="MANORA GOURMET — voltar ao início">
          <span className="brand-symbol" aria-hidden="true"><span>M</span><Sparkles size={10} /></span>
          <span className="brand-wordmark"><span className="brand-name">MANORA</span><span className="brand-subtitle">G O U R M E T</span></span>
        </a>
        <p>Açaí gourmet em garrafas <span>·</span> Santa Cruz, Rio de Janeiro</p>
        <a className="footer-whatsapp" href="https://wa.me/5521989314769" target="_blank" rel="noreferrer"><MessageCircle size={15} /> (21) 98931-4769</a>
        <span className="footer-copyright">© MANORA GOURMET</span>
      </footer>

      {itemCount > 0 && !isDrawerOpen && (
        <button className="sticky-checkout-bar" type="button" onClick={openCheckout} aria-label={`Finalizar pedido com ${pluralizeItems(itemCount)} no valor de ${formatBRL(subtotal)}`}>
          <span className="sticky-checkout-icon"><ShoppingBag size={17} /><span>{itemCount}</span></span>
          <span>Finalizar pedido <small>{pluralizeItems(itemCount)} na sacola</small></span>
          <strong>{formatBRL(subtotal)}</strong>
        </button>
      )}

      <a
        className={`floating-whatsapp ${itemCount > 0 ? "is-raised" : ""}`}
        href="https://wa.me/5521989314769?text=Ol%C3%A1!%20Gostaria%20de%20falar%20com%20a%20MANORA%20GOURMET."
        target="_blank"
        rel="noreferrer"
        aria-label="Fale com a MANORA GOURMET pelo WhatsApp"
      ><MessageCircle size={22} /><span>WhatsApp</span></a>

      {notice && <div className="toast-message" role="status"><Check size={16} /> {notice}</div>}

      {isDrawerOpen && (
        <div className="drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsDrawerOpen(false); }}>
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
            <div className="drawer-header">
              {drawerStep === "checkout" ? (
                <button className="drawer-back-button" type="button" onClick={() => setDrawerStep("cart")}><ArrowLeft size={17} /> Voltar</button>
              ) : <span className="drawer-kicker">SUA SELEÇÃO MANORA</span>}
              <button className="drawer-close" type="button" aria-label="Fechar sacola" onClick={() => setIsDrawerOpen(false)}><X size={20} /></button>
              <h2 id="drawer-title">{drawerStep === "cart" ? "Sua sacola" : "Finalizar pedido"}</h2>
              {drawerStep === "cart" && <p>{pluralizeItems(itemCount)} escolhidos com carinho</p>}
              {drawerStep === "checkout" && <p>Preencha seus dados para continuar no WhatsApp.</p>}
            </div>

            {drawerStep === "cart" ? (
              <>
                <div className="drawer-content">
                  {cartLines.length === 0 ? (
                    <div className="empty-cart">
                      <span className="empty-cart-icon"><ShoppingBag size={27} /></span>
                      <h3>Sua sacola está esperando.</h3>
                      <p>Escolha um sabor do cardápio e comece seu pedido.</p>
                      <button className="button button-dark" type="button" onClick={() => setIsDrawerOpen(false)}>Explorar sabores <ArrowRight size={15} /></button>
                    </div>
                  ) : (
                    <div className="cart-line-list">
                      {cartLines.map((line) => (
                        <article className="cart-line" key={`${line.product.id}-${line.sizeMl}`}>
                          <div className="cart-line-image"><img src={line.product.image} alt="" style={{ objectPosition: line.product.imagePosition }} /></div>
                          <div className="cart-line-details">
                            <h3>{line.product.name}</h3>
                            <p>{line.sizeMl} ml <span>·</span> {formatBRL(line.unitPriceCents)} cada</p>
                            <div className="cart-line-bottom">
                              <div className="quantity-control quantity-control-small">
                                <button type="button" aria-label={`Diminuir quantidade de ${line.product.name}`} onClick={() => changeCartQuantity(line.product.id, line.sizeMl, line.quantity - 1)}><Minus size={12} /></button>
                                <span>{line.quantity}</span>
                                <button type="button" aria-label={`Aumentar quantidade de ${line.product.name}`} onClick={() => changeCartQuantity(line.product.id, line.sizeMl, line.quantity + 1)}><Plus size={12} /></button>
                              </div>
                              <strong>{formatBRL(line.lineTotalCents)}</strong>
                            </div>
                          </div>
                          <button className="remove-item" type="button" aria-label={`Remover ${line.product.name} de ${line.sizeMl} ml`} onClick={() => removeCartItem(line.product.id, line.sizeMl)}><Trash2 size={15} /></button>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
                {cartLines.length > 0 && (
                  <div className="drawer-summary">
                    <div className="summary-row"><span>Subtotal dos produtos</span><strong>{formatBRL(subtotal)}</strong></div>
                    <div className="delivery-hint"><Truck size={14} /><span>Taxa de entrega consultada pelo WhatsApp. O total abaixo considera os produtos.</span></div>
                    <div className="summary-total"><span>Total dos produtos</span><strong>{formatBRL(subtotal)}</strong></div>
                    <button className="button button-dark drawer-continue" type="button" onClick={() => setDrawerStep("checkout")}>Continuar pedido <ArrowRight size={17} /></button>
                    <button className="keep-shopping" type="button" onClick={() => setIsDrawerOpen(false)}>Continuar escolhendo <ChevronDown size={14} /></button>
                  </div>
                )}
              </>
            ) : (
              <form className="checkout-form" onSubmit={handleCheckoutSubmit}>
                <div className="checkout-form-scroll">
                  <section className="form-section">
                    <div className="form-section-title"><span>01</span><h3>Seus dados</h3></div>
                    <label className="form-field"><span>Nome completo <b>*</b></span><input name="name" autoComplete="name" placeholder="Como podemos chamar você?" required minLength={2} /></label>
                    <label className="form-field"><span>Telefone <b>*</b></span><input name="phone" type="tel" autoComplete="tel" placeholder="(21) 99999-9999" required minLength={8} maxLength={20} /></label>
                  </section>

                  <section className="form-section">
                    <div className="form-section-title"><span>02</span><h3>Como receber</h3></div>
                    <div className="choice-grid">
                      {(["Entrega", "Retirada"] as const).map((option) => (
                        <label className={`choice-card ${fulfillment === option ? "is-active" : ""}`} key={option}>
                          <input type="radio" name="fulfillment" value={option} checked={fulfillment === option} onChange={() => setFulfillment(option)} />
                          {option === "Entrega" ? <Truck size={17} /> : <MapPin size={17} />}
                          <span>{option === "Entrega" ? "Receber em casa" : "Retirar pedido"}</span>
                        </label>
                      ))}
                    </div>
                    {fulfillment === "Entrega" ? (
                      <div className="delivery-fields">
                        <label className="form-field"><span>Endereço completo <b>*</b></span><input name="address" autoComplete="street-address" placeholder="Rua, número e localidade" required={fulfillment === "Entrega"} /></label>
                        <label className="form-field"><span>Bairro <b>*</b></span><input name="neighborhood" autoComplete="address-level2" placeholder="Seu bairro" required={fulfillment === "Entrega"} /></label>
                        <label className="form-field"><span>Complemento ou referência</span><input name="reference" placeholder="Apartamento, portão, ponto de referência…" /></label>
                        <p className="form-note"><Truck size={13} /> A taxa de entrega será consultada pelo WhatsApp.</p>
                      </div>
                    ) : (
                      <p className="form-note pickup-note"><MapPin size={13} /> Retirada em {deliveryArea}. Combine os detalhes pelo WhatsApp.</p>
                    )}
                  </section>

                  <section className="form-section">
                    <div className="form-section-title"><span>03</span><h3>Pagamento</h3></div>
                    <div className="payment-options">
                      {(["Pix", "Dinheiro", "Cartão"] as const).map((option) => (
                        <label className={`payment-option ${payment === option ? "is-active" : ""}`} key={option}>
                          <input type="radio" name="payment" value={option} checked={payment === option} onChange={() => { setPayment(option); if (option !== "Dinheiro") setChangeChoice(""); }} />
                          <span className="radio-dot" />{option}
                        </label>
                      ))}
                    </div>
                    {payment === "Dinheiro" && (
                      <div className="change-question">
                        <span>Precisa de troco?</span>
                        <div className="change-options">
                          <label><input type="radio" name="changeNeed" value="yes" required={payment === "Dinheiro"} checked={changeChoice === "yes"} onChange={() => setChangeChoice("yes")} /> Sim</label>
                          <label><input type="radio" name="changeNeed" value="no" required={payment === "Dinheiro"} checked={changeChoice === "no"} onChange={() => setChangeChoice("no")} /> Não</label>
                        </div>
                        {changeChoice === "yes" && <label className="form-field change-value"><span>Troco para quanto? <b>*</b></span><input name="changeFor" type="number" min={(subtotal / 100).toFixed(2)} step="0.01" required placeholder={`Mínimo ${formatBRL(subtotal)}`} /></label>}
                      </div>
                    )}
                    <label className="form-field observations-field"><span>Observações <small>opcional</small></span><textarea name="observations" rows={3} placeholder="Algum detalhe importante para o pedido?" /></label>
                  </section>
                </div>
                <div className="checkout-footer">
                  <div className="summary-row"><span>Total dos produtos</span><strong>{formatBRL(subtotal)}</strong></div>
                  {fulfillment === "Entrega" && <p className="checkout-delivery-note">Taxa de entrega a confirmar pelo WhatsApp.</p>}
                  <button className="button button-whatsapp checkout-submit" type="submit"><MessageCircle size={18} /> FINALIZAR PEDIDO PELO WHATSAPP</button>
                  <p className="send-disclaimer">O WhatsApp abrirá com sua mensagem preenchida. Envie-a por lá para concluir o pedido.</p>
                </div>
              </form>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
