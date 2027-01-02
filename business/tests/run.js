// Chạy: node business/tests/run.js  — in PASS/FAIL từng ca, thoát mã 1 nếu có ca FAIL.
const assert = require("assert");
const crypto = require("crypto");
const P = require("../lib/payment.js");
const E = require("../lib/economics.js");
const C = require("../lib/crm.js");
let pass = 0, fail = 0; const out = [];
function t(name, fn) { try { fn(); pass++; out.push("PASS " + name); } catch (e) { fail++; out.push("FAIL " + name + " :: " + (e.code || "") + " " + e.message); } }
const SECRET = "sim-secret-not-real";
const T0 = Date.UTC(2026, 11, 7, 3, 0, 0);
const OWNER = { id: "TJ", role: "owner" }, STAFF = { id: "helper", role: "staff" };
function hook(st, data, now, secret) { return P.handleWebhook(st, { data }, P.sign(data, secret || SECRET), SECRET, now); }
function newPaid(st, cust, plan, now) { const o = P.createOrder(st, { customerId: cust, planId: plan || "host_month", now }); P.requestPayment(st, o.id, now); return o; }

// --- Mật mã: SHA-256/HMAC thuần JS phải khớp Node crypto ---
t("sha256 khớp Node crypto (chuỗi tiếng Việt + rỗng + 1000 ký tự)", () => {
  for (const s of ["", "abc", "Thanh toán WordLoop ✓", "x".repeat(1000)]) assert.strictEqual(P.sha256Hex(s), crypto.createHash("sha256").update(s, "utf8").digest("hex"));
});
t("HMAC khớp Node crypto (khoá dài > 64 byte)", () => {
  for (const k of [SECRET, "k".repeat(100)]) assert.strictEqual(P.hmacHex(k, "amount=99000&ref=WL1"), crypto.createHmac("sha256", k).update("amount=99000&ref=WL1").digest("hex"));
});

// --- Luồng chuẩn ---
t("Đơn → yêu cầu → webhook đúng → kích hoạt 30 ngày", () => {
  const st = P.createStore(); const o = newPaid(st, "c1", "host_month", T0);
  assert.strictEqual(st.orders[o.id].status, "pending");
  const r = hook(st, { txnId: "TX1", ref: o.ref, amount: 99000, status: "PAID" }, T0 + 60000);
  assert.strictEqual(r.code, "ACTIVATED"); assert.strictEqual(st.orders[o.id].status, "activated");
  assert.ok(P.isActive(st, "c1", T0 + 29 * P.DAY)); assert.ok(!P.isActive(st, "c1", T0 + 31 * P.DAY));
});
t("Gia hạn khi còn hạn: cộng dồn từ ngày hết hạn cũ", () => {
  const st = P.createStore(); const a = newPaid(st, "c1", "host_month", T0); hook(st, { txnId: "A", ref: a.ref, amount: 99000, status: "PAID" }, T0);
  const b = newPaid(st, "c1", "host_month", T0 + 10 * P.DAY); hook(st, { txnId: "B", ref: b.ref, amount: 99000, status: "PAID" }, T0 + 10 * P.DAY);
  assert.strictEqual(st.members.c1.expiresAt, T0 + 60 * P.DAY);
});
// --- Ca lỗi bắt buộc ---
t("Chữ ký sai → từ chối, KHÔNG kích hoạt", () => {
  const st = P.createStore(); const o = newPaid(st, "c1", null, T0);
  const r = hook(st, { txnId: "X", ref: o.ref, amount: 99000, status: "PAID" }, T0, "attacker-key-long-enough-0");
  assert.strictEqual(r.code, "BAD_SIGNATURE"); assert.ok(!P.isActive(st, "c1", T0 + 1));
  assert.strictEqual(st.ledger.length, 0);
});
t("Sửa số tiền sau khi ký → chữ ký sai", () => {
  const st = P.createStore(); const o = newPaid(st, "c1", null, T0);
  const data = { txnId: "X", ref: o.ref, amount: 1000, status: "PAID" }; const sig = P.sign(data, SECRET); data.amount = 99000;
  assert.strictEqual(P.handleWebhook(st, { data }, sig, SECRET, T0).code, "BAD_SIGNATURE");
});
t("Webhook trùng (gửi lại 3 lần) → chỉ 1 bút toán, hạn không cộng thêm", () => {
  const st = P.createStore(); const o = newPaid(st, "c1", null, T0); const d = { txnId: "TX9", ref: o.ref, amount: 99000, status: "PAID" };
  assert.strictEqual(hook(st, d, T0).code, "ACTIVATED"); assert.strictEqual(hook(st, d, T0 + 5).code, "DUPLICATE"); assert.strictEqual(hook(st, d, T0 + 9).code, "DUPLICATE");
  assert.strictEqual(st.ledger.length, 1); assert.strictEqual(st.members.c1.expiresAt, T0 + 30 * P.DAY);
});
t("Thanh toán thất bại → đơn failed, không kích hoạt", () => {
  const st = P.createStore(); const o = newPaid(st, "c1", null, T0);
  assert.strictEqual(hook(st, { txnId: "F1", ref: o.ref, amount: 99000, status: "CANCELLED" }, T0).code, "FAILED_RECORDED");
  assert.strictEqual(st.orders[o.id].status, "failed"); assert.ok(!P.isActive(st, "c1", T0 + 1));
});
t("Chuyển thiếu tiền → review, không kích hoạt; kích hoạt tay bị chặn vì thiếu", () => {
  const st = P.createStore(); const o = newPaid(st, "c1", null, T0);
  assert.strictEqual(hook(st, { txnId: "U1", ref: o.ref, amount: 9900, status: "PAID" }, T0).code, "AMOUNT_MISMATCH");
  assert.strictEqual(st.orders[o.id].status, "review"); assert.ok(!P.isActive(st, "c1", T0 + 1));
  assert.throws(() => P.manualActivate(st, o.id, OWNER, "khách nói đã chuyển", T0), e => e.code === "UNDERPAID");
});
t("Chuyển dư tiền → review (không tự kích hoạt), chủ duyệt tay được", () => {
  const st = P.createStore(); const o = newPaid(st, "c1", null, T0);
  assert.strictEqual(hook(st, { txnId: "O1", ref: o.ref, amount: 100000, status: "PAID" }, T0).code, "AMOUNT_MISMATCH");
  P.manualActivate(st, o.id, OWNER, "dư 1.000đ, đồng ý kích hoạt", T0 + 1); assert.ok(P.isActive(st, "c1", T0 + 2));
});
t("Kích hoạt trái phép (staff / không lý do / đơn chưa trả) → bị chặn + ghi audit", () => {
  const st = P.createStore(); const o = newPaid(st, "c1", null, T0);
  hook(st, { txnId: "L1", ref: o.ref, amount: 99000, status: "PAID" }, T0 + P.PAY_TTL_MS + 1); // trễ → review
  assert.throws(() => P.manualActivate(st, o.id, STAFF, "lý do dài dài", T0), e => e.code === "FORBIDDEN");
  assert.ok(st.audit.some(a => a.action === "member.activate.denied"));
  assert.throws(() => P.manualActivate(st, o.id, OWNER, "", T0), e => e.code === "REASON_REQUIRED");
  const o2 = newPaid(st, "c2", null, T0);
  assert.throws(() => P.manualActivate(st, o2.id, OWNER, "chưa trả mà kích", T0), e => e.code === "BAD_STATE");
  assert.ok(!P.isActive(st, "c2", T0 + 1));
});
t("Trả sau khi yêu cầu hết hạn 15 phút → LATE_PAYMENT, chủ duyệt tay", () => {
  const st = P.createStore(); const o = newPaid(st, "c1", null, T0);
  assert.deepStrictEqual(P.tick(st, T0 + P.PAY_TTL_MS + 1).expiredOrders, [o.id]);
  // đơn expired_unpaid → webhook tới: trạng thái không phải pending nên vẫn vào review qua nhánh hết hạn
  const r = hook(st, { txnId: "L2", ref: o.ref, amount: 99000, status: "PAID" }, T0 + P.PAY_TTL_MS + 5);
  assert.strictEqual(r.code, "LATE_PAYMENT"); assert.ok(!P.isActive(st, "c1", T0 + P.PAY_TTL_MS + 6));
  P.manualActivate(st, o.id, OWNER, "khách chuyển trễ 1 phút", T0 + P.PAY_TTL_MS + 10); assert.ok(P.isActive(st, "c1", T0 + P.DAY));
});
t("Tiền tới cho mã không tồn tại → vào hàng chờ xem xét, đối soát báo unmatched", () => {
  const st = P.createStore(); assert.strictEqual(hook(st, { txnId: "Z", ref: "WLNOPE", amount: 99000, status: "PAID" }, T0).code, "UNKNOWN_ORDER");
  assert.strictEqual(st.review[0].reason, "UNKNOWN_ORDER"); assert.deepStrictEqual(P.reconcile(st, [{ txnId: "Z", amount: 99000 }]).unmatchedOrders, ["Z"]);
});
t("Trả lần 2 cho đơn đã kích hoạt (mã giao dịch khác) → ALREADY_PAID, không cộng hạn", () => {
  const st = P.createStore(); const o = newPaid(st, "c1", null, T0);
  hook(st, { txnId: "A1", ref: o.ref, amount: 99000, status: "PAID" }, T0);
  assert.strictEqual(hook(st, { txnId: "A2", ref: o.ref, amount: 99000, status: "PAID" }, T0 + 1).code, "ALREADY_PAID");
  assert.strictEqual(st.members.c1.expiresAt, T0 + 30 * P.DAY);
});
t("Hoàn tiền: chỉ owner; thu hồi gói; bút toán âm; hoàn 2 lần không trừ 2 lần", () => {
  const st = P.createStore(); const o = newPaid(st, "c1", null, T0); hook(st, { txnId: "R1", ref: o.ref, amount: 99000, status: "PAID" }, T0);
  assert.throws(() => P.refund(st, o.id, STAFF, "x", T0 + 1), e => e.code === "FORBIDDEN");
  assert.strictEqual(P.refund(st, o.id, OWNER, "khách đổi ý trong 7 ngày", T0 + P.DAY).amount, 99000);
  assert.ok(!P.isActive(st, "c1", T0 + P.DAY + 1)); assert.strictEqual(P.refund(st, o.id, OWNER, "lần 2", T0 + P.DAY).code, "ALREADY_REFUNDED");
  assert.strictEqual(st.ledger.reduce((s, l) => s + l.amount, 0), 0);
  assert.strictEqual(hook(st, { txnId: "R2", ref: o.ref, amount: 99000, status: "PAID" }, T0 + 2 * P.DAY).code, "ORDER_CLOSED");
});
t("Hết hạn gói + nhắc gia hạn 7 ngày trước", () => {
  const st = P.createStore(); const o = newPaid(st, "c1", null, T0); hook(st, { txnId: "E1", ref: o.ref, amount: 99000, status: "PAID" }, T0);
  assert.strictEqual(P.tick(st, T0 + 25 * P.DAY).remind[0].daysLeft, 5);
  assert.deepStrictEqual(P.tick(st, T0 + 30 * P.DAY).expiredMembers, ["c1"]); assert.strictEqual(st.members.c1.status, "expired");
});
t("Đối soát: khớp / thiếu trong sổ / thiếu ở ngân hàng / lệch tiền", () => {
  const st = P.createStore(); const a = newPaid(st, "c1", null, T0), b = newPaid(st, "c2", null, T0);
  hook(st, { txnId: "K1", ref: a.ref, amount: 99000, status: "PAID" }, T0); hook(st, { txnId: "K2", ref: b.ref, amount: 99000, status: "PAID" }, T0);
  const r = P.reconcile(st, [{ txnId: "K1", amount: 99000 }, { txnId: "K2", amount: 98000 }, { txnId: "K3", amount: 5000 }]);
  assert.deepStrictEqual([r.matched, r.amountDiff, r.missingInLedger, r.missingInBank, r.ok], [["K1"], ["K2"], ["K3"], [], false]);
  assert.ok(P.reconcile(st, [{ txnId: "K1", amount: 99000 }, { txnId: "K2", amount: 99000 }]).ok);
});
t("Payload rác / thiếu txnId → BAD_PAYLOAD", () => {
  const st = P.createStore(); assert.strictEqual(P.handleWebhook(st, null, "", SECRET, T0).code, "BAD_PAYLOAD");
  const d = { ref: "x", amount: 1, status: "PAID" }; assert.strictEqual(P.handleWebhook(st, { data: d }, P.sign(d, SECRET), SECRET, T0).code, "BAD_PAYLOAD");
});

// --- Hồi quy theo AUDIT.md (F1, F3–F9) ---
t("F1: secret rỗng/undefined/ngắn → CONFIG_ERROR, không bao giờ kích hoạt", () => {
  for (const bad of [undefined, "", "short"]) {
    const st = P.createStore(); const o = newPaid(st, "c1", null, T0); const data = { txnId: "X", ref: o.ref, amount: 99000, status: "PAID" };
    const r = P.handleWebhook(st, { data }, P.hmacHex(String(bad), "x"), bad, T0); assert.strictEqual(r.code, "CONFIG_ERROR"); assert.ok(!P.isActive(st, "c1", T0 + 1));
  }
  assert.throws(() => P.sign({ a: 1 }, ""), e => e.code === "CONFIG_ERROR");
});
t("F3: chuẩn hoá kiểu payOS — null/'null'/'undefined' → rỗng, object lồng không trùng chữ ký, chữ ký hoa/thường đều nhận", () => {
  assert.strictEqual(P.sign({ a: null, b: "null", c: "undefined", d: undefined }, SECRET), P.sign({ a: "", b: "", c: "", d: "" }, SECRET));
  assert.notStrictEqual(P.sign({ a: { x: 1 } }, SECRET), P.sign({ a: { y: 2 } }, SECRET));
  assert.notStrictEqual(P.sign({ a: [1, 2] }, SECRET), P.sign({ a: "1,2" }, SECRET));
  assert.strictEqual(P.sign({ a: { y: 2, x: 1 } }, SECRET), P.sign({ a: { x: 1, y: 2 } }, SECRET));
  const st = P.createStore(); const o = newPaid(st, "c1", null, T0); const d = { txnId: "U", ref: o.ref, amount: 99000, status: "PAID" };
  assert.strictEqual(P.handleWebhook(st, { data: d }, P.sign(d, SECRET).toUpperCase(), SECRET, T0).code, "ACTIVATED");
});
t("F4: đơn đang review (đã chuyển thiếu) nhận thêm tiền → vẫn review, không tự kích hoạt; owner kích hoạt tay rồi hoàn phần dư", () => {
  const st = P.createStore(); const o = newPaid(st, "c1", null, T0);
  hook(st, { txnId: "P1", ref: o.ref, amount: 9900, status: "PAID" }, T0);
  assert.strictEqual(hook(st, { txnId: "P2", ref: o.ref, amount: 99000, status: "PAID" }, T0 + 1).code, "PAYMENT_ON_REVIEW");
  assert.ok(!P.isActive(st, "c1", T0 + 2));
  P.manualActivate(st, o.id, OWNER, "đã nhận đủ qua 2 lần chuyển", T0 + 3); assert.ok(P.isActive(st, "c1", T0 + 4));
  assert.strictEqual(P.refund(st, o.id, OWNER, "hoàn phần dư", T0 + 5, { amount: 9900 }).code, "PARTIAL_REFUNDED");
  assert.ok(P.isActive(st, "c1", T0 + 6)); assert.throws(() => P.refund(st, o.id, OWNER, "quá số dư", T0, { amount: 999999 }), e => e.code === "BAD_AMOUNT");
});
t("F5: đơn chưa yêu cầu thanh toán (không có hạn) bị trả tiền → review, không kích hoạt; mã CK có phần ngẫu nhiên", () => {
  const st = P.createStore(); const o = P.createOrder(st, { customerId: "c1", planId: "host_month", now: T0 });
  assert.strictEqual(hook(st, { txnId: "N1", ref: o.ref, amount: 99000, status: "PAID" }, T0 + 90 * P.DAY).code, "NO_PAYMENT_REQUEST");
  assert.ok(!P.isActive(st, "c1", T0 + 90 * P.DAY + 1));
  const o2 = P.createOrder(st, { customerId: "c2", planId: "host_month", now: T0 }); assert.ok(o2.ref.length > 7);
});
t("F6: tiền tới sau khi đã hoàn → ORDER_CLOSED, vẫn hoàn được số dư; trả trùng hoàn một phần không mất gói", () => {
  const st = P.createStore(); const o = newPaid(st, "c1", null, T0); hook(st, { txnId: "H1", ref: o.ref, amount: 99000, status: "PAID" }, T0);
  P.refund(st, o.id, OWNER, "hoàn", T0 + 1);
  assert.strictEqual(hook(st, { txnId: "H2", ref: o.ref, amount: 99000, status: "PAID" }, T0 + 2).code, "ORDER_CLOSED");
  assert.strictEqual(P.refund(st, o.id, OWNER, "hoàn khoản tới sau", T0 + 3).amount, 99000);
  assert.strictEqual(st.ledger.filter(l => l.orderId === o.id).reduce((s, l) => s + l.amount, 0), 0);
  const st2 = P.createStore(); const a = newPaid(st2, "c2", null, T0); hook(st2, { txnId: "D1", ref: a.ref, amount: 99000, status: "PAID" }, T0); hook(st2, { txnId: "D2", ref: a.ref, amount: 99000, status: "PAID" }, T0);
  P.refund(st2, a.id, OWNER, "trả trùng", T0 + 1, { amount: 99000 }); assert.ok(P.isActive(st2, "c2", T0 + 2));
});
t("F8: cùng txnId báo FAILED rồi PAID → lần PAID vẫn được xử lý", () => {
  const st = P.createStore(); const o = newPaid(st, "c1", null, T0);
  hook(st, { txnId: "S1", ref: o.ref, amount: 99000, status: "CANCELLED" }, T0);
  assert.strictEqual(st.orders[o.id].status, "failed"); P.requestPayment(st, o.id, T0 + 1);
  assert.strictEqual(hook(st, { txnId: "S1", ref: o.ref, amount: 99000, status: "PAID" }, T0 + 2).code, "ACTIVATED");
});
t("F9: đối soát bắt được khoản hoàn đã ghi sổ mà sao kê chưa có", () => {
  const st = P.createStore(); const o = newPaid(st, "c1", null, T0); hook(st, { txnId: "Q1", ref: o.ref, amount: 99000, status: "PAID" }, T0);
  P.refund(st, o.id, OWNER, "hoàn", T0 + 1); const rf = st.ledger.find(l => l.kind === "refund").txnId;
  assert.deepStrictEqual(P.reconcile(st, [{ txnId: "Q1", amount: 99000 }]).missingInBank, [rf]);
  assert.ok(P.reconcile(st, [{ txnId: "Q1", amount: 99000 }, { txnId: rf, amount: -99000 }]).ok);
});

t("Quyền theo gói: FREE → Host Pro khi trả → về FREE khi hết hạn / hoàn tiền", () => {
  const st = P.createStore(); assert.strictEqual(P.entitlements(st, "c1", T0).maxPlayers, 20);
  const o = newPaid(st, "c1", "host_month", T0); hook(st, { txnId: "E1", ref: o.ref, amount: 99000, status: "PAID" }, T0);
  const e = P.entitlements(st, "c1", T0 + 1); assert.ok(e.active && e.plazaLink && e.maxPlayers === 60);
  assert.strictEqual(P.entitlements(st, "c1", T0 + 31 * P.DAY).tier, "free");
  P.refund(st, o.id, OWNER, "hoàn", T0 + 2); assert.strictEqual(P.entitlements(st, "c1", T0 + 3).tier, "free");
});
// --- Kinh tế ---
t("Kinh tế: doanh thu/chi phí/hoà vốn đúng công thức (tính tay)", () => {
  const r = E.compute({ payers: 10, price: 100000, feePct: 0.01, feeFixed: 0, aiCallsPerPayer: 100, aiCostPerCallUsd: 0.001, usdVnd: 25000, infraUsd: 25, otherFixedVnd: 0, newPerMonth: 2, cacVnd: 100000, churn: 0.1, supportHoursPerPayer: 0, hourValueVnd: 0 });
  assert.strictEqual(r.revenue, 1000000); assert.strictEqual(r.payFees, 10000); assert.strictEqual(r.aiCost, 25000);
  assert.strictEqual(r.unitContribution, 96500); assert.strictEqual(r.fixed, 625000); assert.strictEqual(r.breakEvenPayers, 9); assert.strictEqual(r.breakEvenFixedOnly, 7);
  assert.strictEqual(r.profit, 1000000 - 35000 - 625000 - 200000); assert.ok(Math.abs(r.ltv - 965000) < 1e-6);
});
t("Kinh tế: mọi tham số mặc định có nhãn nguồn", () => { Object.values(E.DEFAULTS).forEach(d => assert.ok(["VERIFIED", "ASSUMPTION"].includes(d.src) && d.note)); });
t("Kinh tế: biên âm → hoà vốn = vô cực, không chia 0", () => { const r = E.compute({ price: 1000, aiCallsPerPayer: 1000 }); assert.strictEqual(r.breakEvenPayers, Infinity); });
t("Kinh tế: dự phóng 12 tháng hội tụ về new/churn", () => { const rows = E.project({ payers: 0, newPerMonth: 4, churn: 0.1 }, 60); assert.ok(Math.abs(rows[59].payers - 40) < 1); });

// --- CRM ---
t("CRM: không cho nhảy sai bước, chặn 'contacted' khi TJ chưa duyệt", () => {
  const db = C.createDB(); const L = C.addLead(db, { name: "Trung tâm A", segment: "center", source: "https://example.org/a", now: T0 });
  assert.throws(() => C.moveStage(db, L.id, "won", T0), e => e.code === "BAD_TRANSITION");
  C.moveStage(db, L.id, "qualified", T0);
  assert.throws(() => C.moveStage(db, L.id, "contacted", T0), e => e.code === "NEEDS_TJ_APPROVAL");
  assert.throws(() => C.approveContact(db, L.id, STAFF), e => e.code === "FORBIDDEN");
  C.approveContact(db, L.id, OWNER); assert.strictEqual(C.moveStage(db, L.id, "contacted", T0).stage, "contacted");
});
t("CRM: chống trùng nguồn, việc cần theo dõi, tách số mô phỏng", () => {
  const db = C.createDB(); C.addLead(db, { name: "X", source: "s1", now: T0, nextAt: T0 - 1 }); C.addLead(db, { name: "Y", source: "s2", now: T0, sim: false, value: 99000 });
  assert.throws(() => C.addLead(db, { name: "x ", source: "s1", now: T0 }), e => e.code === "DUPLICATE_SOURCE"); C.addLead(db, { name: "Z", source: "s1", now: T0 });
  assert.strictEqual(C.followUpsDue(db, T0).length, 1); assert.strictEqual(C.pipeline(db, { sim: false }).new.value, 99000); assert.strictEqual(C.pipeline(db, { sim: true }).new.count, 2);
});
t("CRM: nhập CSV có dấu phẩy/ngoặc kép trong ô", () => {
  const db = C.createDB();
  const csv = 'id,segment,name,public_source_url,evidence_of_need,product_fit,qualification_score_1to5,proposed_offer,personalized_intro_vi,next_action\n1,language center,"Trung tâm ""B"", Q1",https://x/b,"cần game, từ vựng",cao,4,Pilot,"Chào, ...",TJ duyệt\n2,tutor,C,https://x/c,UNVERIFIED,vừa,2,Free,Chào,TJ duyệt\n';
  const r = C.importProspects(db, csv, T0); assert.strictEqual(r.added, 2);
  const b = Object.values(db.leads).find(l => l.source === "https://x/b"); assert.strictEqual(b.name, 'Trung tâm "B", Q1'); assert.strictEqual(b.segment, "center"); assert.strictEqual(b.sim, false);
});
t("CRM: nhiều tổ chức chung 1 trang nguồn (toplist) vẫn nhập đủ; map small_center/content_creator", () => {
  const db = C.createDB(); const h = 'id,segment,name,public_source_url\n';
  const r = C.importProspects(db, h + '1,small_center,A,https://toplist/x\n2,small_center,B,https://toplist/x\n3,content_creator,C,https://y\n4,community_host,D,https://z\n', T0);
  assert.strictEqual(r.added, 4); assert.deepStrictEqual(Object.values(db.leads).map(l => l.segment), ['center', 'center', 'creator', 'community_host']);
});
t("Chăm sóc: SLA quá hạn tự leo thang tối đa L3, CSAT trung bình", () => {
  const db = C.createDB(); const tk = C.openTicket(db, { subject: "Không nghe được voice", priority: "high", now: T0 });
  assert.deepStrictEqual(C.slaSweep(db, T0 + 5 * 3600000), [tk.id]); C.slaSweep(db, T0 + 10 * 3600000); C.slaSweep(db, T0 + 20 * 3600000);
  assert.strictEqual(db.tickets[tk.id].level, 3);
  C.resolveTicket(db, tk.id, T0 + 21 * 3600000, 4); C.resolveTicket(db, C.openTicket(db, { now: T0 }).id, T0, 2); assert.strictEqual(C.csat(db), 3);
  assert.throws(() => C.resolveTicket(db, tk.id, T0, 9), e => e.code === "BAD_CSAT");
});

console.log(out.join("\n")); console.log(`\n${pass} PASS / ${fail} FAIL`); process.exit(fail ? 1 : 0);
