import { API_URL } from './config';

async function obterJson(url, opcoes) {
  const resposta = await fetch(url, opcoes);
  if (!resposta.ok) {
    throw new Error(`Erro ${resposta.status} ao acessar a API`);
  }
  return resposta.json();
}

export async function listarProdutos(opcoes) {
  const dados = await obterJson(`${API_URL}?limit=30`, opcoes);
  return dados.products ?? [];
}

export async function buscarProduto(id, opcoes) {
  return obterJson(`${API_URL}/${id}`, opcoes);
}
