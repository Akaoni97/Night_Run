// Prove delle chat del telefono: il motore (bivi, confidenza, gusti, soglie, chat ignorate) e i dati importati dal materiale di Codex.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = ['chat_dati.js', 'chat.js'].map((f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8')).join('\n');
const E = new Function(src + ';return { CHAT_NPC, CHAT_LIST, CHAT_NODES, CHAT_START, CHAT_UNLOCK, CHAT_TONI, CHAT_SOGLIE, chatState, chatConf, chatCond, chatEnter, chatOptions, chatReply, chatTick, chatUnread, chatLines, chatSetConf, chatThreads };')();
const tel = readFileSync(new URL('../telefono.js', import.meta.url), 'utf8');
const { TEL_APP_OFFERS, TEL_SMS } = new Function(tel + ';return { TEL_APP_OFFERS, TEL_SMS };')();
const fresh = () => ({});
const first = (id) => E.CHAT_START.find((s) => s.node === id);
// risponde sempre con la risposta n finché la chat aspetta
const walk = (s, km, tk, pick = () => 0) => { let g = 0; while ((s.chat.th[tk] || {}).at && g++ < 40) { const o = E.chatOptions(s, km, tk); assert.ok(o.length, 'una chat che aspetta deve avere risposte'); E.chatReply(s, km, tk, o[Math.min(pick(g), o.length - 1)].i); } };

test('chat: le conversazioni di Elena, Rosa e Livia ci sono tutte (quelle di soglia di Elena si aprono con la confidenza)', () => {
  const ing = ['ELE_ritiro_01', 'ELE_pasta_01', 'ELE_coinquilino_01', 'ELE_cena_01', 'ELE_bollette_01', 'ELE_richiamo_01', 'ELE_litigio_01', 'ELE_distanza_01',
    'ROS_attrezzi_01', 'ROS_prudenza_01', 'ROS_ricontrollo_01', 'ROS_passato_01', 'ROS_promessa_01', 'ROS_dopo_passaggio_01', 'ROS_segni_01', 'ROS_recupero_01', 'ROS_guardia_01', 'ROS_prima_porta_01',
    'LIV_primo_01', 'LIV_affido_01', 'LIV_ottavio_01', 'LIV_fiducia_01', 'LIV_irene_01', 'LIV_promessa_01'];
  assert.equal(ing.length, 24);
  for (const id of ing) assert.ok(first(id), `manca la partenza di ${id}`);
  // le altre quattro di Elena non partono dai chilometri: si aprono alle soglie di confidenza (25, 50, 75, 100)
  assert.deepEqual(E.CHAT_UNLOCK.Elena, { 25: ['ELE_turno_01'], 50: ['ELE_riparazione_01'], 75: ['ELE_nonno_01'], 100: ['ELE_cena_ritorno_01'] });
  for (const id of E.CHAT_UNLOCK.Elena[25].concat(E.CHAT_UNLOCK.Elena[50], E.CHAT_UNLOCK.Elena[75], E.CHAT_UNLOCK.Elena[100])) { assert.ok(E.CHAT_NODES[id], id); assert.ok(!first(id), `${id} non deve partire anche dai chilometri`); }
});

test('chat: ogni conversazione parte al suo km, e una chat ignorata resta lì ad aspettare', () => {
  const s = fresh(), st = first('ELE_ritiro_01');
  assert.ok(st.km >= 18, 'la prima chat non arriva subito');
  assert.equal(E.chatTick(s, st.km - 1).length, 0);
  assert.ok(E.chatTick(s, st.km).some((e) => e.who === 'Elena' && e.node === 'ELE_ritiro_01'));
  assert.equal(E.chatUnread(s), E.chatLines(s, st.km, E.CHAT_NODES.ELE_ritiro_01).length, 'ogni riga è un messaggio da leggere');
  E.chatTick(s, 9999);                                           // chilometri senza rispondere
  const th = s.chat.th.Elena;
  assert.equal(th.at, 'ELE_ritiro_01', 'la domanda aspetta');
  assert.equal(th.msgs.length, E.chatLines(s, st.km, E.CHAT_NODES.ELE_ritiro_01).length, 'e le altre chat con lei non la scavalcano');
});

test('chat: le risposte che piacciono alzano la barra e svelano il gusto; quelle che non piacciono la abbassano', () => {
  const s = fresh(); E.chatEnter(s, 20, 'Rosa', 'ROS_attrezzi_01');
  const o = E.chatOptions(s, 20, 'Rosa'), sbocc = o.find((x) => x.tono === 'sboccato'), freddo = o.find((x) => x.tono !== 'sboccato');
  assert.ok(sbocc, 'Rosa ha una risposta sboccata');
  const r = E.chatReply(s, 20, 'Rosa', sbocc.i);
  assert.equal(r.reaction, 1); assert.equal(r.delta, E.CHAT_NPC.Rosa.k[0]);
  assert.equal(s.chat.taste.Rosa.sboccato, 1, 'il gusto si scopre dalla reazione');
  assert.ok(freddo);
  const t = fresh(); E.chatEnter(t, 20, 'Livia', 'V2_LIV_s25_01');
  const l = E.chatOptions(t, 20, 'Livia'), iro = l.find((x) => x.tono === 'ironico');
  assert.ok(iro, 'Livia ha una risposta ironica');
  E.chatSetConf(t, 20, 'Livia', 10);
  assert.equal(E.chatReply(t, 20, 'Livia', iro.i).reaction, 0, 'a Livia l\'ironia è indifferente: la barra sale poco');
  assert.equal(E.chatConf(t, 'Livia'), 10 + E.CHAT_NPC.Livia.k[1]);
});

test('chat: lo sboccato piace a Rosa e non a Livia', () => {
  assert.equal(E.CHAT_NPC.Rosa.gusti.sboccato, 1);
  assert.equal(E.CHAT_NPC.Livia.gusti.sboccato, -1);
});

test('chat: la presenza scrive dentro la chat di Elena ma la confidenza va a lei, e non lo dice', () => {
  const s = fresh(); E.chatEnter(s, 500, 'Elena', 'PRE_2_03');
  assert.equal(E.CHAT_NODES.PRE_2_03.who, 'Sconosciuto');
  assert.equal(s.chat.th.Elena.msgs[0].im, 1, 'il messaggio è segnato come imitazione');
  const o = E.chatOptions(s, 500, 'Elena'), r = E.chatReply(s, 500, 'Elena', o[0].i);
  assert.equal(r.target, 'Sconosciuto');
  assert.equal(E.chatConf(s, 'Elena'), 0, 'la barra di Elena non si muove');
  assert.ok(E.chatConf(s, 'Sconosciuto') > 0, 'quella della presenza sì');
  assert.equal(s.chat.th.Elena.msgs[1].r, 0, 'nessuna reazione che svela l\'imitazione');
});

test('chat: una battuta condizionata passa all\'altra se la condizione manca (PRE_1_08 → PRE_1_09)', () => {
  const s = fresh(); E.chatEnter(s, 200, 'Sconosciuto', 'PRE_1_07');
  const a = E.chatOptions(s, 200, 'Sconosciuto').find((x) => /confronto/i.test(x.t));
  E.chatReply(s, 200, 'Sconosciuto', a.i);
  const nodi = s.chat.th.Sconosciuto.msgs.map((m) => m.n);
  assert.ok(nodi.includes('PRE_1_09') && !nodi.includes('PRE_1_08'));
  const t = fresh(); E.chatState(t).flags.copia_conservata = 1; E.chatEnter(t, 200, 'Sconosciuto', 'PRE_1_07');
  E.chatReply(t, 200, 'Sconosciuto', E.chatOptions(t, 200, 'Sconosciuto').find((x) => /confronto/i.test(x.t)).i);
  assert.ok(t.chat.th.Sconosciuto.msgs.some((m) => m.n === 'PRE_1_08'));
});

test('chat: le conversazioni che ricordano una scelta partono solo se l\'hai fatta; quelle che aspettano un evento restano ferme', () => {
  const s = fresh(); E.chatTick(s, 130);
  assert.ok(!(s.chat.started.st_ELE_richiamo_01), 'senza la promessa della sosta il richiamo non parte');
  E.chatState(s).flags.elena_sosta_promessa = 1; E.chatTick(s, 130);
  assert.ok(s.chat.started.st_ELE_richiamo_01 || (s.chat.th.Elena || {}).at, 'con la promessa può partire (se la chat è libera)');
  const t = fresh(); E.chatTick(t, 99999);
  assert.ok(!t.chat.started.st_ROS_dopo_passaggio_01 && !t.chat.started.st_LIV_irene_01 && !t.chat.started.st_ELE_distanza_01, 'aspettano eventi che non ci sono ancora');
  E.chatState(t).flags.ev_incursione_1_conclusa = 1;
  for (let g = 0; g < 30 && !t.chat.started.st_ROS_dopo_passaggio_01; g++) { for (const th of Object.values(t.chat.th)) th.at = null; E.chatTick(t, 99999); }     // si liberano le chat una dopo l'altra, in ordine
  assert.ok(t.chat.started.st_ROS_dopo_passaggio_01, 'con l\'evento partono');
});

test('chat: le soglie di confidenza aprono una conversazione, ma solo se la chat di quella persona è libera', () => {
  E.CHAT_UNLOCK.Rosa = { 25: ['ROS_prudenza_01'] };
  try {
    const s = fresh(); E.chatEnter(s, 20, 'Rosa', 'ROS_attrezzi_01');
    assert.deepEqual(E.chatSetConf(s, 20, 'Rosa', 26), [25]);
    assert.equal(E.chatTick(s, 30).filter((e) => e.node === 'ROS_prudenza_01').length, 0, 'la chat con Rosa è occupata');
    walk(s, 30, 'Rosa');
    assert.equal(s.chat.th.Rosa.at, null);
    assert.ok(E.chatTick(s, 31).some((e) => e.node === 'ROS_prudenza_01'));
  } finally { delete E.CHAT_UNLOCK.Rosa; }
});

test('chat: lo stato si salva e si riprende (JSON)', () => {
  const s = fresh(); E.chatEnter(s, 20, 'Elena', 'ELE_ritiro_01'); E.chatReply(s, 20, 'Elena', 0);
  const back = JSON.parse(JSON.stringify(s));
  assert.equal(E.chatConf(back, 'Elena'), E.chatConf(s, 'Elena'));
  assert.ok(E.chatOptions(back, 21, 'Elena').length > 0, 'si può continuare dopo il ricaricamento');
});

test('chat: ogni conversazione, comunque si risponda, arriva in fondo', () => {
  for (const st of E.CHAT_START) {
    for (const pick of [() => 0, () => 1, () => 2, (g) => g % 3]) {
      const s = fresh(); E.chatState(s).flags.copia_conservata = 1; E.chatEnter(s, 100, st.th, st.node); walk(s, 100, st.th, pick);
      assert.equal((s.chat.th[st.th] || { at: null }).at, null, `${st.node} non finisce`);
    }
  }
});

test('chat: i dati sono coerenti (nodi che esistono, toni noti, frasi brevi, flag richiesti impostati da qualcuno)', () => {
  const setf = new Set(), need = new Set();
  for (const n of E.CHAT_LIST) {
    for (const o of n.opts || []) {
      assert.ok(o.to === 'FINE' || E.CHAT_NODES[o.to], `${n.id}: manca ${o.to}`); assert.ok(E.CHAT_TONI.includes(o.tono), `${n.id}: tono ${o.tono}`);
      assert.ok(o.t.length <= 90, `${n.id}: risposta lunga`); for (const f of o.fx || []) if (f.startsWith('flag:')) setf.add(f.slice(5));
    }
    assert.ok((n.opts || []).length <= 3, `${n.id}: più di 3 risposte`);
    for (const x of [].concat(n.text, ...(n.alt || []).map((a) => a.text))) assert.ok(x.length <= 90, `${n.id}: riga lunga (${x.length})`);
    assert.ok(E.CHAT_NPC[n.who] && (!n.as || E.CHAT_NPC[n.as]), `${n.id}: persona sconosciuta`);
    if (n.fallback) assert.ok(E.CHAT_NODES[n.fallback]);
  }
  for (const st of E.CHAT_START) { assert.ok(E.CHAT_NODES[st.node]); for (const r of [].concat(st.req || [])) { const m = /^flag:(.+)$/.exec(r); if (m) need.add(m[1]); } }
  for (const f of need) assert.ok(setf.has(f) || /^(ev_|luogo_)/.test(f), `flag richiesto ma mai impostato: ${f}`);
  for (const [who, p] of Object.entries(E.CHAT_NPC)) for (const k of Object.keys(p.gusti)) assert.ok(E.CHAT_TONI.includes(k), `${who}: gusto ${k}`);
});

test('ritmo: le chat non partono tutte insieme, e tra cartelloni e messaggi passano alcuni minuti di guida', () => {
  const kms = E.CHAT_START.filter((s) => !(s.req || []).some((r) => /^(flag|fatto):/.test(r))).map((s) => s.km).sort((a, b) => a - b);
  assert.ok(kms[0] >= 18, 'la prima chat arriva dopo i primi minuti');
  for (let i = 1; i < kms.length; i++) assert.ok(kms[i] - kms[i - 1] >= 9, `chat troppo vicine: km ${kms[i - 1]} e ${kms[i]}`);
  const km = TEL_APP_OFFERS.map((o) => o.km);
  assert.ok(km[0] >= 4, 'il primo cartellone non arriva subito');
  for (let i = 1; i < km.length; i++) assert.ok(km[i] - km[i - 1] >= 6, `cartelloni troppo vicini: ${km[i - 1]} e ${km[i]}`);
  const sms = TEL_SMS.filter((m) => m.km > 0 && m.km < 100 && m.dir !== 'o').map((m) => m.km);
  for (let i = 1; i < sms.length; i++) assert.ok(sms[i] - sms[i - 1] >= 5, 'messaggi troppo vicini');
});

test('chat: una soglia si consuma una volta sola (scendere sotto e risalire non riapre la conversazione)', () => {
  const s = fresh(); E.chatState(s).conf.Elena = 24;
  E.chatSetConf(s, 10, 'Elena', 2); E.chatSetConf(s, 10, 'Elena', -3); E.chatSetConf(s, 10, 'Elena', 2);
  assert.equal(s.chat.q.filter((q) => q.node === 'ELE_turno_01').length, 1);
});

test('chat: una conversazione sbloccata con prerequisiti falsi resta in coda invece di perdersi', () => {
  const s = fresh(); const c = E.chatState(s);
  for (const st of E.CHAT_START) c.started[st.id] = 1;          // solo la coda, senza le conversazioni a chilometri
  c.q.push({ node: 'V2_ROS_n1_01', km: 0 });
  const n = E.CHAT_NODES.V2_ROS_n1_01;
  const salvato = n.req; n.req = 'flag:aspetto_questo';
  try {
    E.chatTick(s, 50);
    assert.equal(c.q.length, 1, 'ancora in coda'); assert.ok(!(c.th.Rosa && c.th.Rosa.done.V2_ROS_n1_01));
    c.flags.aspetto_questo = 1; E.chatTick(s, 51);
    assert.equal(c.q.length, 0); assert.ok(c.th.Rosa.done.V2_ROS_n1_01);
  } finally { if (salvato === undefined) delete n.req; else n.req = salvato; }
});

test('chat: le 18 conversazioni nuove, le 15 di soglia e le 12 città ci sono, e le città aspettano il loro flag', () => {
  for (const w of ['ROS', 'LIV']) for (let i = 1; i <= 6; i++) assert.ok(E.CHAT_NODES[`V2_${w}_n${i}_01`], `V2_${w}_n${i}_01`);   // quelle di Elena sono state fuse nelle dieci scene
  for (const w of ['ROS', 'LIV', 'PRE']) for (const t of [25, 50, 75, 100]) if (!(w === 'PRE' && t === 100)) assert.ok(E.CHAT_NODES[`V2_${w}_s${t}_01`], `soglia ${w} ${t}`);
  const citta = E.CHAT_START.filter((x) => /^V2_LUOGO_/.test(x.node)); assert.equal(citta.length, 12);
  const s = fresh(); E.chatTick(s, 99999);
  assert.ok(!E.CHAT_START.some((x) => /^V2_LUOGO_/.test(x.node) && s.chat.started[x.id]), 'nessuna città parte prima di essere raggiunta');
  E.chatState(s).flags.luogo_roma = 1; E.chatTick(s, 99999);
  assert.ok(s.chat.started.st_V2_LUOGO_roma_01 || (s.chat.th.Livia || s.chat.th.Rosa || s.chat.th.Elena || {}).msgs, 'a Roma parte la sua conversazione');
});

test('capitali: le tredici (Rio dalla v0.221) stanno nella rotta del Viaggio, nell\'ordine, e hanno il loro luogo e il loro testo', () => {
  const via = readFileSync(new URL('../viaggio.js', import.meta.url), 'utf8').split('\n').filter((l, i, a) => i < 40).join('\n');
  const route = new Function(via.slice(via.indexOf('const VG_ROUTE'), via.indexOf('const VG_ROUTE_LEN')) + ';return VG_ROUTE;')().map((r) => r[0]);
  const cap = readFileSync(new URL('../capitali.js', import.meta.url), 'utf8');
  const { CAP_ORDER, CAP } = new Function(cap.slice(0, cap.indexOf('(function')) + ';return { CAP_ORDER, CAP };')();
  assert.equal(CAP_ORDER.length, 13);
  assert.deepEqual(route.filter((r) => CAP_ORDER.includes(r)), CAP_ORDER, 'le capitali appaiono nell\'ordine canonico');
  const game = readFileSync(new URL('../game.js', import.meta.url), 'utf8');
  for (const id of CAP_ORDER) { assert.ok(CAP[id].arrivo.length > 20, id); assert.ok(id === 'tokyo' || game.includes(`id: '${id}'`), `luogo ${id} in GAME_LOCS`); }
});

test('capitali: 39 cartelli (≤ 22 caratteri, 3 per capitale) e 48 eventi, ognuno con una capitale e una fase valide', () => {
  const cap = readFileSync(new URL('../capitali.js', import.meta.url), 'utf8');
  const { CAP_ORDER, CAP_SIGNS, CAP_EVT, CAP_FASE_KM } = new Function(cap.slice(0, cap.indexOf('(function')) + ';return { CAP_ORDER, CAP_SIGNS, CAP_EVT, CAP_FASE_KM };')();
  assert.equal(Object.values(CAP_SIGNS).flat().length, 39);
  for (const t of Object.values(CAP_SIGNS).flat()) assert.ok(t.length <= 22 && /^[A-Z0-9 .\-']+$/.test(t), t);
  assert.equal(CAP_EVT.length, 48);
  for (const e of CAP_EVT) { assert.ok(CAP_ORDER.includes(e.cap) && CAP_FASE_KM[e.fase] !== undefined, e.id); assert.ok(e.testo.length <= 140, e.id); }
});

// ---- revisione dei dialoghi (docs/storia/REVISIONE_DIALOGHI.md): scontri veri, risposte che cambiano qualcosa, Dario come prima imitazione
const REV = /^(ELE_ritiro_0[1-7]|ELE_litigio_0[1-6]|ROS_vivavoce_01|DAR_traslochi_0[1-5]|DAR_imit_0[1-3])/;
test('revisione: due risposte dello stesso nodo non portano mai allo stesso punto con gli stessi effetti', () => {
  for (const n of E.CHAT_LIST.filter((x) => REV.test(x.id))) {
    const keys = (n.opts || []).map((o) => o.to + '|' + (o.fx || []).slice().sort().join(','));
    assert.equal(new Set(keys).size, keys.length, `${n.id}: scelta finta (due risposte uguali nel risultato)`);
  }
});

test('revisione: la prima sera con Elena, ogni strada arriva alla fine e lascia i suoi segni', () => {
  const run = (picks) => { const s = fresh(); E.chatEnter(s, 20, 'Elena', 'ELE_ritiro_01'); let i = 0; while ((s.chat.th.Elena || {}).at && i < 12) { E.chatReply(s, 20, 'Elena', picks[i++] || 0); } return s; };
  const bugia = run([1, 0, 0, 0, 0]), dura = run([0, 1, 1, 2, 0]), ferita = run([0, 0, 0, 0, 0]);
  for (const s of [bugia, dura, ferita]) assert.ok(E.chatCond(s, 20, 'fatto:ELE_ritiro_08'), 'ogni strada finisce in ELE_ritiro_08');
  assert.ok(bugia.chat.flags.bugia_vendita, 'la bugia «domani la vendo» resta segnata');
  assert.ok(dura.chat.flags.elena_dura, 'rispondere male si ricorda');
  assert.ok(ferita.chat.flags.elena_ferita && ferita.chat.flags.elena_sosta_promessa, 'la promessa del messaggio si ricorda');
});

test('revisione: il litigio non finisce per forza in pace, ma apre sempre la riparazione più avanti', () => {
  assert.equal(E.CHAT_NODES.ELE_riparazione_01.req, 'flag:elena_litigio');      // si apre alla soglia 50, ma solo dopo il litigio
  assert.deepEqual(E.CHAT_UNLOCK.Elena[50], ['ELE_riparazione_01']);
  for (const picks of [[0, 0, 1], [0, 0, 0], [1, 1, 0], [2, 0, 1], [1, 0, 1]]) {
    const s = fresh(); E.chatEnter(s, 172, 'Elena', 'ELE_litigio_01'); let i = 0;
    while ((s.chat.th.Elena || {}).at && i < 8) E.chatReply(s, 172, 'Elena', picks[i++] || 0);
    assert.ok(s.chat.flags.elena_litigio, `strada ${picks}: manca elena_litigio`);
  }
});

test('revisione: Dario è un amico vero con un conto aperto; chi perdona subito è la presenza', () => {
  const st = E.CHAT_START.find((x) => x.node === 'DAR_traslochi_01');
  assert.equal(st.th, 'Dario'); assert.ok(E.CHAT_NPC.Dario);
  const s = fresh(); E.chatEnter(s, 260, 'Dario', 'DAR_traslochi_01'); E.chatReply(s, 260, 'Dario', 0); E.chatReply(s, 260, 'Dario', 0);
  assert.ok(s.chat.flags.dario_bugia, 'dire «avevo da fare» è una bugia che resta');
  const imit = E.CHAT_START.find((x) => x.node === 'DAR_imit_01');
  assert.equal(imit.th, 'Dario'); assert.ok(imit.req.includes('flag:ev_imitazione_dario'));
  const n = E.CHAT_NODES.DAR_imit_02; assert.equal(n.who, 'Sconosciuto'); assert.equal(n.as, 'Dario');
  assert.ok(E.chatLines(s, 300, n)[0].includes('Avevi da fare'), 'l\'imitazione dà ragione sulla bugia che il vero Dario non ha mai accettato');
});

test('revisione: Rosa e Livia litigano in vivavoce, e nessuno ti dà ragione gratis', () => {
  const st = E.CHAT_START.find((x) => x.node === 'ROS_vivavoce_01');
  assert.ok(st.req.includes('fatto:ROS_passato_01'));
  const n = E.CHAT_NODES.ROS_vivavoce_01, tt = n.opts.map((o) => o.tono);
  assert.equal(n.opts.length, 3); assert.ok(tt.includes('evasivo'), 'non schierarsi non piace a nessuna delle due');
  for (const o of n.opts) assert.ok((E.CHAT_NODES[o.to].text + '').length > 0);
});
