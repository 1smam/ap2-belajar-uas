"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const parseList = s => s.split(",").map(x => x.trim()).filter(x => x !== "").map(Number).filter(x => !Number.isNaN(x));
const fmt = a => "{" + a.join(",") + "}";

/* ---------- Tabs ---------- */
const tabs = ["panduan", "rekursi", "list", "bst", "graf", "kuis"];
function showTab(id) {
  if (!tabs.includes(id)) id = "panduan";
  $$(".tab").forEach(t => t.classList.toggle("show", t.id === id));
  $$("nav > a").forEach(a => a.classList.toggle("on", a.dataset.tab === id));
  $("#toc").style.display = id === "panduan" ? "block" : "none";
  $("#nav").classList.remove("open");
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", () => showTab(location.hash.slice(1)));
$("#menuBtn").onclick = () => $("#nav").classList.toggle("open");

/* ---------- Panduan (markdown) ---------- */
async function loadNotes() {
  const box = $("#md");
  try {
    const md = await (await fetch("notes.md")).text();
    box.innerHTML = marked.parse(md);
  } catch (e) {
    box.textContent = "Gagal memuat notes.md. Jika dibuka langsung dari file, jalankan server lokal (python3 -m http.server).";
    return;
  }
  // id + daftar isi
  const toc = $("#toc"); toc.innerHTML = "";
  $$("h1,h2", box).forEach((h, i) => {
    h.id = "s" + i;
    const a = el("a", h.tagName === "H2" ? "l2" : "", h.textContent.replace(/^BAGIAN /, "").slice(0, 46));
    a.href = "#panduan"; a.onclick = ev => { ev.preventDefault(); h.scrollIntoView({ behavior: "smooth" }); $("#nav").classList.remove("open"); };
    if (h.tagName === "H1" || /^A\d|^Soal/.test(h.textContent)) toc.append(a);
  });
  // Bagian B: jawaban disembunyikan agar bisa dicoba dulu
  let inB = false;
  $$("#md > *").forEach(n => {
    if (n.tagName === "H1") inB = /^BAGIAN B/.test(n.textContent);
    if (!inB || n.tagName !== "H3") return;
    const d = el("details", "answer"), s = el("summary", "", "Lihat jawaban: " + n.textContent);
    d.append(s);
    let x = n.nextSibling; const mv = [];
    while (x && !/^(H1|H2|H3|HR)$/.test(x.tagName || "")) { mv.push(x); x = x.nextSibling; }
    mv.forEach(m => d.append(m));
    n.replaceWith(d);
  });
}

/* ---------- Tumpukan rekursi ---------- */
function mkTrace() {
  const steps = [], stack = [];
  const snap = () => stack.map(f => ({ ...f }));
  return {
    steps,
    call(l, w) { stack.push({ l, w }); steps.push({ stack: snap(), log: "panggil  " + l }); },
    ret(v) { const f = stack.pop(); steps.push({ stack: snap(), log: `kembali  ${f.l} → ${v}` }); return v; }
  };
}
const R = {
  fact(n, T) { T.call(`factorial(${n})`, n === 0 ? "basis → 1" : `menunggu ${n} × □`); return T.ret(n === 0 ? 1 : n * R.fact(n - 1, T)); },
  len(a, T) { T.call(`length(${fmt(a)})`, a.length ? "menunggu 1 + □" : "basis-0 → 0"); return T.ret(a.length ? 1 + R.len(a.slice(1), T) : 0); },
  sum(a, T) { T.call(`sum(${fmt(a)})`, a.length ? `menunggu ${a[0]} + □` : "basis-0 → 0"); return T.ret(a.length ? a[0] + R.sum(a.slice(1), T) : 0); },
  last(a, T) { T.call(`last(${fmt(a)})`, a.length === 1 ? "basis-1 → head" : "menunggu last(tail)"); return T.ret(a.length === 1 ? a[0] : R.last(a.slice(1), T)); }
};
let rSteps = [], rPos = 0;
function rDraw() {
  const st = $("#rStack"), lg = $("#rLog"); st.innerHTML = ""; lg.textContent = "";
  if (!rSteps.length) return;
  const s = rSteps[rPos];
  s.stack.forEach((f, i) => {
    const d = el("div", "frame" + (i === s.stack.length - 1 ? " cur" : ""), f.l);
    d.append(el("div", "lbl", f.w)); st.append(d);
  });
  if (!s.stack.length) st.append(el("div", "lbl", "(tumpukan kosong, selesai)"));
  lg.textContent = rSteps.slice(0, rPos + 1).map(x => x.log).join("\n");
  $("#rHint").textContent = `Langkah ${rPos + 1} dari ${rSteps.length}`;
}
function rRun() {
  const fn = $("#rFn").value, v = $("#rIn").value;
  const T = mkTrace();
  if (fn === "fact") { const n = Math.max(0, Math.min(10, parseInt(v) || 0)); R.fact(n, T); }
  else { const a = parseList(v); if (fn === "last" && !a.length) { $("#rHint").textContent = "last butuh list tidak kosong (basis-1)."; return; } R[fn](a.slice(0, 10), T); }
  rSteps = T.steps; rPos = 0; rDraw();
}
$("#rRun").onclick = rRun;
$("#rNext").onclick = () => { if (rPos < rSteps.length - 1) { rPos++; rDraw(); } };
$("#rPrev").onclick = () => { if (rPos > 0) { rPos--; rDraw(); } };
$("#rFn").onchange = () => { $("#rIn").value = $("#rFn").value === "fact" ? "4" : "7,5,12"; rRun(); };

/* ---------- Lab list rekursif ---------- */
function cells(arr, label) {
  const w = el("div"); if (label) w.append(el("div", "lbl", label));
  const c = el("div", "cells");
  if (!arr.length) c.append(el("span", "cell", "NIL"));
  arr.forEach(x => { c.append(el("span", "cell", x)); c.append(el("span", "arrow", "→")); });
  if (arr.length) c.append(el("span", "cell", "NIL"));
  w.append(c); return w;
}
function runList() {
  const op = $("#lOp").value, A = parseList($("#lA").value), B = parseList($("#lB").value), x = Number($("#lX").value);
  const log = [], out = $("#lOut"); out.innerHTML = "";
  const L = (d, s) => log.push("  ".repeat(d) + s);
  const findX = (l, d = 0) => { L(d, `findX(${fmt(l)}, ${x})`); if (!l.length) { L(d, "basis-0 → false"); return false; } if (l[0] === x) { L(d, `head=${l[0]} = x → true`); return true; } return findX(l.slice(1), d + 1); };
  const findQ = (l, y) => l.includes(y);
  if (op === "findX") { const r = findX(A); out.append(cells(A, "l"), el("p", "", "Hasil: " + r)); }
  if (op === "splitUnique") {
    let L1 = [], L2 = [];
    (function rec(l, d) {
      if (!l.length) { L(d, "basis-0: selesai"); return; }
      const h = l[0];
      if (findQ(L2, h)) L(d, `h=${h}: sudah di L2 → lewati`);
      else if (findQ(l.slice(1), h)) { L2 = [...L2, h]; L(d, `h=${h}: masih ada di tail → L2 = ${fmt(L2)}`); }
      else { L1 = [...L1, h]; L(d, `h=${h}: unik → L1 = ${fmt(L1)}`); }
      rec(l.slice(1), d + 1);
    })(A, 0);
    out.append(cells(A, "L"), cells(L1, "L1 (unik)"), cells(L2, "L2 (berulang, sekali)"));
  }
  if (op === "mergeZigzag") {
    const mz = (a, b, d) => { L(d, `mergeZigzag(${fmt(a)}, ${fmt(b)})`); if (!a.length) { L(d, `basis-0 → ${fmt(b)}`); return b; } const r = [a[0], ...mz(b, a.slice(1), d + 1)]; L(d, `konso(${a[0]}, …) → ${fmt(r)}`); return r; };
    const r = mz(A, B, 0); out.append(cells(A, "L1"), cells(B, "L2"), cells(r, "Hasil"));
  }
  if (op === "deleteX") {
    const del = (l, d) => { L(d, `deleteX(${fmt(l)}, ${x})`); if (!l.length) { L(d, "basis-0"); return []; } const t = del(l.slice(1), d + 1); if (l[0] === x) { L(d, `${l[0]} = x → dealokasi simpul`); return t; } return [l[0], ...t]; };
    out.append(cells(A, "Sebelum"), cells(del(A, 0), "Sesudah"));
  }
  if (op === "dedupAdj") {
    const s = (l, d) => { L(d, `s(${fmt(l)})`); if (!l.length) return []; const t = s(l.slice(1), d + 1); if (t.length && l[0] === t[0]) { L(d, `head ${l[0]} = next → hapus duplikat`); return t; } return [l[0], ...t]; };
    out.append(cells(A, "Sebelum"), cells(s(A, 0), "Sesudah"));
  }
  if (op === "reverseOnto") {
    const rv = (l, acc, d) => { L(d, `reverseOnto(${fmt(l)}, ${fmt(acc)})`); if (!l.length) { L(d, `basis-0 → ${fmt(acc)}`); return acc; } return rv(l.slice(1), [l[0], ...acc], d + 1); };
    out.append(cells(A, "l"), cells(B, "acc"), cells(rv(A, B, 0), "Hasil"));
  }
  $("#lTrace").textContent = log.join("\n");
}
$("#lRun").onclick = runList;
$("#lOp").onchange = () => {
  const o = $("#lOp").value;
  const preset = { findX: ["5,3,7,2", "", "7"], splitUnique: ["1,2,2,3,4,4", "", ""], mergeZigzag: ["1,2,3,4,5", "6,7,8", ""], deleteX: ["5,3,5,7", "", "5"], dedupAdj: ["1,1,2,2,2,1", "", ""], reverseOnto: ["1,2,3", "8,9", ""] }[o];
  $("#lA").value = preset[0]; $("#lB").value = preset[1] || $("#lB").value; if (preset[2]) $("#lX").value = preset[2];
  runList();
};

/* ---------- Lab BST ---------- */
let root = null;
const insBST = (p, id) => { if (!p) return { id, c: 1, l: null, r: null }; if (id === p.id) p.c++; else if (id < p.id) p.l = insBST(p.l, id); else p.r = insBST(p.r, id); return p; };
const nbElmt = p => p ? 1 + nbElmt(p.l) + nbElmt(p.r) : 0;
function drawBST(hl = new Set()) {
  const box = $("#bSvg"); box.innerHTML = "";
  if (!root) { box.append(el("p", "hint", "Pohon kosong (NIL). Tambahkan id buku.")); return; }
  const pos = new Map(); let i = 0, maxD = 0;
  (function walk(p, d) { if (!p) return; walk(p.l, d + 1); pos.set(p, { x: i++, d }); maxD = Math.max(maxD, d); walk(p.r, d + 1); })(root, 0);
  const W = Math.max(300, i * 56 + 40), H = (maxD + 1) * 70 + 30;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("width", W); svg.setAttribute("height", H);
  const P = n => ({ x: 28 + pos.get(n).x * 56, y: 30 + pos.get(n).d * 70 });
  const line = (a, b) => { const l = document.createElementNS(svg.namespaceURI, "line"); const A = P(a), B = P(b); l.setAttribute("x1", A.x); l.setAttribute("y1", A.y); l.setAttribute("x2", B.x); l.setAttribute("y2", B.y); l.setAttribute("class", "edge" + (hl.has(a.id) && hl.has(b.id) ? " hl" : "")); svg.append(l); };
  pos.forEach((_, n) => { if (n.l) line(n, n.l); if (n.r) line(n, n.r); });
  pos.forEach((_, n) => {
    const g = document.createElementNS(svg.namespaceURI, "g"); g.setAttribute("class", "node" + (hl.has(n.id) ? " hl" : ""));
    const c = document.createElementNS(svg.namespaceURI, "circle"); const t = document.createElementNS(svg.namespaceURI, "text"); const p = P(n);
    c.setAttribute("cx", p.x); c.setAttribute("cy", p.y); c.setAttribute("r", 20); t.setAttribute("x", p.x); t.setAttribute("y", p.y);
    t.textContent = n.c > 1 ? `${n.id}×${n.c}` : n.id; g.append(c, t); svg.append(g);
  });
  box.append(svg);
}
$("#bIns").onclick = () => { const v = parseInt($("#bId").value); if (Number.isNaN(v)) return; root = insBST(root, v); $("#bMsg").textContent = `insertBook(${v}): id sama menambah count, id baru jadi daun.`; $("#bId").value = ""; drawBST(new Set([v])); };
$("#bId").addEventListener("keydown", e => { if (e.key === "Enter") $("#bIns").click(); });
$("#bDemo").onclick = () => { root = null; [50, 30, 70, 20, 40, 60, 80, 30].forEach(v => root = insBST(root, v)); $("#bMsg").textContent = "Contoh: 50,30,70,20,40,60,80,30 (30 muncul dua kali, count=2)."; drawBST(); };
$("#bClear").onclick = () => { root = null; $("#bMsg").textContent = ""; drawBST(); };
$("#bCount").onclick = () => {
  const a = parseInt($("#bMin").value), b = parseInt($("#bMax").value), seen = new Set(), skipped = [];
  const cnt = p => { if (!p) return 0; seen.add(p.id); if (p.id < a) { if (p.l) skipped.push(p.l.id + "…"); return cnt(p.r); } if (p.id > b) { if (p.r) skipped.push(p.r.id + "…"); return cnt(p.l); } return 1 + cnt(p.l) + cnt(p.r); };
  const r = cnt(root); $("#bMsg").textContent = `countBookPos(${a}, ${b}) = ${r} simpul. Dikunjungi: ${[...seen].join(", ")}. ` + (skipped.length ? `Subpohon dilewati karena pasti di luar rentang: ${skipped.join(", ")}.` : ""); drawBST(seen);
};
$("#bPos").onclick = () => {
  const id = parseInt($("#bFind").value), seen = new Set();
  const f = p => { if (!p) return 0; seen.add(p.id); if (id < p.id) return f(p.l); if (id === p.id) return nbElmt(p.l) + 1; const r = f(p.r); return r ? nbElmt(p.l) + 1 + r : 0; };
  const r = f(root); $("#bMsg").textContent = r ? `findBookPos(${id}) = ${r} (urutan inorder, mulai dari 1).` : `findBookPos(${id}) = 0 (tidak ada di pohon).`; drawBST(seen);
};
$("#bIn").onclick = () => { const o = []; (function w(p) { if (!p) return; w(p.l); o.push(p.id); w(p.r); })(root); $("#bMsg").textContent = "Inorder: " + (o.join(", ") || "(kosong)") + "  ← selalu terurut menaik pada BST."; drawBST(new Set(o)); };

/* ---------- Lab graf ---------- */
let G = { nodes: [], edges: [] };
const gLog = s => { const e = $("#gLog"); e.textContent += s + "\n"; e.scrollTop = e.scrollHeight; };
function drawG(hlN = [], hlE = []) {
  const box = $("#gSvg"); box.innerHTML = "";
  const N = G.nodes, W = 520, H = 320, cx = W / 2, cy = H / 2, r = 120;
  const pos = new Map(N.map((id, i) => [id, { x: cx + r * Math.cos(2 * Math.PI * i / N.length - Math.PI / 2), y: cy + r * Math.sin(2 * Math.PI * i / N.length - Math.PI / 2) }]));
  const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("width", "100%"); svg.style.maxWidth = W + "px";
  svg.innerHTML = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker></defs>`;
  G.edges.forEach(e => {
    const a = pos.get(e.a), b = pos.get(e.t); if (!a || !b) return;
    const hl = hlE.includes(e), p = document.createElementNS(NS, "path");
    if (e.a === e.t) { p.setAttribute("d", `M${a.x - 8},${a.y - 20} C${a.x - 40},${a.y - 70} ${a.x + 40},${a.y - 70} ${a.x + 8},${a.y - 20}`); }
    else { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d; p.setAttribute("d", `M${a.x + ux * 22},${a.y + uy * 22} L${b.x - ux * 24},${b.y - uy * 24}`); }
    p.setAttribute("class", "edge" + (hl ? " hl" : "")); p.setAttribute("marker-end", "url(#ah)"); p.style.color = hl ? "var(--accent)" : "var(--muted)"; svg.append(p);
  });
  N.forEach(id => {
    const p = pos.get(id), g = document.createElementNS(NS, "g"); g.setAttribute("class", "node" + (hlN.includes(id) ? " hl" : ""));
    const c = document.createElementNS(NS, "circle"), t = document.createElementNS(NS, "text");
    c.setAttribute("cx", p.x); c.setAttribute("cy", p.y); c.setAttribute("r", 20); t.setAttribute("x", p.x); t.setAttribute("y", p.y); t.textContent = id; g.append(c, t); svg.append(g);
  });
  if (!N.length) box.append(el("p", "hint", "Graf kosong."));
  else box.append(svg);
  const ln = $("#gListN"), le = $("#gListE"); ln.innerHTML = ""; le.innerHTML = "";
  N.forEach(id => ln.append(el("span", "chip" + (hlN.includes(id) ? " hl" : ""), id)));
  G.edges.forEach(e => le.append(el("span", "chip" + (hlE.includes(e) ? " hl" : ""), `${e.a}→${e.t}`)));
}
const searchEdge = (a, t) => G.edges.find(e => e.a === a && e.t === t) || null;
$("#gAddN").onclick = () => { const v = parseInt($("#gN").value); if (Number.isNaN(v)) return; if (G.nodes.includes(v)) { $("#gMsg").textContent = `Node ${v} sudah ada (I.S. insertNode: x belum ada).`; return; } G.nodes.unshift(v); $("#gMsg").textContent = `insertNode(${v}): disisipkan sebagai elemen pertama list node.`; drawG([v]); };
$("#gAddE").onclick = () => {
  const a = parseInt($("#gA").value), t = parseInt($("#gT").value);
  if (!G.nodes.includes(a) || !G.nodes.includes(t)) { $("#gMsg").textContent = "Node asal dan tujuan harus sudah ada."; return; }
  if (searchEdge(a, t)) { $("#gMsg").textContent = `Edge ${a}→${t} sudah ada.`; return; }
  const e = { a, t }; G.edges.unshift(e); $("#gMsg").textContent = `insertEdge(${a}→${t}) berhasil.`; drawG([a, t], [e]);
};
$("#gSearch").onclick = () => {
  const a = parseInt($("#gA").value), t = parseInt($("#gT").value), e = searchEdge(a, t);
  $("#gMsg").textContent = e ? `searchEdge(${a}, ${t}) → address edge ditemukan (bukan sekadar true).` : `searchEdge(${a}, ${t}) → NIL`; drawG(e ? [a, t] : [], e ? [e] : []);
};
$("#gDel").onclick = () => {
  const x = parseInt($("#gD").value); $("#gLog").textContent = "";
  if (!G.nodes.includes(x)) { $("#gMsg").textContent = `searchNode(${x}) → NIL, tidak ada yang dihapus.`; return; }
  gLog(`pn ← searchNode(${x})`);
  let prev = null; const keep = [];
  G.edges.forEach(e => {
    if (e.a === x || e.t === x) gLog(`edge ${e.a}→${e.t} incident dengan ${x}: ${prev ? `prevE.next ← next` : "firstEdge ← next"}; dealocEdge`);
    else { keep.push(e); prev = e; gLog(`edge ${e.a}→${e.t} dipertahankan, prevE maju`); }
  });
  G.edges = keep; G.nodes = G.nodes.filter(n => n !== x);
  gLog(`lepas node ${x} dari list node; dealocNode`);
  $("#gMsg").textContent = `delNode(${x}) selesai: edge dihapus dulu, baru node.`; drawG();
};
$("#gDemo").onclick = () => { G = { nodes: [4, 3, 2, 1], edges: [{ a: 3, t: 4 }, { a: 2, t: 3 }, { a: 1, t: 3 }, { a: 1, t: 2 }] }; $("#gMsg").textContent = "Contoh dimuat. Coba hapus node 3."; $("#gLog").textContent = ""; drawG(); };
$("#gClear").onclick = () => { G = { nodes: [], edges: [] }; $("#gMsg").textContent = ""; $("#gLog").textContent = ""; drawG(); };

/* ---------- Kuis ---------- */
const QUIZ = [
  ["Pada factorialP2 (prosedur dengan akumulator), tmpResult harus diinisialisasi dengan…", ["0", "1", "n", "tidak perlu"], 1, "Elemen netral perkalian adalah 1. Basis tidak melakukan apa-apa, jadi nilai awal itulah yang dikalikan. Untuk penjumlahan, awalnya 0."],
  ["Urutan benar pada insertAfter(p, prec)?", ["prec↑.next ← p, lalu p↑.next ← prec↑.next", "p↑.next ← prec↑.next, lalu prec↑.next ← p", "keduanya bebas", "p ← prec"], 1, "Sambungkan p ke sisa list dulu. Kalau prec↑.next diubah lebih dulu, sisa list hilang."],
  ["Kompleksitas insertLast pada list berkait tanpa pointer last?", ["O(1)", "O(log n)", "O(n)", "O(n²)"], 2, "Harus traversal sampai elemen terakhir."],
  ["Hasil inorder sebuah BST adalah…", ["urutan menurun", "urutan menaik", "urutan level", "acak"], 1, "Kiri < akar < kanan, jadi inorder (kiri, akar, kanan) terurut menaik. Itu dasar findBookPos."],
  ["Prosedur s pada ⟨1,1,2,2,2,1⟩ (rekursi lebih dulu, baru cek head = next) menghasilkan…", ["⟨1,2,1⟩", "⟨1,2⟩", "⟨1,1,2,1⟩", "⟨2,1⟩"], 0, "Menghapus duplikat yang berurutan saja, jadi 1 terakhir tetap."],
  ["Pada delNode graf, mengapa edge dihapus sebelum node?", ["Lebih cepat", "Agar tidak ada edge yang menunjuk node yang sudah didealokasi", "Aturan bahasa C", "Tidak ada alasan"], 1, "nodeAsal/nodeTujuan adalah address. Jika node dibebaskan lebih dulu, edge menjadi dangling pointer."],
  ["Kelemahan relasi M-N sebagai list relasi terpisah (alternatif 3)?", ["Tidak bisa menyimpan atribut relasi", "Query per entitas harus menyaring seluruh list relasi", "Butuh pointer parent", "Tidak simetris"], 1, "Ia simetris dan mudah menambah atribut (misal jam tayang), tapi 'film X tayang kapan saja' harus telusuri semua penayangan."],
  ["Memanggil adv saat cc = MARK adalah…", ["kesalahan pemasok", "pelanggaran I.S., kesalahan pemanggil", "aman, cc tetap", "kesalahan kompilasi"], 1, "I.S. adalah janji pemanggil. Jika dilanggar, perilaku tidak dijamin."],
  ["Jika basis concat(l1,l2) mengembalikan l2 (bukan copy(l2)), maka…", ["hasil berbagi simpul dengan l2", "hasil lebih lambat", "hasil salah urutan", "tidak ada bedanya"], 0, "Mengubah atau mendealokasi l2 ikut memengaruhi hasil (dangling pointer)."],
  ["Kompleksitas: for (i=1; i<n; i=i*2) sum+=i;", ["O(n)", "O(log n)", "O(n²)", "O(1)"], 1, "i digandakan tiap iterasi, jadi sekitar log₂ n iterasi."],
  ["Mengapa fungsi 'elemen terakhir list' memakai basis-1?", ["Lebih cepat", "Tidak terdefinisi untuk list kosong", "Agar tidak rekursif", "Aturan notasi"], 1, "Dengan basis-0 rekursi akan memanggil head(NIL) dan crash."],
  ["Pada findBookPos, cabang kanan harus memeriksa r = 0 karena…", ["agar lebih cepat", "buku yang tidak ada akan tampak punya posisi positif jika ikut ditambah", "BST tidak boleh kosong", "untuk menghitung count"], 1, "Jika hasil rekursi 0 (tidak ada), jangan ditambah nbElmt(kiri)+1, harus tetap 0."]
];
function buildQuiz() {
  const box = $("#quiz"); let done = 0, right = 0;
  QUIZ.forEach(([q, opts, ans, why], qi) => {
    const d = el("div", "q"); d.append(el("p", "", `${qi + 1}. ${q}`));
    const w = el("div", "why", "Penjelasan: " + why);
    opts.forEach((o, oi) => {
      const b = el("button", "opt", o);
      b.onclick = () => {
        if (d.dataset.done) return; d.dataset.done = 1; done++;
        $$(".opt", d).forEach((x, xi) => { if (xi === ans) x.classList.add("ok"); else if (xi === oi) x.classList.add("bad"); });
        if (oi === ans) right++; w.classList.add("show");
        $("#score").textContent = `Skor: ${right} / ${done} dijawab (dari ${QUIZ.length})`;
      };
      d.append(b);
    });
    d.append(w); box.append(d);
  });
}

/* ---------- Init ---------- */
loadNotes(); buildQuiz(); runList(); rRun(); drawBST(); drawG();
$("#bDemo").click(); $("#gDemo").click();
showTab(location.hash.slice(1));
