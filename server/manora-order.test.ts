import { describe, expect, it } from "vitest";
import { catalog, type CartItem } from "../client/src/data/catalog";
import {
  calculateSubtotal,
  createOrderMessage,
  createWhatsAppUrl,
  getCartItemCount,
  normaliseCart,
} from "../client/src/lib/order";

const mixedCart: CartItem[] = [
  { productId: "acai-tradicional", sizeMl: 300, quantity: 1 },
  { productId: "acai-pacoca-amendoim", sizeMl: 500, quantity: 1 },
];
const normaliseCurrencySpaces = (value: string) => value.replace(/\u00a0/g, " ");

describe("cardápio e pedido MANORA GOURMET", () => {
  it("mantém os três produtos, tamanhos e preços aprovados", () => {
    expect(catalog.map((product) => product.name)).toEqual([
      "Açaí tradicional",
      "Açaí de paçoca com amendoim",
      "Açaí com Mousse de Maracujá",
    ]);
    expect(catalog.map((product) => product.sizes.map(({ ml, priceCents }) => [ml, priceCents]))).toEqual([
      [[300, 1300], [500, 1600]],
      [[300, 1300], [500, 1600]],
      [[300, 1500], [500, 1800]],
    ]);
  });

  it("inclui mousse de maracujá com os preços informados no pedido dinâmico", () => {
    const mousseCart: CartItem[] = [
      { productId: "acai-mousse-maracuja", sizeMl: 300, quantity: 2 },
      { productId: "acai-mousse-maracuja", sizeMl: 500, quantity: 1 },
    ];
    const message = normaliseCurrencySpaces(createOrderMessage({
      name: "Ana Souza",
      phone: "21999998888",
      fulfillment: "Retirada",
      payment: "Pix",
    }, mousseCart));

    expect(calculateSubtotal(mousseCart)).toBe(4800);
    expect(message).toContain("2x Açaí com Mousse de Maracujá — 300 ml — R$ 30,00");
    expect(message).toContain("1x Açaí com Mousse de Maracujá — 500 ml — R$ 18,00");
    expect(message).toContain("Total dos produtos: R$ 48,00");
  });

  it("calcula o subtotal e a quantidade de unidades do carrinho", () => {
    expect(calculateSubtotal(mixedCart)).toBe(2900);
    expect(getCartItemCount(mixedCart)).toBe(2);
    expect(calculateSubtotal([
      { productId: "acai-tradicional", sizeMl: 500, quantity: 2 },
    ])).toBe(3200);
  });

  it("descarta itens inválidos ao restaurar o carrinho salvo", () => {
    expect(normaliseCart([
      { productId: "acai-tradicional", sizeMl: 300, quantity: 2 },
      { productId: "sabor-inexistente", sizeMl: 300, quantity: 1 },
      { productId: "acai-tradicional", sizeMl: 750, quantity: 1 },
      { productId: "acai-pacoca-amendoim", sizeMl: 500, quantity: 0 },
    ])).toEqual([{ productId: "acai-tradicional", sizeMl: 300, quantity: 2 }]);
  });

  it("monta uma mensagem dinâmica de entrega sem inventar taxa", () => {
    const message = normaliseCurrencySpaces(createOrderMessage({
      name: "Ana Souza",
      phone: "21999998888",
      fulfillment: "Entrega",
      address: "Rua das Flores, 12",
      neighborhood: "Santa Cruz",
      reference: "Casa azul",
      payment: "Pix",
      observations: "Sem observações especiais",
    }, mixedCart));

    expect(message).toContain("1x Açaí tradicional — 300 ml — R$ 13,00");
    expect(message).toContain("1x Açaí de paçoca com amendoim — 500 ml — R$ 16,00");
    expect(message).toContain("Subtotal dos produtos: R$ 29,00");
    expect(message).toContain("Total dos produtos: R$ 29,00");
    expect(message).toContain("Taxa de entrega: consultar pelo WhatsApp conforme a localização.");
    expect(message).toContain("Nome: Ana Souza");
    expect(message).not.toMatch(/R\$\s?\d+[,.]\d{2}.*(taxa|entrega)/i);
  });

  it("inclui troco quando solicitado e cria link exclusivamente para o WhatsApp informado", () => {
    const details = {
      name: "João",
      phone: "21 98888-7777",
      fulfillment: "Retirada" as const,
      payment: "Dinheiro" as const,
      needsChange: true,
      changeFor: 50,
    };
    const message = normaliseCurrencySpaces(createOrderMessage(details, mixedCart));
    expect(message).toContain("Troco: sim, para R$ 50,00");
    expect(message).not.toContain("Taxa de entrega");

    const url = new URL(createWhatsAppUrl(details, mixedCart));
    expect(url.origin + url.pathname).toBe("https://wa.me/5521989314769");
    expect(normaliseCurrencySpaces(url.searchParams.get("text") ?? "")).toContain("Total dos produtos: R$ 29,00");
  });
});
