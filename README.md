# BuffetPro Orçamentos

Sistema web estático para gerar orçamentos automáticos de buffet.

## Funcionalidades

- Cadastro de cliente, contato, endereço, data, horário, convidados e estilo da festa.
- Seleção de comidas por categoria.
- Sugestão automática de equipe por quantidade de convidados.
- Cálculo em tempo real com comidas, equipe, logística, taxa de serviço e desconto.
- Geração de PDF do orçamento no navegador.
- Deploy simples via GitHub Pages.

## Rodar localmente

```bash
npm test
npm run serve
```

Acesse `http://localhost:4173`.

## Deploy

Este repositório usa GitHub Pages servindo a branch `main` pela raiz do projeto.

## Próximas evoluções

- Persistência de orçamentos.
- Login e histórico por vendedor.
- Catálogo editável de comidas e funcionários.
- Integração com WhatsApp/CRM.
- Assinatura digital e aceite do orçamento.
