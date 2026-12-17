/* WordLoop Business Pilot — luồng thanh toán MÔ PHỎNG (không gọi cổng thật, không tiền thật).
   Đơn → yêu cầu thanh toán (mã chuyển khoản) → webhook có chữ ký → xác minh → kích hoạt gói → đối soát.
   Chạy được cả Node (require) lẫn trình duyệt (window.BizPay). Không phụ thuộc thư viện ngoài. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.BizPay = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ---- SHA-256 + HMAC thuần JS (để trình duyệt và Node ra cùng chữ ký, đồng bộ) ----
  function utf8(s) { return unescape(encodeURIComponent(s)).split("").map(function (c) { return c.charCodeAt(0); }); }
  var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  function sha256(bytes) {
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var m = bytes.slice(), l = bytes.length * 8; m.push(0x80);
    while (m.length % 64 !== 56) m.push(0);
    for (var i = 7; i >= 0; i--) m.push(i > 3 ? 0 : (l >>> (i * 8)) & 0xff);
    var w = new Array(64);
    for (var o = 0; o < m.length; o += 64) {
      for (var t = 0; t < 16; t++) w[t] = (m[o + t * 4] << 24) | (m[o + t * 4 + 1] << 16) | (m[o + t * 4 + 2] << 8) | m[o + t * 4 + 3];
      for (t = 16; t < 64; t++) {
        var a0 = w[t - 15], a1 = w[t - 2];
        var s0 = ((a0 >>> 7) | (a0 << 25)) ^ ((a0 >>> 18) | (a0 << 14)) ^ (a0 >>> 3);
        var s1 = ((a1 >>> 17) | (a1 << 15)) ^ ((a1 >>> 19) | (a1 << 13)) ^ (a1 >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var ch = (e & f) ^ (~e & g);
        var T1 = (h + S1 + ch + K[t] + w[t]) | 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var mj = (a & b) ^ (a & c) ^ (b & c);
        var T2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + T1) | 0; d = c; c = b; b = a; a = (T1 + T2) | 0;
      }
      H = [H[0] + a, H[1] + b, H[2] + c, H[3] + d, H[4] + e, H[5] + f, H[6] + g, H[7] + h].map(function (x) { return x | 0; });
    }
    var out = []; H.forEach(function (x) { for (var i = 3; i >= 0; i--) out.push((x >>> (i * 8)) & 0xff); });
    return out;
  }
  function hmacHex(key, msg) {
    var k = utf8(key); if (k.length > 64) k = sha256(k);
    while (k.length < 64) k.push(0);
    var ip = k.map(function (x) { return x ^ 0x36; }), op = k.map(function (x) { return x ^ 0x5c; });
    var inner = sha256(ip.concat(utf8(msg)));
    return sha256(op.concat(inner)).map(function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
  }
  // Kiểu PayOS: ký trên chuỗi "khoá=giá trị" sắp xếp theo khoá, nối bằng &.
  // Theo docs payOS (2026-12-07): null/undefined/"null"/"undefined" → ""; object/mảng → JSON.stringify với khoá đã sắp xếp.
  // CẢNH BÁO: tên trường của payOS (orderCode, reference, code…) khác mô phỏng — phải thử bằng payload sandbox thật trước khi dùng.
  function sortDeep(v) { if (Array.isArray(v)) return v.map(sortDeep); if (v && typeof v === "object") { var o = {}; Object.keys(v).sort().forEach(function (k) { o[k] = sortDeep(v[k]); }); return o; } return v; }
  function val(v) { if (v === null || v === undefined || v === "null" || v === "undefined") return ""; if (typeof v === "object") return JSON.stringify(sortDeep(v)); return String(v); }
  function canonical(data) { return Object.keys(data).sort().map(function (k) { return k + "=" + val(data[k]); }).join("&"); }
  function checkSecret(secret) { if (typeof secret !== "string" || secret.length < 16) throw err("CONFIG_ERROR", "Thiếu secret webhook (≥16 ký tự)"); }
  function sign(data, secret) { checkSecret(secret); return hmacHex(secret, canonical(data)); }
  function safeEq(a, b) { if (typeof b === "string") b = b.toLowerCase(); if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false; var r = 0; for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }

  // ---- Gói (giá là GIẢ THUYẾT, xem README §Chiến lược 2026-10-02) ----
  var PLANS = {
    host_month: { id: "host_month", name: "Host Pro (tháng)", price: 99000, days: 30, role: "host" },
    host_year: { id: "host_year", name: "Host Pro (năm)", price: 790000, days: 365, role: "host" },
    learner_month: { id: "learner_month", name: "Học viên Pro (tháng)", price: 49000, days: 30, role: "learner" },
    center_year: { id: "center_year", name: "Trung tâm (năm)", price: 2900000, days: 365, role: "center" }
  };
  var PAY_TTL_MS = 15 * 60 * 1000, DAY = 86400000;

  function createStore() { return { seq: 0, orders: {}, byRef: {}, members: {}, seenTxn: {}, ledger: [], audit: [], review: [] }; }
  function log(st, now, actor, action, detail) { st.audit.push({ at: now, actor: actor, action: action, detail: detail || null }); }
  function err(code, msg) { var e = new Error(msg || code); e.code = code; return e; }

  function createOrder(st, o) {
    var plan = PLANS[o.planId]; if (!plan) throw err("BAD_PLAN");
    if (!o.customerId) throw err("NO_CUSTOMER");
    var id = "ORD" + (++st.seq).toString().padStart(5, "0");
    var ref = "WL" + id.slice(3) + (o.salt || Math.random().toString(36).slice(2, 6)).toString().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3);
    var ord = { id: id, ref: ref, customerId: o.customerId, planId: plan.id, amount: plan.price, status: "created", createdAt: o.now, expiresAt: null, paidAt: null, txn: null, history: [{ at: o.now, s: "created" }] };
    st.orders[id] = ord; st.byRef[ref] = id; log(st, o.now, o.customerId, "order.create", id);
    return ord;
  }
  function setStatus(ord, s, now, note) { ord.status = s; ord.history.push({ at: now, s: s, note: note || null }); }

  // Yêu cầu thanh toán: nội dung VietQR mô phỏng (mã ngân hàng/STK là GIẢ).
  function requestPayment(st, orderId, now) {
    var ord = st.orders[orderId]; if (!ord) throw err("UNKNOWN_ORDER");
    if (["created", "expired_unpaid", "failed"].indexOf(ord.status) < 0) throw err("BAD_STATE", "Đơn đang " + ord.status);
    ord.expiresAt = now + PAY_TTL_MS; setStatus(ord, "pending", now);
    return { orderId: ord.id, amount: ord.amount, memo: ord.ref, bank: "SIMBANK", account: "0000-SIMULATED", expiresAt: ord.expiresAt };
  }

  // Webhook cổng thanh toán. Trả {ok, code}. KHÔNG bao giờ kích hoạt khi chữ ký sai / sai tiền / trùng.
  function handleWebhook(st, body, signature, secret, now) {
    if (!body || typeof body !== "object" || !body.data) return { ok: false, code: "BAD_PAYLOAD" };
    try { checkSecret(secret); } catch (e) { log(st, now, "system", "webhook.config_error", null); return { ok: false, code: "CONFIG_ERROR" }; }
    if (!safeEq(sign(body.data, secret), signature)) { log(st, now, "gateway", "webhook.reject", "BAD_SIGNATURE"); return { ok: false, code: "BAD_SIGNATURE" }; }
    var d = body.data;
    if (!d.txnId) return { ok: false, code: "BAD_PAYLOAD" };
    // Khoá chống trùng = txnId + trạng thái: cùng giao dịch báo FAILED rồi PAID vẫn xử lý lần PAID.
    var seenKey = d.txnId + ":" + d.status;
    if (st.seenTxn[seenKey]) { log(st, now, "gateway", "webhook.duplicate", d.txnId); return { ok: true, code: "DUPLICATE" }; }
    st.seenTxn[seenKey] = now;
    var ord = st.orders[st.byRef[d.ref]];
    if (!ord) { st.review.push({ at: now, txnId: d.txnId, reason: "UNKNOWN_ORDER", data: d }); if (d.status === "PAID") st.ledger.push({ at: now, txnId: d.txnId, orderId: null, amount: Number(d.amount), kind: "unmatched" }); return { ok: false, code: "UNKNOWN_ORDER" }; }
    if (d.status !== "PAID") { if (ord.status === "pending") setStatus(ord, "failed", now, d.status); log(st, now, "gateway", "payment.failed", ord.id); return { ok: true, code: "FAILED_RECORDED" }; }
    var amt = Number(d.amount);
    st.ledger.push({ at: now, txnId: d.txnId, orderId: ord.id, amount: amt, kind: "payment" });
    if (ord.status === "activated" || ord.status === "paid") { st.review.push({ at: now, txnId: d.txnId, orderId: ord.id, reason: "ALREADY_PAID", amount: amt }); return { ok: false, code: "ALREADY_PAID" }; }
    if (ord.status === "created") { setStatus(ord, "review", now, "no payment request"); st.review.push({ at: now, txnId: d.txnId, orderId: ord.id, reason: "NO_PAYMENT_REQUEST", amount: amt }); return { ok: false, code: "NO_PAYMENT_REQUEST" }; }
    if (ord.status === "review") { st.review.push({ at: now, txnId: d.txnId, orderId: ord.id, reason: "PAYMENT_ON_REVIEW", amount: amt }); return { ok: false, code: "PAYMENT_ON_REVIEW" }; }
    if (ord.status === "refunded" || ord.status === "cancelled") { st.review.push({ at: now, txnId: d.txnId, orderId: ord.id, reason: "ORDER_CLOSED", amount: amt }); return { ok: false, code: "ORDER_CLOSED" }; }
    if (amt !== ord.amount) { setStatus(ord, "review", now, "amount " + amt); st.review.push({ at: now, txnId: d.txnId, orderId: ord.id, reason: "AMOUNT_MISMATCH", amount: amt, expected: ord.amount }); return { ok: false, code: "AMOUNT_MISMATCH" }; }
    if (ord.expiresAt && now > ord.expiresAt) { setStatus(ord, "review", now, "late"); st.review.push({ at: now, txnId: d.txnId, orderId: ord.id, reason: "LATE_PAYMENT", amount: amt }); return { ok: false, code: "LATE_PAYMENT" }; }
    ord.paidAt = now; ord.txn = d.txnId; setStatus(ord, "paid", now);
    activate(st, ord, now, "gateway");
    return { ok: true, code: "ACTIVATED", member: st.members[ord.customerId] };
  }

  function activate(st, ord, now, actor) {
    var plan = PLANS[ord.planId], m = st.members[ord.customerId] || { customerId: ord.customerId, plan: null, status: "none", expiresAt: 0, orders: [] };
    var base = m.status === "active" && m.expiresAt > now ? m.expiresAt : now;
    m.plan = plan.id; m.status = "active"; m.expiresAt = base + plan.days * DAY; m.orders.push(ord.id);
    st.members[ord.customerId] = m; setStatus(ord, "activated", now, actor);
    log(st, now, actor, "member.activate", ord.customerId + "→" + new Date(m.expiresAt).toISOString().slice(0, 10));
  }

  // Kích hoạt tay (vd khách chuyển khoản đúng nhưng trễ): CHỈ owner, bắt buộc lý do, ghi audit.
  function manualActivate(st, orderId, actor, reason, now) {
    var ord = st.orders[orderId]; if (!ord) throw err("UNKNOWN_ORDER");
    if (!actor || actor.role !== "owner") { log(st, now, actor && actor.id, "member.activate.denied", orderId); throw err("FORBIDDEN"); }
    if (!reason || reason.length < 5) throw err("REASON_REQUIRED");
    if (ord.status !== "review") throw err("BAD_STATE", "Chỉ kích hoạt tay đơn đang chờ xem xét (review)");
    var paid = st.ledger.filter(function (l) { return l.orderId === orderId && l.kind === "payment"; }).reduce(function (s, l) { return s + l.amount; }, 0);
    if (paid < ord.amount) throw err("UNDERPAID", "Mới nhận " + paid + "/" + ord.amount);
    ord.paidAt = now; setStatus(ord, "paid", now, "manual: " + reason); activate(st, ord, now, actor.id);
    return st.members[ord.customerId];
  }

  // Hoàn tiền. Mặc định hoàn TOÀN BỘ số dư của đơn và thu hồi gói (lần đầu).
  // opts.amount: hoàn MỘT PHẦN (vd khoản chuyển trùng/dư) — giữ nguyên gói. Tiền tới sau khi đã hoàn vẫn hoàn được (số dư > 0).
  function refund(st, orderId, actor, reason, now, opts) {
    var ord = st.orders[orderId]; if (!ord) throw err("UNKNOWN_ORDER");
    if (!actor || actor.role !== "owner") throw err("FORBIDDEN");
    var bal = st.ledger.filter(function (l) { return l.orderId === orderId; }).reduce(function (s, l) { return s + l.amount; }, 0);
    if (bal <= 0) { if (ord.status === "refunded") return { ok: true, code: "ALREADY_REFUNDED" }; throw err("NOTHING_TO_REFUND"); }
    var partial = opts && opts.amount != null;
    var amt = partial ? Number(opts.amount) : bal;
    if (!(amt > 0) || amt > bal) throw err("BAD_AMOUNT", "Số dư có thể hoàn: " + bal);
    var n = st.ledger.filter(function (l) { return l.orderId === orderId && l.kind === "refund"; }).length + 1;
    st.ledger.push({ at: now, txnId: "RF-" + ord.id + "-" + n, orderId: ord.id, amount: -amt, kind: "refund" });
    if (!partial && ord.status !== "refunded") {
      var m = st.members[ord.customerId];
      if (ord.status === "activated" && m) { m.expiresAt -= PLANS[ord.planId].days * DAY; if (m.expiresAt <= now) m.status = "refunded"; }
      setStatus(ord, "refunded", now, reason);
    }
    log(st, now, actor.id, partial ? "order.refund.partial" : "order.refund", ord.id + " " + amt);
    return { ok: true, code: partial ? "PARTIAL_REFUNDED" : "REFUNDED", amount: amt };
  }

  // Việc định kỳ: hết hạn đơn chưa trả, hết hạn gói, danh sách nhắc gia hạn (7 ngày).
  function tick(st, now) {
    var out = { expiredOrders: [], expiredMembers: [], remind: [] };
    Object.values(st.orders).forEach(function (o) { if (o.status === "pending" && o.expiresAt && now > o.expiresAt) { setStatus(o, "expired_unpaid", now); out.expiredOrders.push(o.id); } });
    Object.values(st.members).forEach(function (m) {
      if (m.status === "active" && m.expiresAt <= now) { m.status = "expired"; out.expiredMembers.push(m.customerId); log(st, now, "system", "member.expire", m.customerId); }
      else if (m.status === "active" && m.expiresAt - now <= 7 * DAY) out.remind.push({ customerId: m.customerId, daysLeft: Math.ceil((m.expiresAt - now) / DAY) });
    });
    return out;
  }

  // Đối soát với sao kê ngân hàng [{txnId, amount}].
  function reconcile(st, statement) {
    var led = {}; st.ledger.forEach(function (l) { led[l.txnId] = l; }); // gồm cả bút toán hoàn tiền (sao kê phải có dòng âm tương ứng)
    var bank = {}; statement.forEach(function (s) { bank[s.txnId] = s; });
    var r = { matched: [], missingInLedger: [], missingInBank: [], amountDiff: [], unmatchedOrders: [] };
    Object.keys(bank).forEach(function (t) { if (!led[t]) r.missingInLedger.push(t); else if (Number(led[t].amount) !== Number(bank[t].amount)) r.amountDiff.push(t); else r.matched.push(t); });
    Object.keys(led).forEach(function (t) { if (!bank[t]) r.missingInBank.push(t); if (led[t].orderId === null) r.unmatchedOrders.push(t); });
    r.ok = !r.missingInLedger.length && !r.missingInBank.length && !r.amountDiff.length && !r.unmatchedOrders.length;
    return r;
  }

  // Quyền theo gói (entitlements). Hết hạn / hoàn tiền → tự về FREE. Số là GIẢ THUYẾT sản phẩm, chờ phỏng vấn.
  var FREE = { tier: "free", rooms: 1, maxPlayers: 20, aiPerDay: 3, history: false, plazaLink: false, customRules: false, reports: false };
  var TIERS = {
    host: { tier: "host", rooms: 3, maxPlayers: 60, aiPerDay: 30, history: true, plazaLink: true, customRules: true, reports: false },
    center: { tier: "center", rooms: 20, maxPlayers: 200, aiPerDay: 100, history: true, plazaLink: true, customRules: true, reports: true },
    learner: { tier: "learner", rooms: 0, maxPlayers: 20, aiPerDay: 10, history: true, plazaLink: false, customRules: false, reports: false }
  };
  function entitlements(st, customerId, now) {
    var m = st.members[customerId];
    if (!m || m.status !== "active" || m.expiresAt <= now) return Object.assign({ active: false, expiresAt: m ? m.expiresAt : null }, FREE);
    return Object.assign({ active: true, plan: m.plan, expiresAt: m.expiresAt }, TIERS[PLANS[m.plan].role]);
  }

  function isActive(st, customerId, now) { var m = st.members[customerId]; return !!m && m.status === "active" && m.expiresAt > now; }

  return { PLANS: PLANS, PAY_TTL_MS: PAY_TTL_MS, DAY: DAY, sha256Hex: function (s) { return sha256(utf8(s)).map(function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }, hmacHex: hmacHex, sign: sign, createStore: createStore, createOrder: createOrder, requestPayment: requestPayment, handleWebhook: handleWebhook, manualActivate: manualActivate, refund: refund, tick: tick, reconcile: reconcile, isActive: isActive, entitlements: entitlements, FREE: FREE, TIERS: TIERS };
});
