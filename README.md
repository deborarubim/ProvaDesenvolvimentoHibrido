# Catalogo - Prova A2 de Desenvolvimento Hibrido

App Expo herdado de outra equipe. Ele lista produtos da API https://dummyjson.com/products,
mostra o detalhe de cada produto com avaliacoes salvas no Firebase (Firestore) e permite favoritar.
A equipe saiu e o app nao roda mais.

## Aluno

- Nome: Débora Gomes
- Matricula: 1250115474

## Como rodar

```bash
npm install
cp src/services/firebaseConfig.example.js src/services/firebaseConfig.js   # e preencha com os dados do seu projeto
npx expo start
```

Depois abra no navegador (tecla `w`), no emulador Android (tecla `a`) ou no Expo Go pelo QR Code.

> O arquivo `src/services/firebaseConfig.js` esta no `.gitignore` e nunca deve ser enviado para o GitHub.

## Questao 1 - Defeitos que impediam o app de funcionar

| Arquivo | O que estava errado | Como corrigi |
|---|---|---|
| App.js | Importava `./src/screens/ProdutoScreen`, arquivo que nao existe (a tela se chama `DetalheScreen.js`). O bundler falhava com "Unable to resolve module" e o app nao abria. | Troquei o import para `DetalheScreen` e registrei essa tela na rota `Detalhe`. |
| App.js | A arvore do app nao estava envolvida pelo `FavoritosProvider`. `useFavoritos()` retornava `null` e a `ListaScreen` quebrava ao desestruturar `{ favoritos, alternarFavorito }`. | Envolvi o `NavigationContainer` com `<FavoritosProvider>` e defini `initialRouteName="Lista"`. |
| src/screens/ListaScreen.js | Navegava com `navigation.navigate('Detalhe', { id: item.id })`, mas o detalhe le `route.params.produtoId`. O detalhe buscava `/products/undefined` e ficava carregando para sempre. | Passei o parametro com o nome correto: `{ produtoId: item.id }`. |
| src/context/FavoritosContext.js | O `AsyncStorage.setItem` era feito dentro do updater do `setState` (efeito colateral, executado duas vezes em StrictMode) e nao havia tratamento de erro; alem disso o `useFavoritos` falhava silenciosamente fora do provider. | A persistencia passou para um `useEffect` que grava sempre que `favoritos` muda (apenas depois da leitura inicial, para nao sobrescrever os dados salvos), com `catch`; `useFavoritos` lanca um erro claro se usado fora do provider. Os favoritos continuam salvos apos fechar e reabrir o app. |
| src/api.js | Nao verificava `resposta.ok`; erros HTTP eram tratados como sucesso e `dados.products` podia ser `undefined`, quebrando a `FlatList`. | Criei `obterJson` que lanca erro quando `!resposta.ok` e retorno `dados.products ?? []`. As funcoes aceitam `signal` para cancelamento. |
| src/screens/DetalheScreen.js | `listarAvaliacoes` (Firestore) nao tinha `catch`: com Firebase indisponivel/sem configuracao gerava "Unhandled promise rejection". | Adicionei tratamento de erro (avaliacoes ficam vazias e o produto continua sendo exibido) e mensagem de erro quando o produto nao carrega. |

## Questao 2 - Avaliacoes no Firebase

- ID do meu projeto Firebase: prova-desenvolvimento-hibrido

## Questao 3 - Estrutura segura do Firebase

- O `firebaseConfig` (que estava fixo, com chaves reais, em `src/services/firebase.js`) foi movido para `src/services/firebaseConfig.js`, com exportacao `default` e placeholders.
- `src/services/firebase.js` agora apenas importa `firebaseConfig` e inicializa o app (`getApps()` evita inicializacao duplicada).
- `src/services/firebaseConfig.js` e `.env*` foram adicionados ao `.gitignore`. Um modelo sem credenciais fica em `src/services/firebaseConfig.example.js`.
- Como a chave antiga ja foi publicada no historico do Git, ela deve ser revogada/rotacionada no Console do Firebase/Google Cloud.

## Questao 4 - Problemas escondidos

| Arquivo | Problema | Risco | Como corrigi |
|---|---|---|---|
| src/services/sessao.js (chamado em App.js) | O token de sessao (que inclui o e-mail do usuario) era gravado com `AsyncStorage.setItem('token', ...)`. No web o AsyncStorage e o `localStorage`, por isso o DevTools mostra o token em texto puro em Application > Local Storage. | Armazenamento inseguro: qualquer script injetado (XSS), extensao ou pessoa com acesso ao dispositivo/backup le o token e sequestra a sessao; o e-mail tambem fica exposto. | No Android/iOS o token passa a ser gravado com `expo-secure-store` (Keychain/Keystore, criptografado). No web, onde nao existe armazenamento seguro, ele fica apenas em memoria. O `entrar` remove o token antigo do AsyncStorage e adicionei `sair()` para apagar o token. |
| src/screens/DetalheScreen.js | O `useEffect` criava um `setInterval` de 30 s (`INTERVALO_ATUALIZACAO`) para rebuscar o produto e nunca chamava `clearInterval`. Cada abertura do detalhe criava um timer novo que continuava rodando depois de voltar para a lista: abrindo o mesmo produto 3 vezes, apos 30 s aparecem 3 requisicoes repetidas para `/products/:id` (e crescem a cada abertura), alem de `setState` em tela ja desmontada. | Vazamento de memoria e de timers, requisicoes duplicadas sem fim (consumo de bateria/dados, carga na API, possivel rate-limit/bloqueio) e respostas atrasadas sobrescrevendo o estado (condicao de corrida). | O efeito agora retorna uma funcao de limpeza que chama `clearInterval(intervalo)`, cancela requisicoes pendentes com `AbortController` e usa a flag `ativo` para ignorar respostas depois que a tela foi fechada. Assim so existe um timer enquanto o detalhe esta aberto. |

## Questao 5 - Carregando e erro na lista

A `ListaScreen` agora controla os estados `carregando` e `erro`:

- Enquanto busca os produtos mostra um indicador e o texto **"Carregando..."**.
- Se nao houver internet ou a requisicao falhar (erro de rede ou status HTTP diferente de 2xx), mostra a mensagem *"Não foi possível carregar os produtos. Verifique sua conexão com a internet e tente novamente."* e um botao **Tentar novamente**.
- A requisicao e cancelada (`AbortController`) se a tela for desmontada.
