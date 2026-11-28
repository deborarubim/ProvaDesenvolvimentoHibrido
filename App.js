import { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import ListaScreen from './src/screens/ListaScreen';
import DetalheScreen from './src/screens/DetalheScreen';
import { FavoritosProvider } from './src/context/FavoritosContext';
import { entrar } from './src/services/sessao';

const Stack = createNativeStackNavigator();

export default function App() {
  useEffect(() => {
    entrar('aluno@uva.br').catch((erro) => console.warn('Falha ao iniciar sessao:', erro));
  }, []);

  return (
    <FavoritosProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Lista">
          <Stack.Screen name="Lista" component={ListaScreen} options={{ title: 'Catálogo' }} />
          <Stack.Screen name="Detalhe" component={DetalheScreen} options={{ title: 'Detalhe' }} />
        </Stack.Navigator>
        <StatusBar style="auto" />
      </NavigationContainer>
    </FavoritosProvider>
  );
}
