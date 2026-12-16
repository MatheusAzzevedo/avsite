# Avorar Turismo - Sistema Completo

Sistema de site e administração para Avorar Turismo com backend em Node.js/Express, banco de dados PostgreSQL e frontend em HTML/CSS/JavaScript.

## Arquivos Modificados [Resumo das Atualizações]

### Última atualização (2026-12-16) - feat: textos do City Tour BH revisados pelo cliente
- **api/public/roteiros/City Tour BH Web.dc.html** [Etiqueta do resumo, item do incluso e formato inicial]

Resumo: Aplicadas as alterações que o cliente fez no Claude Design. A etiqueta "2 monitores por ônibus" virou "Guia e Recreador Avoar Turismo", o item do incluso "2 monitores por ônibus e equipe Avoar" virou "Monitor e equipe Avoar" e a página passa a abrir no formato Meio período. As demais páginas não mudaram.

### Atualização anterior (2026-12-12) - feat: logo das páginas de roteiros leva para a home
- **api/public/roteiros/index.html e *.dc.html** [Logo envolvida em link para `/` com `display:contents`, sem alterar o layout]

Resumo: Clicar na logo da Avoar, na página principal dos roteiros e em cada roteiro, leva para a home do site.

### Atualização anterior (2026-12-11) - feat: páginas de roteiros no lugar do catálogo Heyzine (teste)
- **api/public/roteiros/** [Novo: página principal dos roteiros (`index.html`) e 11 páginas de detalhe, exportadas do Claude Design sem alteração de texto ou estilo, com o runtime delas (`support.js`, `_ds/`, `lightbox.js`, `image-slot.js`, `.image-slots.state.json`) e cópias locais de React, ReactDOM e Babel em `vendor/` (mesmos arquivos do unpkg, conferidos pelo hash SRI), para não depender do unpkg nem de bloqueador do navegador]
- **api/src/server.ts** [`/roteiros` servido com arquivos ocultos liberados; `/nossos-roteiros` redireciona para `/roteiros/`; fotos que vinham da Wikimedia também passaram para o R2, sem liberação extra na CSP]
- **api/public/*.html, includes/footer.html** [Links "Nossos Roteiros" apontam para `/roteiros/` na mesma aba]
- **api/public/nossos-roteiros.html** [Removido]

Resumo: O catálogo em flipbook do Heyzine dá lugar às páginas de roteiros desenhadas pelo cliente. As páginas foram copiadas como estão; a única adição é o botão "Todos os roteiros" no canto superior esquerdo de cada roteiro, compacto e acima da logo. As fotos foram convertidas para WebP (97 MB para 19,5 MB, até 2000 px de largura), incluindo 15 fotos que o design puxava direto da Wikimedia (City Tour BH, Petrópolis e Diamantina) e que quebravam por bloqueio de hotlink, e estão no R2 em `roteiros/`, no bucket de produção do cliente (`avoar-producao`). O endereço do bucket está escrito nos HTML e precisa bater com `R2_PUBLIC_URL`, que a CSP libera: rodando local com o bucket de teste no `.env`, as fotos dos roteiros são bloqueadas.

### Atualização anterior (2026-11-20) - feat: página da excursão convencional mostra todas as fotos
- **api/public/js/portfolio-single.js** [Miniaturas sem o corte em 4]

Resumo: A página só mostrava 4 miniaturas, contando capa e imagem principal, e por isso só as 2 primeiras fotos da galeria apareciam. Agora aparecem todas; a gestão limita a galeria a 5 fotos (até 7 miniaturas com capa e principal).

### Atualização anterior (2026-10-30) - feat: inscrições fecham na data "Inscrições até"
- **api/src/utils/prazo-inscricoes.ts**, **api/src/routes/pedido.routes.ts** [Pedido novo de excursão pedagógica é recusado depois do último dia de inscrição (Brasília)]
- **api/public/cliente/js/excursao.js** [Página da excursão mostra as inscrições encerradas pelo prazo]

Resumo: A data de encerramento passa a fechar as inscrições do cliente; pedidos já abertos podem ser pagos e a equipe segue adicionando aluno.

### Atualização anterior (2026-10-30) - feat: gestão edita a lista de alunos do site
- **api/src/routes/sincronizacao-gestao.routes.ts**, **api/src/schemas/sincronizacao.schema.ts** [Rota de alunos só para ADMIN e com modo `completo` (todos os status, ficha inteira)]
- **api/src/routes/lista-alunos.routes.ts** [Adicionar aluno aceita `?tipo=CONVENCIONAL`]

Resumo: A gestão passa a adicionar, corrigir, remover aluno e mudar status de pedido pelo painel "Inscrições no site" do Registro, usando as rotas do admin.

### Atualização anterior (2026-10-28) - feat: alunos pagos para a lista de chamada da gestão
- **api/src/routes/sincronizacao-gestao.routes.ts**, **api/src/schemas/sincronizacao.schema.ts** [Nova rota `GET /api/admin/sincronizacao/alunos` com os alunos de pedidos pagos de uma excursão, pedagógica ou convencional]

- **api/src/routes/lista-alunos.routes.ts** [fix: "Lista para Escola" não quebra mais com "—" no título]

Resumo: A gestão lê esta rota e mantém a lista "Inscritos pelo site" do Registro igual ao site: quem paga entra como pago, e quem é removido ou cancelado sai.

### Atualização anterior (2026-10-24) - feat: sincronização com a gestão
- **api/src/routes/sincronizacao-gestao.routes.ts**, **api/src/server.ts** [Nova rota `GET /api/admin/sincronizacao` com id e data de edição de todas as excursões]
- **api/src/utils/trava-contrato.ts**, **pedido.routes.ts**, **webhook.routes.ts** [Travar o contrato na 1ª assinatura não muda mais a data de edição da excursão]
- **api/src/routes/categorias-excursao.routes.ts** [Exclusão de categoria confere também o relacionamento]

Resumo: A gestão compara as datas para pintar o botão de sincronização de cada registro. Assinatura de contrato deixou de contar como edição.

### Atualização anterior (2026-10-24) - feat: parcelamento em até 21x no cartão, limitado pela bandeira
- **api/src/utils/bandeira-cartao.ts**, **api/public/cliente/js/parcelas-bandeira.js** [Novos: limite por bandeira, 21x Visa/Mastercard e 12x demais]
- **api/src/routes/pagamento.routes.ts**, **api/src/schemas/** [Máximo sobe para 21 e a rota recusa o que passar do limite da bandeira]
- **api/public/cliente/checkout.html**, **pagamento.html** e seus JS [Select de parcelas corta pela bandeira e mostra o aviso]
- **api/public/admin/excursao-pedagogica-editor.html** [Opções até 21x marcadas "só Visa e Mastercard"]

Resumo: O Asaas aceita até 21 parcelas só em Visa e Mastercard; nas outras bandeiras o limite é 12. O site passa a permitir até 21x e corta o select assim que a família digita o cartão, com aviso explicando a regra. A gestão passa a definir as parcelas e permite 21x, então este deploy vai antes do dela.

### Atualização anterior (2026-10-16) - fix: limpeza de R2 conta o snapshot do pedido
- **api/src/utils/limpeza-r2.ts** [`contarReferencias` soma o `documentoUrl` guardado em `Pedido.excursaoPedagogicaSnapshot` (12 campos, não 11)]

Resumo: Trocar ou apagar o Documento para Download de uma excursão podia apagar o PDF do bucket com pedidos antigos ainda apontando para ele — o download no histórico do cliente desses pedidos virava 404. A contagem não olhava o snapshot JSON do pedido. Correção vinda do debate de arquitetura da fase 4 da integração com a gestão, que passa a gerenciar esse documento.

### Atualização anterior (2026-10-09) - fix: busca por código no portal ignora maiúsculas e imagem de reserva deixa de ser 404
- **api/src/routes/public.routes.ts** [Busca de excursão pedagógica por código no portal passa a ser case-insensitive]
- **api/public/cliente/js/excursao.js** [Imagem de reserva trocada de `/images/default.jpg` (inexistente) para `Queda de agua.webp`]

Resumo: O portal da família digita o código em caixa alta e o servidor comparava exato, então códigos gerados pelo próprio site (minúsculos) não eram achados. E excursão sem capa mostrava imagem quebrada, porque `/images/default.jpg` não existe no repo. Ajustes pontuais para a fase 1 da integração com a gestão, que passa a publicar as excursões pedagógicas criadas lá automaticamente.

### Atualização anterior (2026-10-01) - fix: corrigir falha ao criar excursão convencional nova
- **api/src/routes/excursao.routes.ts** [Deriva `categoria` (legado) da primeira `categoriaId` marcada, quando ausente]

Resumo: Criar excursão convencional nova pela tela do admin quebrava com `Argument categoria is missing` — a tela só envia o relacionamento novo (`categoriaIds`), mas o campo antigo continua obrigatório no banco. Passava despercebido porque toda edição (ao contrário da criação) já tinha o valor preenchido. Achado ao testar a integração da Clicksign em produção.

### Atualização anterior (2026-09-30) - feat: integrar assinatura digital de contrato via Clicksign
- **api/src/config/clicksign.ts** [Novo: cliente da API v3 da Clicksign, incluindo verificação HMAC do webhook]
- **api/src/routes/webhook.routes.ts**, **pedido.routes.ts** [Rotas de criação/confirmação da assinatura e recebimento do webhook]
- **api/public/cliente/pagamento.html**, **js/pagamento.js** [Widget Embedded no checkout, antes do pagamento]
- **api/public/admin/js/excursao-editor.js**, **excursao-pedagogica-editor.js** [Trava o contrato após a primeira assinatura]

Resumo: O admin anexa o contrato em PDF na excursão; no checkout, antes de pagar, o cliente assina pelo Widget Embedded da Clicksign. A confirmação acontece por dois caminhos — polling síncrono e webhook assíncrono (HMAC-SHA256 contra o corpo bruto da requisição) — e o que chegar primeiro vence. Depois de assinado, o contrato fica travado para edição no admin. Dois ajustes só apareceram ao testar de verdade: a Clicksign exige `phone_number` com só 10/11 dígitos sem máscara, e o script/iframe do widget precisavam de domínios liberados na CSP. Validado em sandbox local e em produção real (documento com validade jurídica), nos dois tipos de excursão.

### Atualização anterior (2026-09-24) - feat: somar a coluna de CPF à planilha exportada para a escola
- **api/src/routes/lista-alunos.routes.ts** [Nova `formatCpf`; coluna CPF somada antes do RG na exportação `exportar-escola`]

Resumo: A planilha "Lista para Escola" trazia só o RG dos alunos, que é opcional no cadastro, enquanto a escola pede o CPF. O CPF já é campo do pedido e é obrigatório no checkout, então nada precisou ser recadastrado; a coluna foi somada ao lado do RG, ampliando a tabela de 8 para 9 colunas e estendendo os merges e as larguras do topo. Como o checkout grava o CPF só com dígitos, a nova `formatCpf` aplica a máscara `000.000.000-00`, normaliza valor já mascarado e devolve como está quando o documento estiver incompleto, sem descartar dado. Validação: `eslint` e `tsc` limpos; como o projeto não tem suíte de testes, a conferência do arquivo gerado é manual pelo admin.

### Atualização anterior (2026-09-15) - fix: corrigir o retorno de falha do login com Google
- **api/src/routes/cliente-auth.routes.ts**, **api/public/cliente/js/login.js** [Redirecionamento de falha aponta para `/cliente/login.html` e a página exibe a mensagem]

Resumo: Quando o login com Google era cancelado ou falhava, o servidor mandava o cliente para `/login`, endereço inexistente que respondia 404 com "Rota não encontrada". Os dois casos passam a voltar para `/cliente/login.html`. A página de login também não lia o parâmetro de erro, então mesmo com o caminho certo o cliente voltaria sem explicação; agora ela mostra uma mensagem para cada situação.

### Atualização anterior (2026-09-15) - fix: corrigir o link do e-mail de recuperação de senha
- **api/src/routes/cliente-auth.routes.ts** [Link de redefinição passa a apontar para `reset-senha.html`]

Resumo: O e-mail de recuperação de senha mandava o cliente para `/cliente/reset-senha`, sem extensão. Como o portal do cliente é servido como arquivos estáticos e o arquivo real é `reset-senha.html`, o link caía no 404 da API, com a mensagem "Rota não encontrada", e ninguém conseguia redefinir a senha. O link passou a incluir o `.html`, confirmado em produção: sem extensão o endereço responde 404, com extensão abre a página. Quem pediu recuperação antes do deploy precisa pedir de novo, porque o token vale 1 hora.

### Atualização anterior (2026-09-03) - feat: registrar no histórico as notificações de gateway recusadas
- **api/src/routes/webhook.routes.ts** [Guardas do PIX órfão passam a gravar em `activity_logs`]

Resumo: As proteções que impedem uma cobrança PIX abandonada de cancelar um pedido pago recusavam a notificação sem deixar rastro no banco. Proteção silenciosa é indistinguível de proteção ausente: diante de um pedido que deixou de ser cancelado, não havia como saber pelo painel se a guarda agiu ou se o aviso nunca chegou. Agora cada recusa grava uma linha dizendo qual cobrança foi notificada, qual é a atual do pedido e em que status ele foi preservado.

### Atualização anterior (2026-09-02) - fix: liberar o comprovante para pedidos confirmados
- **api/src/routes/pedido.routes.ts**, **api/public/cliente/js/pedidos.js** [Comprovante aceita `PAGO` e `CONFIRMADO`]

Resumo: A rota e o botão do comprovante exigiam `PAGO`, mas `CONFIRMADO` é o passo seguinte, não um estado inferior. Em produção, 144 pedidos de 139 clientes não conseguiam emitir comprovante. O efeito era quase todo no cartão: é o webhook do Asaas que promove o pedido para `CONFIRMADO` segundos após a aprovação, então o cliente via o botão e o perdia. Pedido cancelado, expirado ou ainda não pago continua sem comprovante.

### Atualização anterior (2026-09-02) - fix: preservar a data de pagamento ao cancelar um pedido pago
- **api/src/utils/transicoes-pedido.ts**, **api/src/routes/pedido.routes.ts** [Limpeza das datas só ao voltar para antes do pagamento]

Resumo: A correção do dia anterior ia longe demais e apagava `dataPagamento` também ao cancelar. O modal avisava que a mudança não estorna nada e, em seguida, removia o registro de que o dinheiro entrou. Isso destrói justamente a evidência que permitiu achar os 41 pedidos pagos cancelados por engano. Agora a limpeza vale só para `PENDENTE` e `AGUARDANDO_PAGAMENTO`, os status que afirmam que o pagamento ainda não aconteceu.

### Atualização anterior (2026-09-01) - feat: alterar o status do pedido mostrando as consequências de cada opção
- **api/src/utils/transicoes-pedido.ts** [Novo: regras que avaliam cada transição]
- **api/src/routes/pedido.routes.ts** [Nova rota `GET /:id/opcoes-status`; `PATCH /:id/status` reforçado]
- **api/public/admin/js/status-pedido-modal.js** [Novo: modal compartilhado pelas duas telas de pedidos]

Resumo: Status não é um campo comum — decide se a vaga está reservada, define quem entra na lista da escola e convive com dinheiro já recebido. O botão na coluna de ações abre um modal com os seis status já avaliados para aquele pedido: o que é permitido, o que exige confirmação, o que está bloqueado e o motivo de cada um, calculados a partir das vagas reais da excursão e do que o gateway responde. As opções de risco só gravam com a consequência confirmada, e a rota reavalia tudo na gravação, porque regra que só existe na tela não é regra. Falta de vaga bloqueia mas pode ser forçada pelo dono do sistema, com registro no log. Encerrar um pedido invalida a cobrança viva no gateway, e as datas de pagamento passam a ser limpas quando o status deixa de indicar pagamento.

### Atualização anterior (2026-08-31) - fix: impedir que a cobrança PIX abandonada cancele o pedido pago no cartão
- **api/src/routes/webhook.routes.ts** [Notificação só vale para a cobrança atual do pedido]
- **api/public/cliente/js/checkout.js** [PIX não é mais gerado na abertura da tela]
- **api/src/routes/pagamento.routes.ts** [Cartão invalida a cobrança PIX pendente]

Resumo: 41 pedidos pagos no cartão, somando R$ 13.550,00, foram cancelados indevidamente em produção. O checkout abria com PIX pré-selecionado e criava uma cobrança PagHiper em todo pedido, inclusive nos de cartão. Paga a compra no cartão, essa cobrança ficava órfã, vencia dias depois e a notificação `canceled` do gateway derrubava o pedido já pago, porque o webhook só protegia o status `EXPIRADO`. A correção age em três camadas: nenhuma cobrança nasce antes de o cliente escolher o meio de pagamento; o cartão invalida no gateway o PIX que ficou para trás, evitando pagamento em duplicidade; e o webhook ignora notificação que não seja da cobrança atual, sem nunca rebaixar pedido pago. No caminho apareceu outro defeito: a contagem do checkout usava 15 minutos enquanto o servidor concede 120, cancelando o pedido 105 minutos antes da hora.

### Atualização anterior (2026-08-29) - feat: converter para caixa alta o código único da excursão pedagógica
- **api/public/admin/js/excursao-pedagogica-editor.js** [Nova função `ativarCaixaAltaNoCodigo`]
- **api/public/admin/excursao-pedagogica-editor.html** [Texto de ajuda do campo]

Resumo: Tudo que for digitado ou colado no campo "Código único" vira caixa alta na hora, com a posição do cursor preservada. A conversão acontece ao digitar e não ao salvar, e a diferença importa: o código é o que o cliente usa para localizar a excursão e a busca no banco é exata, sensível a maiúsculas. Se fosse aplicada ao salvar, abrir uma excursão antiga só para corrigir o título renomearia o código dela em silêncio e os códigos em circulação parariam de encontrá-la — há uma excursão gravada como `BiologiaM2` nessa situação, e ela segue intacta. Também não foi usado `text-transform` no CSS, que mudaria só a aparência e faria a tela mostrar uma coisa enquanto o banco guarda outra.

### Atualização anterior (2026-08-29) - feat: permitir a edição dos dados de um aluno já inscrito
- **api/src/routes/lista-alunos.routes.ts** [Nova rota `PUT /aluno/:id`]
- **api/src/schemas/pedido.schema.ts** [Novo `editarAlunoSchema`]
- **api/public/admin/** [Botão na coluna de ações e modal de edição com os 17 campos]

Resumo: A tela de listas permitia adicionar e excluir aluno, mas não corrigir — um nome errado só se resolvia excluindo a inscrição e recadastrando, o que apaga a ligação com o pedido pago. Agora todos os campos da ficha são editáveis, apenas em pedidos ativos: em cancelado ou expirado o botão não aparece e a rota recusa, porque esconder o botão não impede uma chamada direta à API. A edição toca só o aluno; os dados de quem pagou constam do comprovante já enviado e não são reescritos. Campo deixado em branco apaga o dado, já que o formulário envia a ficha inteira. Cada alteração grava um log com o nome anterior, o novo e o administrador. O teste revelou que telefones gravados sem máscara eram recusados pela regra do cadastro, travando a edição de fichas antigas; na edição a máscara passou a ser aplicada, não exigida.

### Atualização anterior (2026-08-26) - feat: implementar o envio do formulário de contato do site
- **api/src/routes/contato.routes.ts**, **schemas/contato.schema.ts**, **templates/email-contato.ts** [Novos]
- **api/public/js/contato-form.js** e **contact.html** [Envio por fetch com feedback na página]

Resumo: O formulário de contato existia só visualmente. Com `action="#"` e nenhum JavaScript, o navegador fazia um POST nativo para uma rota inexistente e o visitante caía numa tela de erro em JSON — nenhuma mensagem chegava à Avoar. Agora os dados são validados com Zod e encaminhados por e-mail via Brevo, com destino configurável por variável de ambiente e limite de 5 mensagens por IP a cada 15 minutos, já que cada requisição custa um e-mail. O teste revelou que o campo de destinatário do Brevo recusa o formato de cabeçalho devolvido por `getFromAddress()`; corrigido para `getSender().email`. Validado em navegador: envio sem sair da página, aviso de sucesso e bloqueio nativo para campos vazios.

### Atualização anterior (2026-08-22) - feat: remover do R2 as imagens que deixam de ser usadas
- **api/src/utils/limpeza-r2.ts** [Novo: verificação de reuso e remoção de órfãs]
- **5 rotas** [Limpeza ligada na exclusão e na atualização]

Resumo: Excluir um registro ou trocar uma foto deixava o objeto antigo no bucket para sempre. A remoção passa a ser automática junto da alteração — escolha feita para não depender de alguém lembrar de rodar uma faxina periódica. Antes de apagar, o sistema conta as ocorrências da URL nos 11 campos e só remove o que ninguém mais usa, porque a mesma foto costuma servir de capa, imagem principal e galeria ao mesmo tempo. A troca de imagem também é coberta, por ser mais frequente que a exclusão. A limpeza roda depois da alteração no banco e nunca lança exceção. Validado em quatro cenários contra o bucket real.

### Atualização anterior (2026-08-22) - chore: migração de produção para o R2 e limpeza pós-migração
- **api/src/server.ts** [Limite do corpo de 50 MB para 2 MB; removido o `/uploads` estático]
- **api/src/routes/documentos.routes.ts** [Confere existência no R2 antes de redirecionar]
- **api/docs/MIGRACAO-IMAGENS-R2.md** [Novo: registro do procedimento]

Resumo: 125 imagens migradas em produção sem falhas, e o banco caiu de 248 MB para 22 MB — a migração levou a 234 MB, e o `VACUUM FULL` por tabela recuperou o restante, com o site no ar o tempo todo. O limite do corpo da requisição voltou a 2 MB, já que só URLs trafegam agora, e a pasta `/uploads` foi removida por não ter mais nenhuma referência. A limpeza revelou 7 excursões com documento perdido no disco efêmero: a rota passa a conferir a existência no R2 antes de redirecionar, devolvendo mensagem explicativa em vez do erro cru da Cloudflare.

### Atualização anterior (2026-08-22) - fix: exibir a data das excursões pedagógicas na área do cliente
- **api/public/cliente/js/excursao.js** [Passa a ler `dataDestino`]

Resumo: A excursão convencional guarda a data em `dataExcursao` e a pedagógica em `dataDestino`, mas a tela do cliente lia apenas o primeiro campo. Sem valor, exibia "A combinar" — em 43 das 44 excursões de produção, todas com data definida. Como o painel lê o campo certo, a mesma excursão mostrava data no admin e "A combinar" no site. A rota já entregava o dado; bastou ler o campo correto. Validado em navegador: data aparece quando existe, e o rótulo permanece quando não há.

### Atualização anterior (2026-08-20) - feat: migrar imagens das excursões convencionais para o Cloudflare R2
- **api/public/admin/js/excursao-editor.js** [Capa, imagem principal e galeria enviadas ao R2]
- **api/src/scripts/migrar-imagens-r2.ts** [Novos alvos das convencionais]

Resumo: Último domínio de imagem. Nenhuma tela do painel converte mais para Base64. Uma consulta às 10 colunas de imagem do banco confirma zero registros em Base64 e todos apontando para URL. As listagens públicas ficaram em 764 bytes (excursões), 5.257 (pedagógicas), 1.701 (posts) e 235 (equipe). O acervo migrado soma 40 objetos e 10,2 MB no bucket, vindos de dezenas de megabytes de Base64 nas colunas do PostgreSQL. Validado em navegador: listagem, página individual e editor funcionando do R2.

### Atualização anterior (2026-08-20) - feat: migrar imagens das excursões pedagógicas para o Cloudflare R2
- **api/public/admin/js/excursao-pedagogica-editor.js** [Capa, imagem principal e galeria enviadas ao R2]
- **api/src/scripts/migrar-imagens-r2.ts** [Novos alvos das pedagógicas]

Resumo: Maior volume da migração. As colunas `imagemCapa` e `imagemPrincipal` dos 13 registros locais somavam 55 MB e passaram a somar 2.645 bytes; a listagem pública caiu para 5,2 KB. O envio de documento desta tela já estava resolvido desde a fase 1. Vale registrar que recodificar nem sempre reduz: 5 das 12 capas ficaram maiores, por serem imagens já comprimidas abaixo do teto de 1920px — o saldo segue muito positivo porque os ganhos vêm dos arquivos grandes (20.369 KB → 590 KB). Validado em navegador: a página do cliente e o editor do admin funcionam do R2, sem Base64.

### Atualização anterior (2026-08-20) - feat: migrar capa e galeria do blog para o Cloudflare R2
- **api/public/admin/js/blog-editor.js** [Capa e galeria enviadas ao R2]
- **api/src/scripts/migrar-imagens-r2.ts** [Novos alvos: capa do post e tabela de galeria]

Resumo: Primeira tela com galeria. O envio múltiplo sobe em sequência, avisa qual arquivo está indo, respeita o teto de 4 antes de enviar (o excesso nem sobe) e isola falhas por arquivo. O script de migração passou a cobrir `PostImagem.url`, onde cada linha é uma imagem — o formato de alvo existente serviu sem alteração. A listagem pública do blog caiu de 489.300 para 1.700 bytes, uma redução de 288 vezes. Validado em navegador: listagem e post individual renderizam tudo do R2, com zero Base64 e a galeria ampliando normalmente.

### Atualização anterior (2026-08-20) - feat: migrar as fotos de Autores do Base64 para o Cloudflare R2
- **api/public/admin/js/autores.js** [Foto enviada ao R2 em vez de Base64]

Resumo: Segundo domínio migrado, com o mesmo padrão da Equipe. A foto do autor vai para o R2 e o campo guarda só a URL; o salvamento não mudou. Removido o teto local de 5 MB, mais apertado que o do servidor. Descoberto no caminho que não existe `autores.html`: o `autores.js` é carregado por `blog.html`, onde o formulário de autor é um modal. Foto de 286 KB virou 32 KB, e os cards do blog renderizam o avatar vindo do R2. As capas dos posts seguem em Base64 e serão tratadas na fase 5.

### Atualização anterior (2026-08-19) - feat: migrar as fotos da Equipe do Base64 para o Cloudflare R2
- **api/public/admin/js/equipe.js** [Foto enviada ao R2 em vez de Base64]
- **api/src/scripts/migrar-imagens-r2.ts** [Novo: migração do acervo com simulação e verificação]
- **api/package.json** [Script `npm run migrar:imagens`]

Resumo: Primeiro domínio migrado. A tela de Equipe passa a enviar a foto ao R2 e gravar só a URL; o salvamento não mudou, pois já lia o mesmo campo. O teto local de 5 MB foi removido — era mais apertado que o do servidor e levava o usuário a comprimir a foto por fora. O script de migração é idempotente e verifica cada imagem lendo-a de volta pela URL pública antes de atualizar o banco; falhas mantêm o Base64 intacto para nova tentativa, e sem `--aplicar` ele apenas simula. Resultado: foto de 286 KB virou 32 KB, e a resposta de `/api/public/equipe` caiu de ~292 KB para 235 bytes.

### Atualização anterior (2026-08-19) - feat: helper compartilhado de upload no painel administrativo
- **api/public/admin/js/admin-main.js** [Novo objeto `UploadArquivo`: envio, validação, progresso e preenchimento de campo]

Resumo: Base para migrar as telas do admin do Base64 para o R2. Centraliza envio, validação e tratamento de erro, que hoje estariam repetidos em cinco telas. Usa XMLHttpRequest porque `fetch` não reporta progresso, e fotos originais passam de 20 MB. O `preencherCampo` reproduz a interface do padrão antigo, gravando a URL no lugar do Base64, com prévia local imediata e limpeza em caso de falha. Mora no `admin-main.js`, já carregado por todas as telas, então nenhum HTML mudou. Validado em navegador real: PNG de 2.606 KB virou 22 KB, com progresso, nome acentuado íntegro, erros claros para arquivo grande e formato inválido, e a imagem do R2 carregando sob a CSP.

### Atualização anterior (2026-08-19) - fix: restaurar o download de documentos após a migração para o R2
- **api/src/routes/documentos.routes.ts** [Atende disco e R2]
- **api/src/config/r2.ts** [`Content-Disposition` no objeto e `verificarConfigR2`]
- **api/src/routes/upload.routes.ts** [Correção da codificação do nome de arquivo]

Resumo: O upload de documento já ia para o R2, mas o download continuava procurando em disco — todo arquivo novo dava 404 para o cliente. A rota passa a servir do disco quando existe e redirecionar para o R2 caso contrário, sem mudança no frontend. Para o PDF continuar baixando em vez de abrir no navegador, o `Content-Disposition` é gravado no próprio objeto. O teste revelou ainda que o multer entrega o nome do arquivo em latin1, corrompendo acentos no cabeçalho e no banco; corrigido nos três pontos de upload.

### Atualização anterior (2026-08-17) - fix: eliminar perda de qualidade no processamento de imagens
- **api/src/routes/upload.routes.ts** [Redimensionamento, perfil de cor, orientação EXIF e erro legível de tamanho]
- **api/scripts/optimize-images.js** [Deixou de sobrescrever os originais]
- **api/.env.example** [`IMAGEM_DIMENSAO_MAXIMA`, `IMAGEM_QUALIDADE` e novo `MAX_FILE_SIZE`]

Resumo: A perda de qualidade relatada não vinha do upload — o admin guarda os bytes originais. Vinha do `optimize-images.js`, que substituía os arquivos no lugar e, por só comparar tamanho, regravava a cada execução, degradando de novo. Uma passada de verificação economizou 0,4%, trocando qualidade real por quase nada. O script passou a gravar em pasta paralela. Na rota de upload, o ganho de peso passou a vir do redimensionamento (1920px) e não da compressão: uma foto de 7990x5327 saía com 11,6 MB e agora sai com 299 KB, com qualidade 90. O perfil de cor deixou de ser descartado, a orientação do EXIF é aplicada, e o limite subiu de 10 MB para 25 MB — o limite apertado empurrava o usuário a comprimir por fora, que era outra fonte de degradação.

### Atualização anterior (2026-08-17) - feat: fundação do Cloudflare R2 para armazenamento de imagens
- **api/src/server.ts** [Origem do R2 liberada no `img-src` da CSP, derivada de `R2_PUBLIC_URL`]
- **api/src/scripts/test-r2.ts** [Script de diagnóstico movido e reescrito com verificação de leitura pública]
- **api/src/routes/upload.routes.ts** [Log da causa real na falha de exclusão no R2]
- **api/package.json** [Script `npm run test:r2`]

Resumo: Primeira etapa da migração de imagens para o Cloudflare R2. A CSP não liberava o domínio do R2, o que faria o navegador bloquear toda imagem vinda de lá — sem erro no backend e sem nada nos logs. A origem passa a ser derivada da variável de ambiente. O script de diagnóstico não compilava por estar fora de `rootDir` e foi movido para `src/scripts/`; além disso ele apagava o arquivo antes de conferir a leitura pública, mascarando um bucket fechado. Ciclo completo validado contra o bucket real: upload pela API, conversão para WebP, leitura pública e exclusão.

### Atualização anterior (2026-08-06) - feat: expiração de 2h do PIX com cancelamento da cobrança no PagHiper
- **api/src/jobs/expirar-pix.job.ts** [Novo: regra de expiração e varredura automática]
- **api/src/config/paghiper.ts** [Nova função de cancelamento da cobrança]
- **api/src/routes/pagamento.routes.ts** [Gravação do prazo, expiração sob demanda e cancelamento no gateway]
- **api/prisma/schema.prisma** [Campo `pixExpiraEm` com índice]
- **api/public/cliente/js/pagamento.js** [Contagem regressiva usa o prazo do servidor]

Resumo: O PIX passa a valer 2 horas. Como o PagHiper só aceita vencimento em dias, a cobrança nasce com 1 dia e é invalidada no gateway pelo nosso servidor ao fim do prazo. Antes o prazo era só um temporizador na página: fechando a aba, nada expirava e o PIX seguia pagável. Agora uma varredura roda a cada 10 minutos, com uma passada no boot. Antes de cancelar, o status é consultado — se o pagamento entrou no limite, o pedido é confirmado em vez de expirado. Validado em teste real ponta a ponta: pagamento confirmado via webhook em 3 minutos e expiração cancelando a cobrança no gateway. O teste revelou que o PagHiper notifica de volta o nosso próprio cancelamento, o que sobrescrevia `EXPIRADO` por `CANCELADO`; o mapeamento foi corrigido.

### Atualização anterior (2026-08-06) - feat: ativar webhook de confirmação de pagamento PIX do PagHiper
- **api/src/config/paghiper.ts** [Envio de `notification_url` na criação da cobrança]
- **api/src/routes/webhook.routes.ts** [Conferência de apiKey, códigos HTTP por tipo de falha e logs de idempotência]
- **api/src/server.ts** [Rate limit próprio para `/api/webhooks/`]
- **api/.env.example**, **api/RAILWAY-VARIABLES.md** [Documentada a variável `PAGHIPER_NOTIFICATION_URL`]

Resumo: O PagHiper só notifica a URL enviada na criação da cobrança — não há cadastro no painel. Como ela nunca era enviada, o webhook jamais era chamado e o pedido só se confirmava enquanto o cliente mantivesse a página aberta. A URL passa a ser derivada de `API_BASE_URL` (com override por `PAGHIPER_NOTIFICATION_URL`) e endereços locais são omitidos com aviso, já que o gateway não alcança `localhost`. O handler passou a responder 500 em falhas transitórias, para que o PagHiper reenvie em vez de dar o pagamento como processado. Os webhooks ganharam rate limit próprio, evitando 429 em lotes de confirmação.

### Atualização anterior (2026-08-06) - fix: corrigir endpoints e parse da integração PIX do PagHiper
- **api/src/config/paghiper.ts** [Endpoints migrados para o host de PIX, parse da resposta corrigido, timeout de 20s e logs de diagnóstico]
- **api/src/routes/pagamento.routes.ts** [Comentários atualizados: PIX no PagHiper, cartão no Asaas]
- **api/tsconfig.json** [Adicionada lib `ES2022.Error`]

Resumo: A integração PIX apontava para a API de boleto (`api.paghiper.com/transaction/*`) e lia a resposta em campos que não existem no PIX (`bank_slip`), o que impedia qualquer cobrança de ser gerada. Endpoints migrados para `pix.paghiper.com/invoice/*` e leitura ajustada para `pix_create_request.pix_code.emv`. Removido o campo `type_bank_slip` (exclusivo de boleto) e adicionados timeout, extração da mensagem de erro real do gateway e log da resposta bruta em caso de formato inesperado. O QR Code passa a vir pronto do PagHiper. Pagamentos por cartão permanecem no Asaas.

### Última atualização (2026-06-20) - feat: adição manual de alunos via painel administrativo
- **api/public/admin/listas.html** [Adicionado botão "Adicionar Aluno" e modal de formulário completo]
- **api/public/admin/js/listas.js** [Implementada lógica de abertura/fechamento do modal, submissão do formulário e recarregamento da tabela]

Resumo: Adicionado o botão "Adicionar Aluno" e um modal de formulário no painel de administração de listas. O formulário envia informações detalhadas do aluno e do responsável financeiro para o backend para criar automaticamente o registro de cliente e pedido associados à excursão.


### Última atualização (2026-05-29) - fix: refatoração de uploads e remoção de perfil
- **api/public/admin/js/equipe.js** [Substituído upload físico por conversão para Base64 local]
- **api/public/admin/autores.html** e **autores.js** [Criado CRUD mock para gestão de Autores]
- **api/public/admin/perfil.html** e **perfil.js** [Funcionalidade "Meu Perfil" apagada]
- **api/prisma/schema.prisma** [Remoção do campo `avatarUrl`]

Resumo: Correção estrutural na rotina de upload de imagens da Equipe, substituindo o envio de arquivos físicos (efêmeros no Docker) por salvamento direto no banco de dados PostgreSQL via string Base64. Adicionalmente, a área "Meu Perfil" foi completamente removida do painel e APIs a pedido do cliente, e uma nova interface de demonstração (mock) para gestão de Autores foi criada.

### Última atualização (2026-05-28) - feat: cards de blog responsivos e página de perfil
- **api/prisma/schema.prisma** [Adicionada propriedade `avatarUrl` ao modelo `User`]
- **api/src/routes/public.routes.ts** [Incluído `avatarUrl` na consulta pública de posts]
- **api/public/js/blog-public.js** [Lógica dinâmica para renderizar avatar ou iniciais no card do post]
- **api/public/css/style.css** [Novos estilos customizados para os cards de blog e arredondamento de elementos]
- **api/public/admin/perfil.html** [Criada nova tela para edição de perfil do usuário (avatar, nome, senha)]
- **api/public/admin/js/perfil.js** [Integração de formulários de perfil com a API e upload de foto]
- **api/src/routes/auth.routes.ts** [Incluído update de `avatarUrl` na rota PUT `/auth/me`]
- **api/public/admin/*.html** [Adicionado link para Meu Perfil em todos os menus laterais]

Resumo: Implementação de um design moderno para a listagem pública de posts do blog, com inclusão das fotos de perfil dos autores. Para sustentar essa alteração, foi modificada a modelagem do banco (Prisma), as rotas da API pública, e desenvolvida uma interface "Meu Perfil" no painel administrativo para os usuários realizarem o upload de seu próprio avatar.

### Atualização anterior (2026-05-20) - fix: reverter múltiplas categorias em excursões pedagógicas
- **api/docker-compose.yml** [Renomeado container de banco de dados para `avoar_postgres_db`]
- **api/prisma/schema.prisma** [Removido relacionamento many-to-many em excursões pedagógicas, mantendo categoria única]
- **api/src/schemas/excursao-pedagogica.schema.ts** [Removido campo `categoriaIds` e tornado `categoria` obrigatório]
- **api/src/routes/excursao-pedagogica.routes.ts** [Removida manipulação de `categorias` nas rotas do CRUD do admin]
- **api/src/routes/public.routes.ts** [Removido select/include de `categorias` nas rotas públicas]
- **api/public/admin/excursao-pedagogica-editor.html** [Restaurado dropdown select de categoria única]
- **api/public/admin/js/excursao-pedagogica-editor.js** [Ajustada a lógica e validações para categoria única e adicionada documentação]

Resumo: Remoção completa do sistema de múltiplas categorias das excursões pedagógicas para mantê-lo exclusivamente nas excursões convencionais. Revertido banco de dados, APIs, validações e interface administrativa de edição para o uso de categoria única (string simples), além de renomear o container Docker do banco de dados para `avoar_postgres_db` e documentar as funções do editor no admin.

### Atualização anterior (2026-05-19) - feat: sistema de equipe (CRUD no Admin e exibição na página Sobre Nós)
- **api/prisma/schema.prisma** [Adicionado modelo `Equipe`]
- **api/src/routes/equipe.routes.ts** [Rotas CRUD equipe]
- **api/public/admin/equipe.html** [Tela de gerenciamento da equipe]
- **api/public/about.html** [Exibição da equipe no site público]

Resumo: Implementação completa da funcionalidade de Equipe. Criado modelo no banco de dados, rotas de API (admin e pública) e interface no painel administrativo para cadastrar, editar e excluir membros da equipe. A página "Sobre Nós" foi atualizada para exibir os membros ativos em um grid dinâmico. O link para a tela de Equipe foi adicionado ao menu lateral de todas as páginas administrativas para consistência.

### Atualização anterior (2026-05-16) - feat: sistema de múltiplas categorias (muito-para-muitos)
- **api/prisma/schema.prisma** [Transição para relacionamento many-to-many em categorias]
- **api/src/routes/admin.routes.ts** [Logica de persistência de múltiplas categorias]
- **api/public/admin/js/excursao-editor.js** [Interface de checkboxes para seleção múltipla]
- **api/public/js/portfolio-excursoes.js** [Renderização de múltiplas tags nos cards do site]
- **api/public/cliente/js/pacotes-viagens.js** [Suporte a categorias múltiplas no portal do cliente]

Resumo: Migração completa do sistema de categorias de um campo de texto fixo para um relacionamento relacional flexível. Agora uma excursão pode pertencer a múltiplas categorias simultaneamente. A interface administrativa foi atualizada para seleção via checkboxes e o frontend agora exibe todas as etiquetas associadas de forma dinâmica e elegante.

### Atualização anterior (2026-05-14) - feat: comprovante de pagamento PDF, segurança (CSP) e interface de datas
- **api/src/routes/pedido.routes.ts** [Download de comprovante PDF para clientes]
- **api/src/server.ts** [Ajustes de CSP para scripts externos e eventos inline]
- **api/public/js/portfolio-excursoes.js** [Cards enriquecidos com Data, Duração e Local]
- **api/public/cliente/js/pacotes-viagens.js** [Exibição de data e destino na área do cliente]

Resumo: Implementada funcionalidade de download de comprovante em PDF para clientes logados. Ajustadas políticas de segurança (CSP) para habilitar o Google Tag Manager e corrigir falhas de UI em acordeons. Melhoria visual significativa em todas as listagens e detalhes de excursões, exibindo agora a data da viagem e localidade de forma clara.

### Atualização anterior (2026-05-11) - perf: otimização de performance e ajustes na interface de vagas
- **api/src/routes/public.routes.ts** [Otimização N+1 e redução de payload]
- **api/src/routes/lista-alunos.routes.ts** [Agregação em lote para performance]
- **api/public/cliente/js/excursao.js** [Interface de vagas esgotadas]

Resumo: Otimização crítica de performance no backend eliminando gargalos N+1 em listagens e busca. Ajuste na UX da área do cliente para exibir aviso de "Inscrições Encerradas" e remover seletor de quantidade quando não houver vagas.

### Atualização anterior (2026-05-09) - feat: dashboard de alunos, exportação escolar e CI/CD
- **api/src/routes/lista-alunos.routes.ts** [Estatísticas de pagamento e nova exportação escolar]
- **api/public/admin/js/listas.js** [Interface com novas labels e botão "Lista para Escola"]
- **.github/workflows/api-lint.yml** [Workflow de linter automático para API]

Resumo: Atualização visual e lógica dos cards de listagem de alunos, implementação de exportação personalizada para escolas (Excel) e Pipeline de CI para Linting. Introduzidas novas labels ("Limite de Vagas"), estatísticas de pagamento e exportação automática em formato escolar.

### Versão anterior (2026-05-07) - feat: sistema de limite de vagas (capacidade) em excursões
- **api/prisma/schema.prisma** [Novos campos `vagas` nos modelos de Excursão]
- **api/src/routes/pedido.routes.ts** [Validação de disponibilidade e bloqueio de overbooking]

Resumo: Implementado sistema de gestão de capacidade. É possível definir limite de vagas, com cálculo automático de disponibilidade em tempo real e bloqueio de novos pedidos se o limite for atingido.


