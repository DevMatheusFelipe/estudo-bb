# Estudo para o BB

Plataforma de estudo para o concurso do Banco do Brasil: cronograma que se adapta ao desempenho, revisão espaçada, resumos, análise de 834 questões de provas reais com gabarito, simulados com a nota do edital e redação.

Endereço: https://devmatheusfelipe.github.io/estudo-bb/

Material independente, sem ligação com o Banco do Brasil, com as bancas ou com cursos. O texto das provas não fica neste repositório: o navegador abre o PDF original, acha a questão pela posição do texto e mostra enunciado e alternativas na tela. Aqui ficam só o gabarito e a análise.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Página e estilos |
| `app.js` | Telas, plano da semana, revisão, simulado e salvamento |
| `estrategia.js` | Metas, fases, intervalos de revisão e ordem dos simulados |
| `materiais.js` | Resumos, panorama, previsão e fontes |
| `questoes.js` | Provas, gabaritos e análise de cada questão |
| `caderno.js` | Leitura do PDF original e montagem da questão na tela |
| `conta.js` | Login, confirmação de e-mail e conexão com o banco |
| `firestore.rules` | Regras de segurança do banco |
| `acao.html` | Página de retorno dos e-mails de conta |

Não há etapa de build. Para testar: `python3 -m http.server` na pasta.

## Como o cronograma se adapta

O plano cobre hoje e os seis dias seguintes e é refeito a cada dia. Os dias à frente também mudam depois de 8 respostas novas, de uma leitura ou de um simulado. Entram na conta: distância entre o acerto e a meta de cada matéria, acerto recente por assunto (questão antiga ou repetida pesa menos), revisões vencidas e a parte do plano cumprida nos últimos sete dias de estudo. Sem data de prova, a fase muda por desempenho; com data, segue o calendário.

## Contas e banco de dados

Mesmo método do `vade-mecum-oab`: Firebase Authentication com e-mail e senha, confirmação de e-mail e Cloud Firestore em São Paulo. O projeto do Firebase é separado. Cada conta grava um único documento, `data/users/{uid}/estado`, e as regras só deixam a própria pessoa ler e gravar. A configuração em `conta.js` é pública por natureza; quem protege os dados são as regras.

Ao mudar `firestore.rules`, publique o texto também no console do Firebase, porque o GitHub não faz isso sozinho.

## Questões na tela

`caderno.js` usa o pdf.js. O PDF fica guardado no IndexedDB do navegador depois da primeira vez. Texto simples vira texto do site; fórmula, tabela, figura e palavra sublinhada viram recorte da página. As provas `a23` e `be23` pedem o arquivo uma vez, porque os sites delas não liberam a leitura. Em `b23` e `c23` o PDF aberto é o do caderno 1, e um mapa conferido com os gabaritos oficiais ajusta número e letras.

O identificador de cada questão (`prova-número`) não pode mudar, porque o progresso salvo depende dele.
