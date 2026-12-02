// Cardápio do Combos Burguer. Para mudar preço, texto ou foto, edite só este arquivo.
// Fonte: stories do Instagram @combos.burguer.breves (CONFIRMAR com o cliente).
// Fotos em assets/produtos/ são recortes dos stories: PROVISÓRIAS, trocar por fotos limpas.
// Os nomes dos três "Combo 1" foram dados pelo ingrediente que os diferencia: o cliente deve definir os nomes oficiais.
window.CATEGORIAS = [
  { id: 'combos', titulo: 'Combos', sub: 'Hambúrguer + batata + calabresa + salgados' },
  { id: 'burguers', titulo: 'Burguers', sub: 'Só o hambúrguer, no pão brioche' }
];

window.PRODUTOS = [
  {
    id: 'combo-2', categoria: 'combos', nome: 'Combo 2', preco: 55.00,
    foto: 'assets/combo-2-recorte-p.webp', fotoG: 'assets/combo-2-recorte-g.webp', ajuste: 'recorte', dim: [900, 944], larg: [520, 900], // foto sem fundo (enviada pelo Magno)
    descricao: '2 burguers no pão brioche, 100g de carne defumada cada: um com queijo muçarela, alface, tomate, pepino agridoce, cebola salteada e maionese caseira; outro com salada da casa e maionese caseira. Com batata, calabresa e salgados.'
  },
  {
    id: 'combo-1-mucarela-calabresa', categoria: 'combos', nome: 'Combo 1 · Muçarela e calabresa', preco: 37.00,
    foto: 'assets/combo-1-recorte-p.webp', ajuste: 'recorte', // foto limpa, sem fundo (enviada pelo Magno)
    descricao: '1 burguer no pão brioche, 100g de carne defumada, queijo muçarela e calabresa. Com batata, salgados e maionese caseira.'
  },
  {
    id: 'combo-1-queijo-salada', categoria: 'combos', nome: 'Combo 1 · Queijo e salada', preco: 30.00,
    foto: 'assets/produtos/combo-1-queijo-salada.jpg',
    descricao: 'Pão de brioche, 100g de blend de carne defumada, queijo, alface, tomate, pepino agridoce, cebola salteada e maionese caseira. Com batata, calabresa e salgados.'
  },
  {
    id: 'combo-1-salada-da-casa', categoria: 'combos', nome: 'Combo 1 · Salada da casa', preco: 28.00,
    foto: 'assets/produtos/combo-1-salada-da-casa.jpg',
    descricao: 'Pão de brioche especial, 100g de blend de carne defumada, salada da casa e maionese caseira. Com batata, calabresa e salgados.'
  },
  {
    id: 'burguer-centro', categoria: 'burguers', nome: 'Burguer Centro', preco: 25.00,
    foto: 'assets/produtos/burguer-centro.jpg',
    descricao: 'Pão brioche, 100g de carne defumada, bacon fatiado, cebola caramelizada, cheddar cremoso e maionese caseira.'
  },
  {
    id: 'burguer-riacho-doce', categoria: 'burguers', nome: 'Burguer Riacho Doce', preco: 22.00,
    foto: 'assets/burguer-riacho-doce-recorte-p.webp', fotoG: 'assets/burguer-riacho-doce-recorte-g.webp', ajuste: 'recorte', dim: [1000, 716], larg: [560, 1000], // foto enviada pelo Magno, recortada do fundo
    descricao: 'Pão brioche, 100g de carne defumada, queijo muçarela, alface, tomate, pepino agridoce, cebola salteada e maionese caseira.'
  },
  {
    id: 'burguer-santa-cruz', categoria: 'burguers', nome: 'Burguer Santa Cruz', preco: 20.00,
    foto: 'assets/produtos/burguer-santa-cruz.jpg',
    descricao: 'Pão brioche, 100g de carne defumada, salada da casa e maionese caseira.'
  }
];

// WhatsApp da hamburgueria (do Instagram do cliente, confirmar).
window.WHATSAPP = '5591992547212';
