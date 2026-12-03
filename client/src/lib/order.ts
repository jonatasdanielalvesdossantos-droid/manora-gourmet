import { catalog, type CartItem, type CatalogProduct, whatsappNumber } from "@/data/catalog";

export type Fulfillment = "Entrega" | "Retirada";
export type PaymentMethod = "Pix" | "Dinheiro" | "Cartão";

export type CheckoutDetails = {
  name: string;
  phone: string;
  fulfillment: Fulfillment;
  address?: string;
  neighborhood?: string;
  reference?: string;
  payment: PaymentMethod;
  needsChange?: boolean;
  changeFor?: number;
  observations?: string;
};

export type CartLine = {
  product: CatalogProduct;
  sizeMl: number;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
};

export function formatBRL(priceCents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(priceCents / 100);
}

export function getCartLines(items: CartItem[], products: CatalogProduct[] = catalog): CartLine[] {
  return items.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    const size = product?.sizes.find((entry) => entry.ml === item.sizeMl);
    if (!product || !product.available || !size || !Number.isInteger(item.quantity) || item.quantity < 1) {
      return [];
    }
    return [{
      product,
      sizeMl: size.ml,
      quantity: item.quantity,
      unitPriceCents: size.priceCents,
      lineTotalCents: size.priceCents * item.quantity,
    }];
  });
}

export function calculateSubtotal(items: CartItem[], products: CatalogProduct[] = catalog): number {
  return getCartLines(items, products).reduce((total, line) => total + line.lineTotalCents, 0);
}

export function getCartItemCount(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.quantity, 0);
}

export function normaliseCart(value: unknown, products: CatalogProduct[] = catalog): CartItem[] {
  if (!Array.isArray(value)) return [];
  const valid: CartItem[] = [];
  for (const candidate of value) {
    if (candidate === null || typeof candidate !== "object") continue;
    const item = candidate as Partial<CartItem>;
    const product = products.find((entry) => entry.id === item.productId && entry.available);
    const size = product?.sizes.find((entry) => entry.ml === item.sizeMl);
    if (!product || !size || !Number.isInteger(item.quantity) || Number(item.quantity) < 1) continue;
    const existing = valid.find((entry) => entry.productId === product.id && entry.sizeMl === size.ml);
    if (existing) existing.quantity = Math.min(99, existing.quantity + Number(item.quantity));
    else valid.push({ productId: product.id, sizeMl: size.ml, quantity: Math.min(99, Number(item.quantity)) });
  }
  return valid;
}

export function createOrderMessage(details: CheckoutDetails, items: CartItem[]): string {
  const lines = getCartLines(items);
  const subtotal = lines.reduce((total, line) => total + line.lineTotalCents, 0);
  const orderRows = lines.map((line) =>
    `${line.quantity}x ${line.product.name} — ${line.sizeMl} ml — ${formatBRL(line.lineTotalCents)}`,
  );

  const customerRows = [
    `Nome: ${details.name.trim()}`,
    `Telefone: ${details.phone.trim()}`,
    `Modalidade: ${details.fulfillment}`,
  ];
  if (details.fulfillment === "Entrega") {
    customerRows.push(
      `Endereço: ${details.address?.trim() ?? ""}`,
      `Bairro: ${details.neighborhood?.trim() ?? ""}`,
    );
    if (details.reference?.trim()) customerRows.push(`Complemento/referência: ${details.reference.trim()}`);
  }

  const paymentRows = [`Forma de pagamento: ${details.payment}`];
  if (details.payment === "Dinheiro") {
    paymentRows.push(details.needsChange
      ? `Troco: sim, para ${formatBRL(Math.round((details.changeFor ?? 0) * 100))}`
      : "Troco: não precisa");
  }
  if (details.observations?.trim()) paymentRows.push(`Observações: ${details.observations.trim()}`);
  if (details.fulfillment === "Entrega") {
    paymentRows.push("Taxa de entrega: consultar pelo WhatsApp conforme a localização.");
  }

  return [
    "Olá! Gostaria de fazer um pedido na MANORA GOURMET! 💜",
    "",
    "*MEU PEDIDO:*",
    ...orderRows,
    `*Subtotal dos produtos: ${formatBRL(subtotal)}*`,
    "",
    "*Dados do cliente:*",
    ...customerRows,
    ...paymentRows,
    "",
    `*Total dos produtos: ${formatBRL(subtotal)}*`,
    ...(details.fulfillment === "Entrega" ? ["(A taxa de entrega será confirmada pelo WhatsApp.)"] : []),
  ].join("\n");
}

export function createWhatsAppUrl(details: CheckoutDetails, items: CartItem[]): string {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(createOrderMessage(details, items))}`;
}
