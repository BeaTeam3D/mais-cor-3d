const MAIS_COR_CART_KEY = "mais_cor_3d_cart_v1";

function normalizarCor(cor) {
  return String(cor || "").trim();
}

function criarChaveItem(produto, cor) {
  return `${String(produto || "").trim().toLowerCase()}__${normalizarCor(cor).toLowerCase()}`;
}

function lerCarrinho() {
  try {
    const raw = localStorage.getItem(MAIS_COR_CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function guardarCarrinho(itens) {
  localStorage.setItem(MAIS_COR_CART_KEY, JSON.stringify(itens));
  window.dispatchEvent(new CustomEvent("cart:updated", { detail: itens }));
}

function adicionarAoCarrinho({ produto, cor, quantidade = 1, preco = null, imagem = "" }) {
  const nomeLimpo = String(produto || "").trim();
  const corLimpa = normalizarCor(cor);
  const qtd = Math.max(1, Number(quantidade || 1));
  if (!nomeLimpo) return lerCarrinho();

  const carrinho = lerCarrinho();
  const chave = criarChaveItem(nomeLimpo, corLimpa);
  const idx = carrinho.findIndex(item => criarChaveItem(item.produto, item.cor) === chave);

  if (idx >= 0) {
    carrinho[idx].quantidade = Number(carrinho[idx].quantidade || 0) + qtd;
    if (preco !== null && preco !== undefined) carrinho[idx].preco = preco;
  } else {
    carrinho.push({
      produto: nomeLimpo,
      cor: corLimpa,
      quantidade: qtd,
      preco: preco,
      imagem: imagem
    });
  }

  guardarCarrinho(carrinho);
  return carrinho;
}

function atualizarQuantidadeItem(index, novaQtd) {
  const carrinho = lerCarrinho();
  if (!carrinho[index]) return carrinho;
  const qtd = Number(novaQtd);
  if (qtd <= 0) {
    carrinho.splice(index, 1);
  } else {
    carrinho[index].quantidade = qtd;
  }
  guardarCarrinho(carrinho);
  return carrinho;
}

function removerItemCarrinho(index) {
  const carrinho = lerCarrinho();
  carrinho.splice(index, 1);
  guardarCarrinho(carrinho);
  return carrinho;
}

function limparCarrinho() {
  localStorage.removeItem(MAIS_COR_CART_KEY);
  window.dispatchEvent(new CustomEvent("cart:updated", { detail: [] }));
}

function totalUnidadesCarrinho(carrinho = lerCarrinho()) {
  return carrinho.reduce((acc, item) => acc + Number(item.quantidade || 0), 0);
}