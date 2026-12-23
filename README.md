# JUCEPI Prazos · versão 1.1

Calculadora Inteligente de Dias Úteis da Junta Comercial do Estado do Piauí. Protótipo em avaliação.

Esta ferramenta possui caráter auxiliar. Para utilização em processos oficiais, consulte as normas aplicáveis e o calendário institucional vigente.

## Execução

Abra a pasta JUCEPI_Prazos no VS Code. Para uso direto, abra index.html no Edge, Chrome ou Firefox atualizado. Não há etapa de compilação nem dependências de execução.

Para usar o Live Server, instale a extensão Live Server no VS Code se desejar, clique com o botão direito em index.html e escolha “Open with Live Server”. Use sempre o mesmo endereço, porta e perfil para reencontrar os dados.

## Arquivos

- index.html contém a estrutura da aplicação.
- style.css define temas, tamanhos de tela e impressão A4.
- feriados.js contém a base demonstrativa, as datas civis e as regras de cálculo.
- prazos.js controla os prazos, alertas, backup completo e modo apresentação.
- script.js controla formulários, calendário, relatórios, histórico e armazenamento.
- testes.html executa 55 verificações de cálculo, classificação de prazos e segurança da restauração. Abra no navegador e confira “55 testes OK”.
- imagens/ contém os arquivos institucionais locais descritos abaixo.

### Identidade visual e procedência

Os arquivos são carregados por caminhos relativos. Os links abaixo documentam a origem e não são consultados pelo aplicativo.

| Arquivo em imagens/ | Origem e utilização |
| --- | --- |
| logo-jucepi-branca.png | Fornecido pela equipe no pedido, pasta Ranking_Novembro/imagens. Menu expandido, 83 × 43 px, com fundo verde original. |
| emblema-jucepi.png | Mesma origem. Menu recolhido e ícone da aba, 84 × 94 px. |
| emblema-cabecalho.png | Mesma origem. Variante de 68 × 75 px preservada como referência, sem repetição no cabeçalho. |
| logo-jucepi.jpg | [Assinatura conjunta da JUCEPI e do Governo](https://portal.pi.gov.br/jucepi/wp-content/uploads/sites/47/2023/03/jucepi_logo.jpg), 1536 × 354 px. Rodapé do sistema, Ajuda e cabeçalho dos relatórios. |
| logo-piaui.png | [Marca branca do Governo](https://portal.pi.gov.br/jucepi/wp-content/themes/academica_pro_3/img/logo-rodape.png), 193 × 114 px. Cabeçalho da aplicação e encerramento do relatório sobre azul. |

As duas marcas baixadas constam no [portal da JUCEPI](https://www.jucepi.pi.gov.br/). Referências estaduais consultadas incluem [Identidade Visual](https://www.pi.gov.br/identidade-visual/) e [Símbolos do Governo](https://www.pi.gov.br/simbolos-do-governo/). O [brasão estadual separado](https://www.pi.gov.br/wp-content/uploads/2024/11/brasao-piaui.webp) não pôde ser baixado. A aplicação utiliza os emblemas fornecidos. Ao imprimir, confira o fundo azul da marca branca na prévia e habilite gráficos de plano de fundo se o navegador os suprimir.

## Operação

Em Configurações, cadastre municípios do Piauí e salve as preferências. A visão geral usa o município padrão. Os dias restantes excluem hoje. A data e a hora seguem o relógio local.

Em Gerenciar Feriados, clique em Adicionar feriado. Informe o nome, a data, a categoria, a abrangência e a fonte. Para eventos nacionais ou estaduais mantenha “Todos”. Para eventos municipais selecione a cidade. A data final é inclusiva. A repetição anual começa no ano informado. Um evento em 29 de fevereiro só ocorre nessa data. Recessos seguem a opção de suspensões.

A base inclui apenas exemplos nacionais fixos para 2026 e 2027. Confira as datas, complete o calendário e marque a validação somente após conferência institucional. Eventos ativos pendentes também participam da contagem. O aviso anual indica ausência de feriados validados aplicáveis. A presença de um registro validado não garante a completude do ano.

Na calculadora, escolha entre 1 e 3650 dias e confira os filtros. Dias corridos não ajustam o vencimento. Dias transcorridos medem a distância entre datas. A inclusão do início pode aumentar a quantidade de dias contabilizados em relação à distância. No intervalo, o total segue as duas opções de inclusão. O limite operacional é de 36.600 dias de distância. As categorias podem coincidir, mas cada dia é contado uma única vez.

Selecione datas no calendário para consultar detalhes. Em Histórico, Detalhes recupera as regras e os eventos salvos. Repetir aplica as mesmas opções ao cadastro atual. Para gerar um PDF, escolha Salvar em PDF no relatório e selecione o destino PDF na janela de impressão.

## Backup e privacidade

O LocalStorage mantém jucepi.v1 para os dados originais e jucepi.prazos.v1 para os prazos e leituras dos alertas. Os dados ficam no navegador atual, sem sincronização. O comportamento de armazenamento de arquivos locais depende do navegador. Abrir via Live Server ou mudar a porta pode apresentar uma base separada. Restrições de armazenamento ou falta de espaço podem impedir a gravação. Evite dados pessoais ou sigilosos.

Para migrar tudo, abra Configurações → Backup e Restauração → Exportar backup JSON. No destino, selecione Importar backup, confira o resumo e confirme a substituição integral dos dados. Salve uma cópia do destino antes. O arquivo contém os dados em texto legível. Guarde-o com acesso restrito.

Para transferir apenas feriados, use Exportar JSON em Gerenciar Feriados. Guarde o arquivo em local seguro. Para recuperar, use Importar JSON na mesma tela. O sistema valida a lista antes de incluir os eventos e ignora coincidências de nome, datas, categoria e município. Para substituir um registro existente, edite-o na tela. O JSON abrange eventos e municípios associados. O CSV do histórico é para consulta no Excel, sem reimportação. Preferências e municípios sem eventos não fazem parte do backup.

## Meus Prazos

Depois de calcular, clique em Salvar prazo e complete o título, a categoria e a prioridade. Também é possível adicionar um prazo manualmente ou selecionar um dia no calendário e usar o botão abaixo dele. O ponto azul indica vencimentos, inclusive de concluídos. As datas de cálculos retroativos são mantidas na ordem original.

Clique no título para visualizar os detalhes. Na tabela, edite, duplique, conclua, reabra ou exclua o registro. A exportação CSV respeita os filtros e a ordenação. O painel inicial mostra os cinco próximos vencimentos a partir de hoje, com atrasados em um indicador separado.

A classificação usa dias corridos locais. Verde indica mais de cinco dias, amarelo de dois a cinco, laranja hoje ou amanhã, vermelho atraso e cinza conclusão. O sino conta os prazos ativos vencidos ou com até cinco dias restantes. A marcação de leitura vale para o dia atual. Os alertas funcionam somente dentro do sistema.

O botão de tela cheia recolhe o menu e amplia o conteúdo. Pressione Esc ou use o mesmo botão para sair. Sem suporte à tela cheia, a apresentação amplia somente a área da página.

## Navegação e impressão na versão 1.1

O menu separa Principal, Gerenciamento e Sistema. A preferência de recolhimento no computador fica em jucepi.v1, junto das demais configurações. No celular, abra o menu pelo cabeçalho e feche com Esc ou Fechar. Use Tab para percorrer os controles e as setas no calendário para avançar por dias ou semanas. A legenda associa letras e símbolos às cores. O sublinhado identifica hoje e o ponto indica prazos cadastrados.

Para imprimir, calcule um prazo e use Imprimir resultado ou Salvar em PDF. O relatório expande automaticamente a memória. Escolha A4 e, se desejar, desative cabeçalhos e rodapés gerados pelo navegador. Com imagens ausentes, permanecem os nomes institucionais e o ícone padrão da aba. O navegador pode registrar falhas de carregamento dos PNGs opcionais.

## Verificação local

Abra testes.html para repetir os 55 testes isolados, incluindo as sete referências de cálculo da versão 1.1. A suíte usa dados controlados e simula falhas de gravação sem acessar a base real. Para verificar operações de edição e restauração manualmente, use um perfil de testes separado. Confira também as marcas autorizadas, o relatório impresso, o leitor de tela e os dispositivos de destino antes da adoção institucional.

## Publicação futura no GitHub Pages

Crie um repositório autorizado e envie os arquivos do projeto com index.html na raiz. Não inclua backups nem dados internos. Em Settings, Pages, escolha a publicação a partir da branch principal e da pasta raiz. Salve e abra o endereço publicado. Teste o cálculo e a impressão. Cada navegador manterá sua própria base local.
