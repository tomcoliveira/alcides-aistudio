# ALCIDES AI STUDIO — DIAGNÓSTICO

Gerado em: 2025-11-11T11:20:45.855819Z

## STACK E DEPENDÊNCIAS

- Stack estimada: Vite, React
- Dependências (parcial): @google/genai, @types/node, @vitejs/plugin-react, react, react-dom, typescript, vite

## SCRIPTS NPM

- `dev`: `vite`
- `build`: `vite build`
- `preview`: `vite preview`

## VARIÁVEIS DE AMBIENTE

- Usadas no código: API_KEY, BOOK_LANG, CLICKUP_API_KEY, GEMINI_API_KEY, HOST, HTTPS_PROXY, HTTP_PROXY, MEM0_API_KEY, MEM0_USER_ID, METADATA_SERVER_DETECTION, NODE_COMPILE_CACHE, NODE_DISABLE_COLORS, NODE_ENV, NODE_UNIQUE_ID, NOTION_API_KEY, NO_PROXY, PATH, VITE_CLICKUP_API_KEY, VITE_MEM0_API_KEY, VITE_MEM0_USER_ID, VITE_NOTION_API_KEY
- Arquivos .env presentes: .env.local
  - .env.local: VITE_CLICKUP_API_KEY, VITE_GEMINI_API_KEY, VITE_MEM0_API_KEY, VITE_MEM0_USER_ID, VITE_NOTION_API_KEY

## INTEGRAÇÕES E CHAMADAS

- fetch: detectado
- gemini: detectado
- notion: detectado
- clickup: detectado
- vercel_ai: detectado
- Endpoints literais no código (70):
  - http://169.254.169.254
  - http://abc:xyz@example.com
  - http://example.com
  - http://example.com/
  - http://example.com/one
  - http://example.com/status?name=ryan
  - http://example.com/two
  - http://example.com:80
  - http://example.org:8000
  - http://jsonplaceholder.typicode.com
  - http://localhost
  - http://localhost/status?name=ryan
  - http://localhost:3000
  - http://localhost:4567
  - http://localhost:8000/
  - http://localhost:8080
  - http://metadata.google.internal.
  - http://www.w3.org/1998/Math/MathML
  - http://www.w3.org/1999/xhtml
  - http://www.w3.org/2000/svg
  - …

## SINAIS PERIGOSOS

- Arquivos com comandos potencialmente perigosos: 3
  - /Users/t/Geek/projetos/TOM_399_ALCIDES_AISTUDIO/node_modules/typescript/lib/lib.es5.d.ts
  - /Users/t/Geek/projetos/TOM_399_ALCIDES_AISTUDIO/node_modules/@types/node/fs.d.ts
  - /Users/t/Geek/projetos/TOM_399_ALCIDES_AISTUDIO/node_modules/@types/node/fs/promises.d.ts

## IMPORTS (amostra)

.., ../../types/customEvent.js, ../../types/hmrPayload.js, ../../types/hot.js, ../../types/importGlob.js, ../../types/internal/cssPreprocessorOptions.js, ../../types/internal/lightningcssOptions.js, ../../types/metadata.js, ../constants, ../crypto/crypto, ../shared, ../types, ../util, ../validation/options.ts, ./App, ./ChatMessage, ./a.js, ./agent, ./api, ./at-rule.js, ./auth/authclient, ./auth/awsclient, ./auth/awsrequestsigner, ./auth/baseexternalclient, ./auth/computeclient, ./auth/credentials, ./auth/downscopedclient, ./auth/envDetect, ./auth/externalAccountAuthorizedUserClient, ./auth/externalclient, ./auth/googleauth, ./auth/iam, ./auth/identitypoolclient, ./auth/idtokenclient, ./auth/impersonated, ./auth/jwtaccess, ./auth/jwtclient, ./auth/loginticket, ./auth/oauth2client, ./auth/passthrough …

## COMO RODAR (SUGESTÃO)

```bash
npm install
npm run dev
npm run build
```

## RECOMENDAÇÕES

- Mover segredos para Keychain ou variables de ambiente na Vercel.
- Conferir `.env.local` e garantir que não esteja versionado.
- Validar rotas e endpoints antes de deploy.
- Se houver integração com memória local, isolar dados sensíveis.
