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

- `index.html`: a página inteira (HTML, CSS e JavaScript).
- `logo.png` / `logo-light.png`: logo sem fundo, versão azul (fundo claro) e clara (fundo escuro).
- `logo-pdf.jpg`: logo leve usada no PDF.

## Como roda

A página foi feita para rodar como Artifact no Claude. Ela usa dois recursos do Claude:

- `db`: guarda a tabela de preços (`catalogo`) e os serviços (`servicos`).
- `downloads`: salva o PDF do relatório.

Aberta fora do Claude, a página funciona, mas os dados não ficam salvos e o botão de PDF não baixa o arquivo. O PDF é gerado com jsPDF 2.5.1 e jspdf-autotable 3.8.2, carregados do cdnjs.
