// Envia a notificação para todos os aparelhos registrados em avisos/aparelhos.json.
// Uso (no GitHub Actions):
//   node scripts/avisar.mjs edicao            -> avisa a edição mais nova, se ainda não avisou
//   node scripts/avisar.mjs teste <id>        -> notificação de teste só para um aparelho
//   node scripts/avisar.mjs mensagem "texto"  -> mensagem livre para todos
// Precisa do segredo VAPID_PRIVADA no repositório.
import fs from 'node:fs';
import webpush from 'web-push';

const PUBLICA = 'BMaKKt7yQ_jvWFxF9I1j3r-N11aco3JfCWfTTBBZlsMFchYRfW6qltQnNM7CE07C154qqO8nrh6dhvAVcVlBXsw';
const PRIVADA = process.env.VAPID_PRIVADA;
const SITE = 'https://mgcoach.github.io/artigos/';
if (!PRIVADA) { console.log('Falta o segredo VAPID_PRIVADA. Nenhum aviso enviado.'); process.exit(0); }
webpush.setVapidDetails('mailto:mgcoachfit@gmail.com', PUBLICA, PRIVADA);

const ARQ = 'avisos/aparelhos.json', ULT = 'avisos/ultimo-aviso.txt';
const reg = JSON.parse(fs.readFileSync(ARQ, 'utf8'));
const [modo, arg] = process.argv.slice(2);

let alvo = reg.aparelhos, msg;
if (modo === 'edicao') {
  const idx = JSON.parse(fs.readFileSync('edicoes/index.json', 'utf8'));
  const ed = idx.edicoes[0];
  const ultimo = fs.existsSync(ULT) ? fs.readFileSync(ULT, 'utf8').trim() : '';
  if (!ed || ed.id <= ultimo) { console.log('Nenhuma edição nova para avisar.'); process.exit(0); }
  msg = { title: `📚 ${ed.titulo}: 3 artigos novos`, body: ed.chamada, url: SITE + '#/', tag: 'edicao-' + ed.id };
  fs.writeFileSync(ULT, ed.id + '\n');
} else if (modo === 'teste') {
  alvo = reg.aparelhos.filter(a => a.id === arg);
  msg = { title: '🔔 Avisos ativados', body: 'Pronto! Quando sair uma edição nova, a notificação chega aqui.', url: SITE + '#/ajustes', tag: 'teste' };
} else {
  msg = { title: 'Leitura Científica', body: arg || 'Mensagem de teste', url: SITE, tag: 'mensagem' };
}

let ok = 0; const mortos = new Set();
for (const a of alvo) {
  try { await webpush.sendNotification(a.inscricao, JSON.stringify(msg), { TTL: 60 * 60 * 24 * 3, urgency: 'normal' }); ok++; console.log('Enviado:', a.nome, a.id); }
  catch (e) {
    console.log('Falhou:', a.nome, a.id, e.statusCode, (e.body || '').slice(0, 120));
    if (e.statusCode === 404 || e.statusCode === 410) mortos.add(a.id);
  }
}
if (mortos.size) {
  reg.aparelhos = reg.aparelhos.filter(a => !mortos.has(a.id));
  fs.writeFileSync(ARQ, JSON.stringify(reg, null, 1) + '\n');
  console.log('Aparelhos removidos (inscrição expirada):', [...mortos].join(', '));
}
console.log(`Notificações enviadas: ${ok} de ${alvo.length}`);
