# Lentes-da-Alma

Sistema da Lente da Alma (foto e vídeo) para organizar preços, orçamentos, clientes e serviços.

## O que tem

- **Tabela de preços:** serviços com preço fixo, categoria (Filmagem, Design, Marketing), unidade de cobrança e descrição.
- **Orçamento:** escolhe serviços da tabela e quantidades, aplica desconto e salva para o cliente.
- **Clientes:** total por cliente, o que já foi postado e o que falta. Editar, remover e mudar status de cada serviço.
- **Serviços:** lista com cliente, serviço, tipo, quantidade, preço, data e status (postado / não postado).
- **Relatório:** seleciona vários clientes, período e status, mostra a prévia e gera PDF com logo, serviços, descrições, quantidades, preço de tabela, descontos e totais.
- Duas cores de fundo (azul e bege), com a logo trocando junto.

## Arquivos

```
index.html            casca da página: cabeçalho, abas e onde as partes entram
partes/               HTML de cada aba
  precos.html  orcamento.html  clientes.html  servicos.html  relatorio.html
src/css/              CSS com Tailwind, um arquivo por parte
  main.css            junta tudo (ordem dos arquivos)
  base.css            cores, campos, botões, tabelas e peças comuns
  cabecalho.css  precos.css  orcamento.css  clientes.css  servicos.css  relatorio.css
dist/styles.css       CSS final gerado pelo Tailwind (é o que a página carrega)
js/                   JavaScript em módulos
  main.js             início: carrega as partes, liga as abas e conecta aos dados
  util.js             formatação de dinheiro, datas e quantidades
  estado.js           dados em memória, salvar/excluir e redesenhar
  abas.js  tema.js    troca de abas e de cor (azul / bege)
  precos.js  orcamento.js  clientes.js  servicos.js  relatorio.js   uma por aba
  pdf.js              gera o PDF do relatório
  dados.js            conexão com o banco do Claude
tailwind.config.js    cores e fontes da marca para o Tailwind
logo.png / logo-light.png   logo sem fundo (azul e clara)
logo-pdf.jpg          logo leve usada no PDF
```

## Mexer no CSS

Depois de alterar algo em `src/css/`, gere o CSS de novo:

```
npm install
npm run build      # ou npm run dev para gerar a cada alteração
```

## Abrir no computador

As partes são carregadas com `fetch`, então a página precisa de um servidor (abrir o arquivo direto não funciona):

```
npm start          # abre em http://localhost:3000
```

## Como roda

A página foi feita para rodar como Artifact no Claude. Ela usa dois recursos do Claude:

- `db`: guarda a tabela de preços (`catalogo`) e os serviços (`servicos`).
- `downloads`: salva o PDF do relatório.

Aberta fora do Claude, a página funciona, mas os dados não ficam salvos e o botão de PDF não baixa o arquivo. O PDF é gerado com jsPDF 2.5.1 e jspdf-autotable 3.8.2, carregados do cdnjs.
