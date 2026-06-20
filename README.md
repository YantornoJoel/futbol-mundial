# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

## Integracion football-data.org

La app usa el JSON/local data del repositorio como respaldo y, si existe un token valido, intenta reemplazar fixture/equipos/grupos con football-data.org para el Mundial 2026.

### Configuracion local

1. Copia `.env.example` a `.env`.
2. Completa `VITE_FOOTBALL_DATA_TOKEN=` con tu token de football-data.org.
3. Reinicia Vite despues de cambiar `.env` porque las variables `VITE_*` se inyectan al iniciar el dev server.

Tambien se aceptan como alias `VITE_FOOTBALL_DATA_KEY` y `VITE_FOOTBALLDATA_TOKEN`, pero la variable canonica del proyecto es `VITE_FOOTBALL_DATA_TOKEN`.

### Desarrollo local y CORS

En desarrollo la app no llama directo desde el browser a `https://api.football-data.org/v4`, porque el header `X-Auth-Token` puede disparar preflight/CORS. Vite expone un proxy local:

- Browser/dev server: `/football-data-api`
- Destino real del proxy: `https://api.football-data.org/v4`

Despues de tocar `vite.config.ts` o `.env`, reinicia Vite. Si no reinicias, el proxy o las variables pueden no estar cargadas y vas a seguir viendo el error viejo. Es así de fácil, pero si no lo hacés te volvés loco mirando Network.

Para verificarlo:

1. Inicia el dev server de Vite nuevamente.
2. Abri DevTools > Network.
3. Recarga la app y filtra por `matches?season=2026`.
4. En desarrollo deberias ver una request a `/football-data-api/competitions/WC/matches?season=2026`, no una llamada cross-origin directa a `https://api.football-data.org/v4/...`.
5. Si la API responde mal o no hay token valido, la app cae al JSON/local data como respaldo.

### Produccion en Vercel

En produccion el token NO va en variables `VITE_*`, porque eso queda expuesto en el bundle publico. La app llama a la funcion serverless same-origin:

- Browser: `/api/football-data?path=%2Fcompetitions%2FWC%2Fmatches%3Fseason%3D2026`
- Funcion Vercel: `api/football-data.ts`
- Destino real: `https://api.football-data.org/v4`

Configura `FOOTBALL_DATA_TOKEN` en el dashboard de Vercel (`Project Settings > Environment Variables`) para Production/Preview segun corresponda y redeploya. Si falta esa variable o football-data.org responde error, la UI mantiene el fallback local.

La funcion valida una allowlist chica para no convertirse en proxy abierto:

- `/competitions/WC`
- `/competitions/WC/matches?season=2026`
- `/competitions/WC/teams?season=2026`
- `/competitions/WC/scorers?season=2026`
- `/matches/{id}`

### Endpoints usados

- `GET https://api.football-data.org/v4/competitions/WC/matches?season=2026`
- `GET https://api.football-data.org/v4/competitions/WC/teams?season=2026`
- `GET https://api.football-data.org/v4/competitions/WC/scorers?season=2026`
- `GET https://api.football-data.org/v4/matches/{id}` solo bajo demanda si se agrega una vista de detalle.

No se depende de `standings` para Mundial 2026: si hace falta tabla de posiciones, debe calcularse desde partidos finalizados o mantener datos locales.

### Cache, fallback y limites

- Los partidos/equipos se cachean en `localStorage` por varias horas, con limite hasta el dia siguiente.
- Si hay partido en vivo (`IN_PLAY`, `PAUSED`, `LIVE`), la app refresca cada 60 segundos.
- Si falta token, falla la API o no hay cache vigente, la UI mantiene el JSON/local data existente.
- Free plan de football-data.org: 10 calls/min, fixture/scores demorados, sin livescore real, cobertura limitada a competiciones del plan.
- Cuando la fuente activa es API se muestra la atribucion visible: `Data provided by football-data.org`.
