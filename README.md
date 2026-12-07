# Leitura Científica · MG COACH

App (PWA) com 3 artigos científicos por semana sobre cinesiologia, biomecânica, fisiologia do exercício e bioquímica do exercício, explicados em português.

**Endereço:** https://mgcoach.github.io/artigos/

## O que o app faz
- Mostra a edição da semana e todas as anteriores (Biblioteca, com busca e filtros por área)
- Cada artigo tem: ficha de qualidade, números principais, o artigo explicado em português seção por seção, limitações, aplicação prática, glossário e perguntas para refletir
- Marcar como lido, dar estrelas e escrever observações próprias (guardadas no aparelho, com backup em arquivo)
- Notificação no celular quando sai uma edição nova

## Como as edições entram
Uma tarefa agendada do Claude roda todo sábado às 7h41 (horário da Bahia):
1. escolhe 3 artigos no PubMed com critérios de qualidade;
2. cria `edicoes/AAAA-MM-DD.json` (mesmo formato das edições anteriores);
3. roda `python3 scripts/gerar-indice.py` (atualiza `edicoes/index.json` e confere os campos);
4. faz o commit e o push. O push em `edicoes/index.json` dispara o workflow **Avisar edição nova**.

## Questões
Cada edição e cada lote do Menno traz questões no estilo de prova de faculdade (ENADE, provas de Cinesiologia, Fisiologia, Bioquímica etc.) sobre os artigos, no campo `questoes` do arquivo:
- pelo menos 2 por artigo; uma questão pode envolver mais de um artigo (campo `artigos`, que também pode citar artigos de edições anteriores);
- `tipo` = `multipla` (4 ou 5 `alternativas` e `correta`, o índice começando em 0) ou `discursiva`; `estilo`, `enunciado`, `resposta` (gabarito comentado) e `releia` (o que reler antes de ver a resposta);
- no app, aba **Questões**: errou, a alternativa fica riscada e o app sugere reler os artigos antes de ver a resposta; nas discursivas, a pessoa escreve, vê a resposta esperada e marca como foi. O progresso fica no aparelho e entra no backup.
- `banca` (Bahiana, ENADE, EF referência, Medicina, Biomedicina, Fisioterapia, Ortopedia ou Nutrição) e `nivel` (Bloom: lembrar, entender, aplicar, analisar, avaliar, criar): o **guia de banca em `questoes/BANCA.md`** explica como cada uma pensa e como manter o nível alto sem cobrar o que ainda não foi estudado;
- o `gerar-indice.py` para com erro se algum artigo tiver menos de 2 questões, se faltar banca ou nível, se houver menos de 2 bancas, nenhuma de curso de saúde vizinho, menos de 60% das questões em aplicar ou acima, mais de 1 em lembrar/entender ou nenhuma em avaliar/criar.

## Indicados pelo Menno Henselmans
Além dos 3 artigos de sábado, o app tem uma seção **📌 Indicados pelo Menno Henselmans**, com os estudos que ele comenta no Instagram (@menno.henselmans), explicados no mesmo formato.
- Uma tarefa agendada roda todo dia às 19h24 (horário da Bahia), lê o perfil pelo navegador do app Claude no notebook e publica cada post novo sobre um artigo. Se o notebook estiver desligado à noite, ela tenta de novo às 7h24 do dia seguinte (a execução da manhã termina sem fazer nada se `ultimaVerificacao` em `menno/posts.json` mostrar que a da noite funcionou). A cada 3 dias, também publica 2 posts antigos dele, do mais novo para o mais antigo, até acabar a lista.
- Cada lote fica em `edicoes/AAAA-MM-DD-menno.json` (mesmos campos dos artigos semanais, mais `post`, o link do post). Esses lotes entram na lista `menno` do `index.json` e não mudam a edição da semana nem a numeração.
- `menno/posts.json` guarda todos os posts já vistos e o que aconteceu com cada um, para não repetir.
- O `gerar-indice.py` para com erro se um DOI aparecer duas vezes no app.

## Notificações (Web Push)
- Chave pública VAPID: dentro de `index.html` e `scripts/avisar.mjs`.
- Chave privada: segredo do repositório **`VAPID_PRIVADA`** (Settings → Secrets and variables → Actions).
- Cada aparelho se registra pelo app (aba Avisos → Ativar → Registrar pelo GitHub). O workflow **Registrar aparelho** guarda a inscrição em `avisos/aparelhos.json` e manda uma notificação de teste. Só aceita pedidos do dono ou de membros da organização.
- Inscrições expiradas são removidas sozinhas no próximo envio.
- Para mandar uma mensagem manual: Actions → Avisar edição nova → Run workflow.
- No iPhone, o app precisa estar na tela inicial (Safari → Compartilhar → Adicionar à Tela de Início).
