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

## Notificações (Web Push)
- Chave pública VAPID: dentro de `index.html` e `scripts/avisar.mjs`.
- Chave privada: segredo do repositório **`VAPID_PRIVADA`** (Settings → Secrets and variables → Actions).
- Cada aparelho se registra pelo app (aba Avisos → Ativar → Registrar pelo GitHub). O workflow **Registrar aparelho** guarda a inscrição em `avisos/aparelhos.json` e manda uma notificação de teste. Só aceita pedidos do dono ou de membros da organização.
- Inscrições expiradas são removidas sozinhas no próximo envio.
- Para mandar uma mensagem manual: Actions → Avisar edição nova → Run workflow.
- No iPhone, o app precisa estar na tela inicial (Safari → Compartilhar → Adicionar à Tela de Início).
