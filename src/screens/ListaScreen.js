import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Button, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { listarProdutos } from '../api';
import { useFavoritos } from '../context/FavoritosContext';

export default function ListaScreen({ navigation }) {
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const { favoritos, alternarFavorito } = useFavoritos();

  const carregar = useCallback((sinal) => {
    setCarregando(true);
    setErro(null);
    listarProdutos({ signal: sinal })
      .then(setProdutos)
      .catch((e) => {
        if (e.name === 'AbortError') return;
        setErro('Não foi possível carregar os produtos. Verifique sua conexão com a internet e tente novamente.');
      })
      .finally(() => {
        if (!sinal?.aborted) setCarregando(false);
      });
  }, []);

  useEffect(() => {
    const controle = new AbortController();
    carregar(controle.signal);
    return () => controle.abort();
  }, [carregar]);

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" />
        <Text style={styles.mensagem}>Carregando...</Text>
      </View>
    );
  }

  if (erro) {
    return (
      <View style={styles.centro}>
        <Text style={[styles.mensagem, styles.erro]}>{erro}</Text>
        <Button title="Tentar novamente" onPress={() => carregar()} />
      </View>
    );
  }

  return (
    <FlatList
      data={produtos}
      keyExtractor={(item) => String(item.id)}
      ListEmptyComponent={<Text style={styles.mensagem}>Nenhum produto encontrado.</Text>}
      renderItem={({ item }) => (
        <Pressable style={styles.item} onPress={() => navigation.navigate('Detalhe', { produtoId: item.id })}>
          <Text style={styles.titulo}>{item.title}</Text>
          <Text>R$ {item.price}</Text>
          <Pressable onPress={() => alternarFavorito(item.id)} hitSlop={8}>
            <Text>{favoritos.includes(item.id) ? '★ Favorito' : '☆ Favoritar'}</Text>
          </Pressable>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  mensagem: { marginVertical: 12, fontSize: 16, textAlign: 'center' },
  erro: { color: '#b00020' },
  item: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#ddd' },
  titulo: { fontSize: 16, fontWeight: 'bold' },
});
