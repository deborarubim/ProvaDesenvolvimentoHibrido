import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE = 'favoritos';
const FavoritosContext = createContext(null);

export function FavoritosProvider({ children }) {
  const [favoritos, setFavoritos] = useState([]);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CHAVE)
      .then((salvo) => {
        if (salvo) setFavoritos(JSON.parse(salvo));
      })
      .catch((e) => console.warn('Falha ao ler favoritos:', e?.message))
      .finally(() => setCarregado(true));
  }, []);

  useEffect(() => {
    if (!carregado) return;
    AsyncStorage.setItem(CHAVE, JSON.stringify(favoritos)).catch((e) =>
      console.warn('Falha ao salvar favoritos:', e?.message)
    );
  }, [favoritos, carregado]);

  function alternarFavorito(id) {
    setFavoritos((atual) => (atual.includes(id) ? atual.filter((f) => f !== id) : [...atual, id]));
  }

  return (
    <FavoritosContext.Provider value={{ favoritos, alternarFavorito }}>
      {children}
    </FavoritosContext.Provider>
  );
}

export function useFavoritos() {
  const contexto = useContext(FavoritosContext);
  if (!contexto) {
    throw new Error('useFavoritos deve ser usado dentro de <FavoritosProvider>');
  }
  return contexto;
}
