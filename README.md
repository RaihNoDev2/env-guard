<div align="center">

# env-guard

**Validação type-safe de variáveis de ambiente — com inferência de tipos e zero dependências.**

[![CI](https://img.shields.io/github/actions/workflow/status/RaihNoDev2/env-guard/ci.yml?style=for-the-badge&labelColor=0D1117&logo=github)](../../actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-DC5368?style=for-the-badge&labelColor=0D1117)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white&labelColor=0D1117)](https://www.typescriptlang.org)
[![Zero deps](https://img.shields.io/badge/dependencies-0-9F3047?style=for-the-badge&labelColor=0D1117)](#)
[![Tests](https://img.shields.io/badge/tests-node%3Atest-9F3047?style=for-the-badge&labelColor=0D1117)](#)

</div>

---

## ✨ O que faz

- 🔒 **Valida** variáveis de ambiente na inicialização — falha rápido
- 🧠 **Inferência de tipos** total (TypeScript)
- 🪶 **Zero dependências**
- 🧩 Builders: `string`, `number`, `integer`, `boolean`, `url`, `email`, `port`, `enum`
- ⚙️ `optional()`, `default()`, `check()`
- 📋 Agrega **todos** os erros de uma vez

## 📦 Instalação

```bash
npm install @raihnodev/env-guard
```

## 🚀 Uso

```ts
import { createEnv, env } from "@raihnodev/env-guard";

export const config = createEnv({
  NODE_ENV: env.enum("NODE_ENV", ["development", "production", "test"]).default("development"),
  PORT: env.port("PORT").default(3000),
  DATABASE_URL: env.url("DATABASE_URL"),
  API_KEY: env.string("API_KEY").check((v) => v.length >= 16 || "mínimo 16 caracteres"),
  DEBUG: env.boolean("DEBUG").default(false),
  SENTRY_DSN: env.url("SENTRY_DSN").optional(),
});

// config.PORT é number, config.DEBUG é boolean, config.SENTRY_DSN é string | undefined
```

Se algo estiver errado, você recebe **todos** os erros de uma vez:

```
EnvError: Configuração de ambiente inválida:
  - Variável de ambiente obrigatória ausente: DATABASE_URL
  - Validação falhou para API_KEY: mínimo 16 caracteres
```

## 🧩 API

| Builder | Tipo |
|---------|------|
| `env.string(key)` | `string` |
| `env.number(key)` | `number` |
| `env.integer(key)` | `number` |
| `env.boolean(key)` | `boolean` |
| `env.url(key)` | `string` |
| `env.email(key)` | `string` |
| `env.port(key)` | `number` |
| `env.enum(key, values)` | union literal |

| Modificador | Efeito |
|-------------|--------|
| `.optional()` | permite ausência → `T \| undefined` |
| `.default(value)` | valor padrão |
| `.check(fn)` | validação customizada |

## 🧪 Testes

```bash
npm install
npm test
```

## 📄 Licença

MIT © [RaihNoDev](https://github.com/RaihNoDev2)
