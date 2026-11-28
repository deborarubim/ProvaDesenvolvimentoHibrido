import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const CHAVE_TOKEN = 'token';

let tokenEmMemoria = null;
const usarSecureStore = Platform.OS !== 'web';

export async function entrar(email) {
  const token = `tok_${email}_${Date.now()}`;
  await AsyncStorage.removeItem(CHAVE_TOKEN);
  if (usarSecureStore) {
    await SecureStore.setItemAsync(CHAVE_TOKEN, token);
  } else {
    tokenEmMemoria = token;
  }
  return token;
}

export async function obterToken() {
  if (usarSecureStore) return SecureStore.getItemAsync(CHAVE_TOKEN);
  return tokenEmMemoria;
}

export async function sair() {
  tokenEmMemoria = null;
  if (usarSecureStore) await SecureStore.deleteItemAsync(CHAVE_TOKEN);
}
