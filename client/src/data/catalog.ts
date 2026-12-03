export type ProductSize = {
  ml: number;
  priceCents: number;
};

export type CatalogProduct = {
  id: string;
  name: string;
  description: string;
  category: string;
  available: boolean;
  image: string;
  imageAlt: string;
  imagePosition: string;
  sizes: ProductSize[];
};

/**
 * Catálogo fonte da verdade do cardápio. Para atualizar sabores, disponibilidade,
 * fotografias, descrições ou preços, altere este arquivo; a interface é gerada
 * a partir destes registros. Valores monetários ficam em centavos.
 */
export const catalog: CatalogProduct[] = [
  {
    id: "acai-tradicional",
    name: "Açaí tradicional",
    description: "500 ml de açaí cremoso e geladinho, combinado com uma generosa camada de leite em pó. Uma combinação deliciosa, com muito sabor e cremosidade em cada gole. Perfeito para adoçar seu Dia! Serve até 1 pessoa (aprox. 500 ml).",
    category: "Açaí em garrafa",
    available: true,
    image: "/images/acai-tradicional-referencia.jpg",
    imageAlt: "Imagem ilustrativa de açaí em garrafas da referência visual da MANORA GOURMET",
    imagePosition: "34% 59%",
    sizes: [
      { ml: 300, priceCents: 1300 },
      { ml: 500, priceCents: 1600 },
    ],
  },
  {
    id: "acai-pacoca-amendoim",
    name: "Açaí de paçoca com amendoim",
    description: "Açaí natural batido com paçoca, acompanhado de camadas generosas de leite condensado e amendoim. Uma combinação deliciosa para quem ama o sabor marcante do amendoim! Serve até 1 pessoa (aprox. 300 ml).",
    category: "Açaí em garrafa",
    available: true,
    image: "/images/acai-pacoca-referencia.jpg",
    imageAlt: "Imagem ilustrativa de açaí com paçoca da referência visual da MANORA GOURMET",
    imagePosition: "52% 62%",
    sizes: [
      { ml: 300, priceCents: 1300 },
      { ml: 500, priceCents: 1600 },
    ],
  },
  {
    id: "acai-mousse-maracuja",
    name: "Açaí com Mousse de Maracujá",
    description: "Açaí de garrafa, cremoso e preparado para deixar o seu dia mais gostoso, combinado com camadas de mousse de maracujá. Uma mistura equilibrada entre o sabor marcante do açaí e o toque cítrico do maracujá. Serve até 1 pessoa.",
    category: "Açaí em garrafa",
    available: true,
    image: "/images/acai-mousse-maracuja-referencia.jpg",
    imageAlt: "Açaí em garrafa com camadas amarelas de mousse de maracujá, ilustrado no banner da MANORA GOURMET",
    imagePosition: "50% 50%",
    sizes: [
      { ml: 300, priceCents: 1500 },
      { ml: 500, priceCents: 1800 },
    ],
  },
];

export const whatsappNumber = "5521989314769";
export const deliveryArea = "Santa Cruz, Rio de Janeiro";

export type CartItem = {
  productId: string;
  sizeMl: number;
  quantity: number;
};

export const CART_STORAGE_KEY = "manora-gourmet-cart-v1";
