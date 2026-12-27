# Estudo para o BB

Plataforma de estudo para o concurso do Banco do Brasil: estratégia em fases, revisão espaçada, resumos, análise de 834 questões de provas reais com gabarito, simulados com a nota do edital e redação.

Endereço: https://devmatheusfelipe.github.io/estudo-bb/

Material independente, sem ligação com o Banco do Brasil, com as bancas ou com cursos. Os enunciados não são reproduzidos: a página leva ao caderno original e traz só a análise.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Página e estilos |
| `app.js` | Telas, plano da semana, revisão, simulado e salvamento |
| `estrategia.js` | Metas, fases, intervalos de revisão e ordem dos simulados |
| `materiais.js` | Resumos, panorama, previsão e fontes |
| `questoes.js` | Provas, gabaritos e análise de cada questão |
| `conta.js` | Login, confirmação de e-mail e conexão com o banco |
| `firestore.rules` | Regras de segurança do banco |
| `acao.html` | Página de retorno dos e-mails de conta |

Não há etapa de build. Para testar: `python3 -m http.server` na pasta.

## Contas e banco de dados

Mesmo método do `vade-mecum-oab`: Firebase Authentication com e-mail e senha, confirmação de e-mail e Cloud Firestore em São Paulo. O projeto do Firebase é separado. Cada conta grava um único documento, `data/users/{uid}/estado`, e as regras só deixam a própria pessoa ler e gravar. A configuração em `conta.js` é pública por natureza; quem protege os dados são as regras.

Ao mudar `firestore.rules`, publique o texto também no console do Firebase, porque o GitHub não faz isso sozinho.

O identificador de cada questão (`prova-número`) não pode mudar, porque o progresso salvo depende dele.
