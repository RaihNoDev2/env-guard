# Contribuindo

Obrigado pelo interesse em contribuir! Este projeto é pequeno por design: sem dependências de runtime, TypeScript estrito e testes com o runner nativo do Node.

## 🚀 Setup

```bash
git clone https://github.com/RaihNoDev2/env-guard.git
cd env-guard
npm install
npm run build
npm test
```

Requisitos: **Node.js 20+** e npm.

## 🧭 Estrutura

```
src/        código-fonte TypeScript (ESM)
test/       testes em .mjs usando node:test
dist/       saída do build (não versionada)
```

## ✅ Antes de abrir um PR

- [ ] `npm run build` sem erros
- [ ] `npm test` 100% verde
- [ ] Testes cobrindo o novo comportamento
- [ ] Documentação atualizada (README/JSDoc)
- [ ] Sem novas dependências de runtime (a menos que estritamente necessário — discuta antes)

## 📝 Estilo

- TypeScript estrito, ESM, imports com extensão `.js`.
- Funções puras sempre que possível (fáceis de testar).
- Nomes descritivos; comentários explicam o *porquê*, não o *o quê*.
- Mensagens de erro claras e em português.

## 🐛 Bugs

Abra uma issue descrevendo: o que você esperava, o que aconteceu e como reproduzir (entrada + comando).

## 💡 Ideias e dúvidas

Use as [Discussions](../../discussions) para perguntas abertas e propostas de funcionalidades.

## 📜 Licença

Ao contribuir, você concorda que sua contribuição será licenciada sob a licença MIT deste repositório.
