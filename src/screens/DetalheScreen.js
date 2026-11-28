import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { buscarProduto } from '../api';
import { INTERVALO_ATUALIZACAO } from '../config';
import { listarAvaliacoes } from '../services/avaliacoes';

export default function DetalheScreen({ route }) {
  const { produtoId } = route.params ?? {};
  const [produto, setProduto] = useState(null);
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    let ativo = true;
    const controle = new AbortController();

    function atualizarProduto() {
      buscarProduto(produtoId, { signal: controle.signal })
        .then((dados) => {
          if (ativo) {
            setProduto(dados);
            setErro(null);
          }
        })
        .catch((e) => {
          if (ativo && e.name !== 'AbortError') setErro('Não foi possível carregar o produto.');
        });
    }

    atualizarProduto();
    listarAvaliacoes(produtoId)
      .then((lista) => {
        if (ativo) setAvaliacoes(lista);
      })
      .catch((e) => console.warn('Falha ao carregar avaliacoes:', e?.message));

    const intervalo = setInterval(atualizarProduto, INTERVALO_ATUALIZACAO);

    return () => {
      ativo = false;
      clearInterval(intervalo);
      controle.abort();
    };
  }, [produtoId]);

  if (erro && !produto) {
    return (
      <View style={styles.container}>
        <Text style={styles.erro}>{erro}</Text>
      </View>
    );
  }

  if (!produto) return <ActivityIndicator style={styles.container} />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>{produto.title}</Text>
      <Text>{produto.description}</Text>
      <Text>R$ {produto.price}</Text>

      <Text style={styles.subtitulo}>Avaliações</Text>
      {avaliacoes.length === 0 && <Text>Nenhuma avaliação ainda.</Text>}
      {avaliacoes.map((a) => (
        <Text key={a.id}>{'★'.repeat(a.nota)} {a.comentario}</Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 16 },
  titulo: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  subtitulo: { fontSize: 16, fontWeight: 'bold', marginTop: 16, marginBottom: 4 },
  erro: { color: '#b00020', fontSize: 16 },
});
