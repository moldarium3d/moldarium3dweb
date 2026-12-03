# moldarium3dweb

site da loja

## React + TypeScript + Vite

Este template oferece uma configuração mínima para executar o React no Vite com HMR e algumas regras do ESLint.

Atualmente, existem dois plugins oficiais disponíveis:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) usa [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) usa [SWC](https://swc.rs/)

## Compilador do React

O Compilador do React está habilitado neste template. Consulte [esta documentação](https://react.dev/learn/react-compiler) para mais informações.

Observação: isso afetará o desempenho do ambiente de desenvolvimento e da compilação no Vite.
Você também pode testar o [suporte experimental nativo ao Compilador do React no plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) usando `compiler: true` nas opções do plugin, em vez de usar o plugin do Babel.

## Ampliando a configuração do ESLint

Se você estiver desenvolvendo uma aplicação para produção, recomendamos atualizar a configuração para habilitar regras de lint com reconhecimento de tipos:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Outras configurações...

      // Remova tseslint.configs.recommended e substitua por isto
      tseslint.configs.recommendedTypeChecked,
      // Como alternativa, use isto para regras mais rigorosas
      tseslint.configs.strictTypeChecked,
      // Opcionalmente, adicione isto para regras de estilo
      tseslint.configs.stylisticTypeChecked,

      // Outras configurações...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // outras opções...
    },
  },
])

```

Você também pode instalar [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) e [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) para regras de lint específicas do React:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Outras configurações...
      // Habilite as regras de lint para React
      reactX.configs['recommended-typescript'],
      // Habilite as regras de lint para React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // outras opções...
    },
  },
])

```
