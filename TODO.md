# MANORA GOURMET — Entregas e critérios

## Identidade visual, página inicial e experiência responsiva
- [x] Criar uma página inicial com logotipo MANORA GOURMET, banner principal com apresentação atraente da marca, frase “Esse calor pede um açaí!”, botão “Ver nosso cardápio”, apresentação dos produtos, destaque para a qualidade e cremosidade dos açaís e informações sobre entregas e retirada.
- [x] Usar a imagem de referência enviada como inspiração para a identidade visual: roxo e uva predominantes, detalhes dourados elegantes, tons de creme, elementos visuais relacionados ao açaí/frutas/cremosidade e tipografia elegante, moderna e legível. A marca deve transmitir qualidade, sabor, confiança e desejo de compra, evitando aparência genérica.
- [x] Construir a experiência prioritariamente para celulares, responsiva também em tablets e computadores, com navegação intuitiva, carrinho acessível, botões destacados, animações leves, feedback visual ao adicionar produtos, carregamento rápido, boa apresentação das fotografias e botão flutuante de WhatsApp; evitar excesso de informações, animações pesadas e elementos desnecessários.
- [x] Adotar uma vitrine de delivery inspirada na referência compartilhada: navegação compacta, busca funcional, categoria visível e cards horizontais com acesso imediato à seleção de tamanho, quantidade e sacola; preservar a identidade visual e os dados comerciais da MANORA.

## Catálogo centralizado, fotografias e produtos disponíveis
- [x] Apresentar uma seção organizada de sabores; cada produto deve ter fotografia individual, nome, descrição, tamanhos em ml, preço de cada tamanho e botão para adicionar ao carrinho.
- [x] Apresentar Açaí tradicional (também descrito como açaí com leite em pó): 300 ml — R$ 13,00; 500 ml — R$ 16,00; Açaí de paçoca com amendoim: 300 ml — R$ 13,00; 500 ml — R$ 16,00; e Açaí com Mousse de Maracujá: 300 ml — R$ 15,00; 500 ml — R$ 18,00.
- [x] Não inventar sabores, preços ou tamanhos; disponibilizar somente itens confirmados pelo usuário. Enquanto não houver fotos personalizadas, usar imagens ilustrativas existentes ou recortes fiéis ao banner da MANORA, discretos e fáceis de substituir.
- [x] Exibir o selo “Mais pedido” somente no card do Açaí tradicional, conforme confirmação do usuário, sem alterar dados comerciais nem o comportamento dos demais produtos.
- [x] Manter catálogo centralizado e preparado para adicionar sabores com fotografias, descrições, tamanhos, preços, disponibilidade e categorias sem reconstruir as páginas. Deixar a estrutura preparada para atualizar informações de entrega e comerciais. Uma área administrativa protegida é opcional (“se possível”), não sendo requisito para esta primeira versão; o catálogo centralizado permite atualização no arquivo-fonte.

## Carrinho de compras persistente
- [x] Permitir adicionar produtos e escolher tamanho em ml; selecionar quantidade; adicionar vários sabores/tamanhos; aumentar ou diminuir quantidades; remover produtos; ver todos os itens; consultar subtotal e total.
- [x] Atualizar automaticamente os valores, manter o carrinho durante a navegação e após atualizar a página e disponibilizar botão de acesso à sacola com indicador da quantidade de itens. Após adicionar itens, manter um CTA fixo “Finalizar pedido” visível no desktop e no celular, abrindo diretamente o formulário de checkout.

## Checkout e informações do cliente
- [x] Implementar checkout simples e intuitivo que solicite nome, número de telefone, modalidade (entrega ou retirada), forma de pagamento e observações adicionais.
- [x] Para entrega, solicitar endereço completo, bairro e complemento ou referência. Para retirada, não exigir endereço de entrega.
- [x] Oferecer Pix, dinheiro e cartão. Se dinheiro, perguntar se precisa de troco e para qual valor.
- [x] Não implementar cobrança automática nem pagamento online nesta primeira versão.

## Finalização dinâmica exclusivamente pelo WhatsApp
- [x] Encaminhar os pedidos exclusivamente para WhatsApp +55 21 98931-4769 e disponibilizar botão destacado “FINALIZAR PEDIDO PELO WHATSAPP”.
- [x] Ao clicar, validar os dados obrigatórios preenchidos, organizar dinamicamente os produtos do carrinho, informar tamanhos e quantidades, calcular subtotal e total, incluir dados do cliente, entrega ou retirada, forma de pagamento, observações e troco quando aplicável; abrir o WhatsApp com uma mensagem pronta para envio.
- [x] Gerar a mensagem a partir dos dados reais, sem valores fixos do exemplo. O pedido somente será considerado enviado após o cliente abrir o WhatsApp e enviar a mensagem; não exibir confirmação falsa de pedido recebido antes disso.

## Entrega, retirada e operação
- [x] Informar que a marca atende em Santa Cruz, Rio de Janeiro, e oferecer receber em casa ou retirar o pedido.
- [x] Informar que a taxa de entrega deve ser consultada pelo WhatsApp, pois pode variar conforme a localização; não inventar taxas. Manter estrutura preparada para futura tabela de taxas por região.
- [x] Entregar site funcional, não apenas protótipo visual, com arquitetura organizada e código limpo; verificar responsividade, cálculos do carrinho e geração dinâmica da mensagem no fluxo desde a seleção de produtos até a abertura do WhatsApp. Não deixar botões sem funcionalidade e não inventar informações comerciais.


## Atualização visual solicitada em 03/12/2026

- [x] Remova o selo ou texto “Imagem ilustrativa” que aparece sobre as imagens dos produtos. Não substitua as fotos atuais dos produtos. Preserve os cards, preços, tamanhos e descrições.
- [x] Insira a nova imagem enviada com três garrafas MANORA GOURMET no lado direito do banner principal. Preserve gelo, frutas, respingos, efeitos líquidos, brilhos e sombras; não recorte as garrafas nem distorça a imagem; ajuste tamanho e posição para uma composição equilibrada.
- [x] Adicione ao banner movimento vertical suave, pequena variação de escala, entrada com fade-in e parallax muito sutil com movimento do mouse em computadores; em celulares, mantenha animação leve; respeite a preferência de redução de movimento do dispositivo.
- [x] Mantenha a cor verde característica do WhatsApp; ajuste tamanho e posição do botão para aparência mais profissional, sem disputar atenção com o carrinho flutuante, e preserve sua funcionalidade.
- [x] Preserve o nome e a identidade visual MANORA GOURMET, o logo atual, a paleta roxa/dourada/tons claros, produtos, preços, tamanhos, descrições, funcionamento do carrinho, adição e remoção de produtos, finalização pelo WhatsApp, informações/regras de entrega, responsividade e estrutura geral. Não invente produtos, preços ou funcionalidades.
- [ ] Execute o build do projeto; verifique erros de TypeScript e JavaScript; teste computador e celular; teste adicionar produto, alterar quantidades, remover produtos e finalizar o pedido pelo WhatsApp; confirme a apresentação da nova imagem e sua transparência; corrija os problemas encontrados.
- [ ] Após os testes, informe arquivos modificados, alterações, testes e resultados, pendências; deixe as alterações prontas para envio ao GitHub e publicação pela Vercel, sem publicar antes de concluir os testes.
