// Build IELTS Speaking PDFs from data/*.txt  ->  out/IELTS_Speaking_Topic_NNN.pdf + out/meta.json
// usage: node build.js [onlyTopicNumber]
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const ROOT = __dirname, OUT = path.join(ROOT, "out");
fs.mkdirSync(OUT, { recursive: true });
const FONTCSS = fs.readFileSync(path.join(ROOT, "fonts/local.css"), "utf8");
const TIPS = require("./tips.js");

const GROUPS = fs.readFileSync(path.join(ROOT, "groups.txt"), "utf8").trim().split(/\r?\n/).map(l => {
  const [n, icon, en, vi, c1, c2] = l.split("|"); return { n: +n, icon, en, vi, c1, c2 };
});

function parse() {
  const topics = [];
  const files = fs.readdirSync(path.join(ROOT, "data")).filter(f => f.endsWith(".txt")).sort();
  for (const f of files) {
    let t = null;
    for (const raw of fs.readFileSync(path.join(ROOT, "data", f), "utf8").split(/\r?\n/)) {
      const l = raw.trim(); if (!l) continue;
      const pair = s => { const i = s.indexOf(" | "); if (i < 0) throw new Error(f + ": no ' | ' in: " + s); return [s.slice(0, i).trim(), s.slice(i + 3).trim()]; };
      if (l.startsWith("#")) {
        const [n, icon, en, vi, chips] = l.slice(1).split("|");
        t = { n: +n, icon: icon.trim(), en: en.trim(), vi: vi.trim(), chips: chips.split(",").map(s => s.trim()), p1: [], cue: null, bul: [], expl: null, p3: [], v: [], s2: [], q3: 0, s3: [], file: f };
        topics.push(t); continue;
      }
      const k = l.split(" ")[0], rest = l.slice(k.length + 1);
      if (k === "1") t.p1.push(pair(rest));
      else if (k === "2") t.cue = pair(rest);
      else if (k === "-") t.bul.push(pair(rest));
      else if (k === "+") t.expl = pair(rest);
      else if (k === "3") t.p3.push(pair(rest));
      else if (k === "v") { const p = rest.split("|").map(s => s.trim()); if (p.length !== 4) throw new Error(f + " vocab: " + l); t.v.push(p); }
      else if (k === "s2") t.s2.push(pair(rest));
      else if (k === "q3") t.q3 = +rest;
      else if (k === "s3") t.s3.push(pair(rest));
      else throw new Error(f + ": unknown line: " + l);
    }
  }
  return topics;
}

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// {o:..} opener  {l:..} linking  {f:..} filler / time-buyer
const mark = s => esc(s).replace(/\{([olf]):([^}]*)\}/g, (m, k, x) => `<span class="mk mk-${k}">${x}</span>`);
const plain = s => s.replace(/\{([olf]):([^}]*)\}/g, "$2");

function css(g) {
  return FONTCSS + `
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Poppins,"Noto Color Emoji",sans-serif;color:#3b2f4a;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{width:210mm;height:297mm;position:relative;overflow:hidden;padding:14mm 13mm 12mm;background:linear-gradient(160deg,#fff7fb 0%,#fdf2ff 55%,#f3f7ff 100%);page-break-after:always;display:flex;flex-direction:column}
.pg:last-child{page-break-after:auto}
.blob{position:absolute;border-radius:50%;z-index:0}
.b1{width:70mm;height:70mm;right:-22mm;top:-22mm;background:${g.c2};opacity:.55}
.b2{width:45mm;height:45mm;left:-18mm;bottom:-14mm;background:#fde68a;opacity:.45}
.in{zoom:1.38;height:calc((297mm - 26mm)/1.38);display:flex;flex-direction:column;position:relative}
.in>*{position:relative;z-index:1}
.in>.blob{position:absolute;z-index:0}
.hd{display:flex;gap:5mm;align-items:center;margin-bottom:5mm}
.ic{width:21mm;height:21mm;border:2.5px solid ${g.c1};border-radius:6mm;background:#fff;display:flex;align-items:center;justify-content:center;font-size:30px;flex:none;box-shadow:0 2px 0 ${g.c1}33}
.kick{font-size:8.5px;letter-spacing:2.2px;font-weight:700;color:${g.c1};text-transform:uppercase}
.ttl{font-size:21px;font-weight:800;line-height:1.15;color:#2e2340}
.sub{font-size:10px;color:#7a6d88;margin-top:1mm}
.chips{display:flex;gap:2.5mm;margin:0 0 5mm 26mm;flex-wrap:wrap}
.chip{border:1.5px solid ${g.c1};border-radius:20px;padding:1mm 3.5mm;font-size:9.5px;font-weight:600;color:${g.c1};background:#fff}
.part{display:inline-flex;align-items:center;gap:2mm;background:${g.c1};color:#fff;font-weight:700;font-size:10px;border-radius:20px;padding:1.2mm 4mm;margin-bottom:3mm;align-self:flex-start}
.part small{font-weight:500;opacity:.9}
.q{display:flex;gap:4mm;align-items:center;background:#fff;border-radius:4mm;padding:3.6mm 5mm;margin-bottom:3.4mm;box-shadow:0 1px 4px #c9a8d633;border-left:4px solid ${g.c1}}
.num{width:8mm;height:8mm;border-radius:50%;background:${g.c1};color:#fff;font-weight:700;font-size:11px;display:flex;align-items:center;justify-content:center;flex:none}
.en{font-weight:700;font-size:12px;line-height:1.35;color:#2e2340}
.vi{font-style:italic;font-size:9.5px;color:#8a7d98;margin-top:.8mm;line-height:1.35}
.grow{flex:1}
.foot{background:${g.c1};color:#fff;border-radius:4mm;padding:3mm 5mm;font-size:9.5px;font-weight:600;text-align:center;line-height:1.45}
.pn{position:absolute;right:9mm;bottom:5mm;font-size:8px;color:#9b8fa8}
.strip{display:grid;grid-template-columns:1fr 1fr 1fr;gap:3mm;margin:2mm 0 4mm}
.sb{border-radius:3.5mm;padding:2.6mm 3.2mm;font-size:8.6px;line-height:1.45;background:#fff;border:1.5px dashed}
.sb b{display:block;font-size:9px;margin-bottom:.6mm}
.sb.o{border-color:#f472b6}.sb.o b{color:#db2777}
.sb.l{border-color:#60a5fa}.sb.l b{color:#2563eb}
.sb.f{border-color:#34d399}.sb.f b{color:#059669}
.cue{background:#fff;border:2.5px solid ${g.c1};border-radius:5mm;padding:4.2mm 6mm;margin-bottom:3.5mm;box-shadow:4px 4px 0 ${g.c2}}
.cue .en{font-size:14px}
.say{font-size:9.5px;font-weight:700;color:${g.c1};margin:3mm 0 1.5mm;letter-spacing:.5px}
.bl{display:flex;gap:3mm;margin:1.6mm 0;align-items:flex-start}
.bl .d{color:${g.c1};font-weight:800;font-size:12px;line-height:1.2}
.bl .en{font-size:11px;font-weight:600}
.bl .vi{margin-top:.2mm}
.time{display:flex;gap:3mm;margin-bottom:3mm}
.tm{flex:1;background:#fff;border-radius:3.5mm;padding:2.5mm 3mm;text-align:center;font-size:9px;color:#5b4d6b;border:1.5px solid #eadcf2}
.tm b{display:block;font-size:13px;color:${g.c1}}
.map{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto auto;gap:3mm;position:relative;margin-bottom:3mm}
.map .ctr{grid-column:1/3;justify-self:center;background:${g.c1};color:#fff;border-radius:30px;padding:2mm 6mm;font-weight:700;font-size:10px;text-align:center}
.mn{background:#fff;border:1.5px solid ${g.c2};border-radius:3mm;padding:2mm 3mm;font-size:9px}
.mn b{color:${g.c1};font-size:9.5px}
.mn .ln{border-bottom:1px dotted #cdb9d9;height:3.8mm}
.vg{display:grid;grid-template-columns:1fr 1fr;gap:3.4mm}
.vc{background:#fff;border-radius:4mm;padding:3.4mm 4mm;border-top:3px solid ${g.c1};box-shadow:0 1px 4px #c9a8d633}
.vw{font-weight:700;font-size:13px;color:${g.c1};display:inline}
.pos{display:inline-block;background:${g.c2};color:#4a3a5a;font-size:7.5px;font-weight:600;border-radius:10px;padding:.4mm 2mm;margin-left:1.5mm;vertical-align:2px}
.vm{font-weight:600;font-size:10.5px;margin:1.2mm 0 .8mm}
.ve{font-style:italic;font-size:9px;color:#7a6d88;line-height:1.4}
.legend{display:flex;gap:3mm;margin-bottom:3.5mm;font-size:8.6px;flex-wrap:wrap;align-items:center}
.mk{border-radius:2mm;padding:0 1mm;font-weight:700}
.mk-o{background:#fce7f3;color:#be185d}
.mk-l{background:#dbeafe;color:#1d4ed8}
.mk-f{background:#d1fae5;color:#047857}
.sm{background:#fff;border-radius:4mm;overflow:hidden;box-shadow:0 1px 5px #c9a8d644;margin-bottom:3.4mm}
.smh{background:${g.c1};color:#fff;padding:2.6mm 5mm;font-weight:700;font-size:10.5px;line-height:1.35}
.smh small{display:block;font-weight:500;font-style:italic;opacity:.92;font-size:9px}
.st{display:flex;gap:4mm;padding:3mm 5mm;border-top:1px solid #f3e8f7;align-items:flex-start}
.tag{width:21mm;flex:none;border-radius:2.5mm;color:#fff;text-align:center;padding:1.4mm 1mm;font-size:7px;font-weight:700;line-height:1.25}
.tag b{display:block;font-size:12px}
.t1{background:#f472b6}.t2{background:#60a5fa}.t3{background:#34d399}.t4{background:#a78bfa}
.st .en{font-size:10.6px;font-weight:600;line-height:1.5}
.chain{display:flex;align-items:center;justify-content:center;gap:2mm;margin:1mm 0 4mm;font-size:9px;font-weight:700}
.chain span{border-radius:20px;padding:1.4mm 3.5mm;color:#fff}
.chain i{color:#b49ac2;font-style:normal;font-size:12px}
.tipbox{background:#fff;border-radius:4mm;padding:3.4mm 4.5mm;margin-bottom:3.2mm;box-shadow:0 1px 4px #c9a8d633}
.tipbox h4{font-size:11px;color:${g.c1};margin-bottom:1.6mm}
.tipbox .row{display:flex;gap:3mm;font-size:9.6px;line-height:1.45;margin:.9mm 0}
.tipbox .row .e{font-weight:600;flex:1.1}
.tipbox .row .v{font-style:italic;color:#8a7d98;flex:1}
.flow{display:flex;gap:2mm;margin:1mm 0 3mm}
.flow div{flex:1;border-radius:3mm;padding:2.2mm;text-align:center;font-size:8.6px;color:#fff;font-weight:600;line-height:1.35}
.flow div b{display:block;font-size:11px}
.dont{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
.dont div{border-radius:3mm;padding:2.6mm 3.2mm;font-size:9.2px;line-height:1.45}
.dont .x{background:#fee2e2;color:#991b1b}.dont .ok{background:#dcfce7;color:#166534}
.dont b{display:block;margin-bottom:.6mm}
`;
}

const STRIP_SETS = [
  [["Well, to be honest…", "Ừm, nói thật thì…"], ["and what's more…", "và hơn nữa…"], ["Let me think for a second…", "Để mình nghĩ chút…"]],
  [["Actually, I'd say…", "Thật ra mình sẽ nói là…"], ["because / that's why…", "vì / đó là lý do…"], ["That's an interesting question…", "Câu hỏi hay đó…"]],
  [["Oh, definitely!", "Ồ, chắc chắn rồi!"], ["for example / for instance", "ví dụ như"], ["How can I put it…", "Nói sao nhỉ…"]],
  [["Hmm, it depends, but…", "Hmm, còn tuỳ, nhưng…"], ["on the other hand…", "mặt khác…"], ["I've never really thought about it, but…", "Mình chưa từng nghĩ kỹ, nhưng…"]],
  [["To be fair…", "Công bằng mà nói…"], ["as a result / so", "kết quả là / nên"], ["Off the top of my head…", "Nghĩ nhanh thì…"]],
];

function strip(i, g) {
  const s = STRIP_SETS[i % STRIP_SETS.length];
  return `<div class="strip">
<div class="sb o"><b>🌸 Mở đầu</b>${esc(s[0][0])}<br><i>${esc(s[0][1])}</i></div>
<div class="sb l"><b>🔗 Nối ý</b>${esc(s[1][0])}<br><i>${esc(s[1][1])}</i></div>
<div class="sb f"><b>⏳ Câu giờ</b>${esc(s[2][0])}<br><i>${esc(s[2][1])}</i></div></div>`;
}

function head(t, g, kick, title, sub) {
  return `<div class="blob b1"></div><div class="blob b2"></div>
<div class="hd"><div class="ic">${t.icon}</div><div><div class="kick">${esc(kick)}</div><div class="ttl">${esc(title)}</div>${sub ? `<div class="sub">${esc(sub)}</div>` : ""}</div></div>`;
}

function pages(t, g) {
  const P = [], toc = [];
  const ID = `IELTS SPEAKING · TOPIC ${t.n}`;
  // 1. Part 1
  P.push(`${head(t, g, ID + " · PART 1", t.en, t.vi + " · " + g.vi)}
<div class="chips">${t.chips.map(c => `<span class="chip">🔑 ${esc(c)}</span>`).join("")}</div>
<div class="part">PART 1 <small>· Introduction & interview · 4–5 phút</small></div>
${t.p1.map((q, i) => `<div class="q"><div class="num">${i + 1}</div><div><div class="en">${esc(q[0])}</div><div class="vi">${esc(q[1])}</div></div></div>`).join("")}
<div class="grow"></div>
${strip(t.n, g)}
<div class="foot">🗣️ Part 1: trả lời 2–3 câu cho mỗi câu hỏi (khoảng 20–30 giây): Trả lời thẳng → Lý do → Ví dụ nhỏ. Đừng chỉ nói "Yes" hay "No" nha!</div>`);
  toc.push(`Topic ${t.n} · ${t.en} · Part 1`);
  // 2. Part 2 cue card
  P.push(`${head(t, g, ID + " · PART 2 · CUE CARD", "Part 2 · Nói 1–2 phút", t.en)}
<div class="time"><div class="tm"><b>1 phút</b>chuẩn bị, ghi chú</div><div class="tm"><b>1–2 phút</b>nói liền một mạch</div><div class="tm"><b>1–2 câu</b>giám khảo hỏi thêm</div></div>
<div class="cue"><div class="en">${esc(t.cue[0])}</div><div class="vi">${esc(t.cue[1])}</div>
<div class="say">YOU SHOULD SAY · BẠN NÊN NÓI:</div>
${t.bul.map(b => `<div class="bl"><span class="d">•</span><div><div class="en">${esc(b[0])}</div><div class="vi">${esc(b[1])}</div></div></div>`).join("")}
<div class="bl"><span class="d">★</span><div><div class="en">${esc(t.expl[0])}</div><div class="vi">${esc(t.expl[1])}</div></div></div></div>
<div class="part">🧠 SƠ ĐỒ GHI CHÚ 1 PHÚT <small>· chỉ ghi từ khoá, không viết câu</small></div>
<div class="map"><div class="ctr">${esc(plain(t.cue[0]).replace(/^Describe /i, "").replace(/\.$/, ""))}</div>
${[...t.bul.slice(0, 3), t.expl].map((b, i) => `<div class="mn"><b>${["①", "②", "③", "★"][i]} ${esc(b[0].replace(/^and explain /i, "explain ").replace(/^and /i, ""))}</b><div class="ln"></div><div class="ln"></div></div>`).join("")}</div>
<div class="grow"></div>
<div class="foot">⏱ Nói theo thứ tự các gạch đầu dòng. Hết ý thì kể thêm cảm xúc + so sánh trước/bây giờ. Mở đầu gợi ý: "I'd like to talk about…" · "Let me tell you about…"</div>`);
  toc.push(`Part 2 · Cue card`);
  // 3. Part 3
  P.push(`${head(t, g, ID + " · PART 3", "Part 3 · Thảo luận sâu", t.en)}
<div class="part">PART 3 <small>· Discussion · 4–5 phút · nói rộng ra xã hội, không chỉ bản thân</small></div>
${t.p3.map((q, i) => `<div class="q"><div class="num">${i + 1}</div><div><div class="en">${esc(q[0])}</div><div class="vi">${esc(q[1])}</div></div></div>`).join("")}
<div class="chain"><span style="background:#f472b6">① Trả lời thẳng</span><i>➜</i><span style="background:#60a5fa">② Giải thích lý do</span><i>➜</i><span style="background:#34d399">③ Ví dụ thật</span><i>➜</i><span style="background:#a78bfa">④ (Mặt khác…)</span></div>
<div class="grow"></div>
${strip(t.n + 2, g)}
<div class="foot">💡 Part 3 dài hơn Part 1: khoảng 4–6 câu. Dùng "In my view…", "One reason is…", "For instance…", "That said…" để nghe mạch lạc.</div>`);
  toc.push(`Part 3 · Thảo luận`);
  // 4. Vocab
  P.push(`${head(t, g, ID + " · VOCABULARY", "Từ vựng ăn điểm: " + t.en, "Học 8 từ này, rồi dùng ít nhất 3 từ khi trả lời nhé!")}
<div class="vg">${t.v.map(v => `<div class="vc"><div class="vw">${esc(v[0])}</div><span class="pos">${esc(v[1])}</span><div class="vm">${esc(v[2])}</div><div class="ve">“${esc(v[3])}”</div></div>`).join("")}</div>
<div class="grow"></div>
<div class="foot">📝 Mẹo: đọc to cả câu ví dụ, đừng chỉ học từng từ riêng lẻ. Nhớ lâu hơn nhiều!</div>`);
  toc.push(`Từ vựng`);
  // 5. Sample Part 2
  const L = ["Ý 1", "Ý 2", "Ý 3", "Ý ★"];
  const legend = `<div class="legend"><b>Tô màu:</b><span class="mk mk-o">mở đầu</span><span class="mk mk-l">từ nối</span><span class="mk mk-f">câu giờ / nói tự nhiên</span> · nhìn màu để bắt chước nhịp nói</div>`;
  P.push(`${head(t, g, ID + " · SAMPLE ANSWER · PART 2", "Bài nói mẫu Part 2", "Đọc to một lần, rồi thay chuyện của chính bạn vào nhé!")}
${legend}
<div class="sm"><div class="smh">${esc(t.cue[0])}<small>${esc(t.cue[1])}</small></div>
${t.s2.map((s, i) => `<div class="st"><div class="tag t${i + 1}"><b>${["①", "②", "③", "★"][i]}</b>${esc((i < 3 ? t.bul[i] : t.expl)[1].replace(/^và /, ""))}</div><div><div class="en">${mark(s[0])}</div><div class="vi">${esc(s[1])}</div></div></div>`).join("")}</div>
<div class="tipbox"><h4>🧭 Khung kể chuyện Part 2 (nhắc lại nè!)</h4>
<div class="flow"><div style="background:#f472b6"><b>Mở bài</b>I'd like to talk about…</div><div style="background:#60a5fa"><b>Kể</b>It happened when…</div><div style="background:#34d399"><b>Chi tiết</b>What I remember most is…</div><div style="background:#a78bfa"><b>Kết</b>So that's why…</div></div></div>
<div class="grow"></div>
<div class="foot">🎤 Thử lại: nhìn sơ đồ ghi chú, không nhìn bài mẫu, nói đủ 4 ý trong khoảng 1 phút 30 giây.</div>`);
  toc.push(`Bài nói mẫu Part 2`);
  // 6. Sample Part 3
  const q = t.p3[t.q3 - 1];
  P.push(`${head(t, g, ID + " · SAMPLE ANSWER · PART 3", "Trả lời mẫu Part 3 theo 3 bước", "Trả lời thẳng → Lý do → Ví dụ. Nhớ thêm từ nối để nghe mượt!")}
${legend}
<div class="sm"><div class="smh">Câu ${t.q3}: ${esc(q[0])}<small>${esc(q[1])}</small></div>
${t.s3.map((s, i) => `<div class="st"><div class="tag t${i + 1}"><b>${i + 1}</b>${["TRẢ LỜI THẲNG", "GIẢI THÍCH LÝ DO", "VÍ DỤ THẬT", "MẶT KHÁC"][i]}</div><div><div class="en">${mark(s[0])}</div><div class="vi">${esc(s[1])}</div></div></div>`).join("")}</div>
<div class="tipbox"><h4>🔁 Nhắc lại công thức (lần nữa nè!)</h4>
<div class="flow"><div style="background:#f472b6"><b>Mở</b>Well, I think…</div><div style="background:#60a5fa"><b>Vì</b>The main reason is…</div><div style="background:#34d399"><b>Ví dụ</b>For example, in Vietnam…</div><div style="background:#a78bfa"><b>Chốt</b>So overall…</div></div></div>
<div class="grow"></div>
<div class="foot">🎤 Tự luyện: chọn thêm 1 câu Part 3 khác, nói 4–6 câu theo đúng 4 màu ở trên.</div>`);
  toc.push(`Trả lời mẫu Part 3`);
  // 7. Strategy page (rotates through TIPS)
  const tip = TIPS[(t.n - 1) % TIPS.length];
  P.push(`${head(t, g, ID + " · BÍ KÍP NÓI LƯU LOÁT " + ((t.n - 1) % TIPS.length + 1) + "/" + TIPS.length, tip.title, tip.sub)}
${tip.html(t, esc)}
<div class="grow"></div>
<div class="foot">${tip.foot}</div>`);
  toc.push(`Bí kíp: ${tip.title}`);
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css(g)}</style></head><body>${P.map((p, i) => `<div class="pg"><div class="in">${p}</div><div class="pn">IELTS Speaking · Topic ${t.n} · ${i + 1}/${P.length}</div></div>`).join("")}</body></html>`;
  return { html, toc };
}

function check(t) {
  const e = [];
  if (t.p1.length !== 4) e.push("p1=" + t.p1.length);
  if (!t.cue) e.push("cue");
  if (t.bul.length !== 3) e.push("bul=" + t.bul.length);
  if (!t.expl) e.push("expl");
  if (t.p3.length !== 4) e.push("p3=" + t.p3.length);
  if (t.v.length !== 8) e.push("v=" + t.v.length);
  if (t.s2.length !== 4) e.push("s2=" + t.s2.length);
  if (!(t.q3 >= 1 && t.q3 <= 4)) e.push("q3");
  if (t.s3.length !== 3) e.push("s3=" + t.s3.length);
  if (t.chips.length !== 3) e.push("chips");
  const all = [...t.s2, ...t.s3].map(x => x[0]).join(" ");
  for (const k of "olf") if (!new RegExp("\\{" + k + ":").test(all)) e.push("no mark " + k);
  if (/\{[olf]:[^}]*$/.test(all)) e.push("unclosed mark");
  return e;
}

(async () => {
  const only = process.argv[2] ? +process.argv[2] : 0;
  const topics = parse();
  const errs = [];
  const seenT = new Map(), seenQ = new Map();
  for (const t of topics) {
    const e = check(t); if (e.length) errs.push(`Topic ${t.n}: ${e.join(", ")}`);
    if (seenT.has(t.en.toLowerCase())) errs.push(`dup topic ${t.n} vs ${seenT.get(t.en.toLowerCase())}`); seenT.set(t.en.toLowerCase(), t.n);
    for (const q of [...t.p1, t.cue, ...t.p3].filter(Boolean)) { const k = q[0].toLowerCase().replace(/[^a-z ]/g, ""); if (seenQ.has(k)) errs.push(`dup question T${t.n} vs T${seenQ.get(k)}: ${q[0]}`); seenQ.set(k, t.n); }
  }
  const nums = topics.map(t => t.n);
  if (!only) nums.forEach((n, i) => { if (n !== i + 1) errs.push("numbering at " + i + ": " + n); });
  if (errs.length) { console.log(errs.join("\n")); if (!process.env.FORCE) process.exit(1); }
  console.log("topics:", topics.length);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const meta = fs.existsSync(path.join(OUT, "meta.json")) ? JSON.parse(fs.readFileSync(path.join(OUT, "meta.json"))) : {};
  for (const t of topics) {
    if (only && t.n !== only) continue;
    const g = GROUPS[Math.floor((t.n - 1) / 10)];
    const { html, toc } = pages(t, g);
    const hf = path.join(OUT, "t.html"); fs.writeFileSync(hf, html);
    await page.goto("file://" + hf); await page.evaluate(() => document.fonts.ready);
    // overflow check: content must fit each page
    const over = await page.evaluate(() => [...document.querySelectorAll(".pg")].map((p, i) => { const pb = p.getBoundingClientRect().bottom - 30; const m = Math.max(...[...p.querySelector(".in").children].filter(c => !c.classList.contains("blob") && !c.classList.contains("pn")).map(c => c.getBoundingClientRect().bottom)); return m > pb ? i + 1 : 0; }).filter(Boolean));
    const free = await page.evaluate(() => [...document.querySelectorAll(".pg .grow")].map(g => Math.round(g.getBoundingClientRect().height)));
    if (over.length) console.log(`!! Topic ${t.n} overflow pages: ${over}`);
    const fn = `IELTS_Speaking_Topic_${String(t.n).padStart(3, "0")}.pdf`;
    await page.pdf({ path: path.join(OUT, fn), format: "A4", printBackground: true, preferCSSPageSize: true });
    if (process.env.FREE) console.log("free", t.n, free.join(","));
    meta[t.n] = { n: t.n, en: t.en, vi: t.vi, group: g.n, file: fn, toc, pages: toc.length, over };
  }
  fs.writeFileSync(path.join(OUT, "meta.json"), JSON.stringify(meta, null, 1));
  await browser.close();
  console.log("done");
})();
