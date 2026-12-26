/* CRM + chăm sóc khách tối giản (lưu localStorage ở trình duyệt; thuần dữ liệu để test Node).
   Mọi bản ghi có cờ `sim` (true = dữ liệu MÔ PHỎNG) — dashboard tách riêng số thật/số giả. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.BizCRM = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var STAGES = ["new", "qualified", "contacted", "demo", "trial", "won", "lost"];
  var NEXT = { new: ["qualified", "lost"], qualified: ["contacted", "lost"], contacted: ["demo", "trial", "lost"], demo: ["trial", "won", "lost"], trial: ["won", "lost"], won: ["lost"], lost: ["qualified"] };
  var SEGMENTS = ["learner", "tutor", "creator", "community_host", "center", "corporate"];
  var DAY = 86400000;

  function createDB() { return { seq: 0, leads: {}, interactions: [], tickets: {}, feedback: [] }; }
  function id(db, p) { return p + (++db.seq).toString().padStart(4, "0"); }
  function err(c) { var e = new Error(c); e.code = c; return e; }

  function addLead(db, o) {
    if (!o.name) throw err("NAME_REQUIRED");
    if (o.segment && SEGMENTS.indexOf(o.segment) < 0) throw err("BAD_SEGMENT");
    var key = function (n, s) { return String(n).trim().toLowerCase() + "|" + String(s || "").trim(); };
    var dup = Object.values(db.leads).find(function (l) { return key(l.name, l.source) === key(o.name, o.source); });
    if (dup) throw err("DUPLICATE_SOURCE");
    var L = { id: id(db, "L"), name: o.name, segment: o.segment || "tutor", source: o.source || "", score: Math.max(0, Math.min(5, Number(o.score) || 0)), stage: "new", owner: o.owner || "TJ", value: Number(o.value) || 0, nextAt: o.nextAt || null, tags: o.tags || [], sim: o.sim !== false, consent: !!o.consent, createdAt: o.now, history: [{ at: o.now, stage: "new" }] };
    db.leads[L.id] = L; return L;
  }
  function moveStage(db, leadId, stage, now, note) {
    var L = db.leads[leadId]; if (!L) throw err("UNKNOWN_LEAD");
    if (STAGES.indexOf(stage) < 0) throw err("BAD_STAGE");
    if (NEXT[L.stage].indexOf(stage) < 0) throw err("BAD_TRANSITION");
    // Không được tiến tới "contacted" khi TJ chưa duyệt liên hệ (luật pilot).
    if (stage === "contacted" && !L.approvedToContact) throw err("NEEDS_TJ_APPROVAL");
    L.stage = stage; L.history.push({ at: now, stage: stage, note: note || null }); return L;
  }
  function approveContact(db, leadId, actor) { if (!actor || actor.role !== "owner") throw err("FORBIDDEN"); db.leads[leadId].approvedToContact = true; return db.leads[leadId]; }
  function logInteraction(db, leadId, o) {
    if (!db.leads[leadId]) throw err("UNKNOWN_LEAD");
    var it = { id: id(db, "I"), leadId: leadId, at: o.now, channel: o.channel || "note", summary: o.summary || "", nextAt: o.nextAt || null };
    db.interactions.push(it); if (o.nextAt) db.leads[leadId].nextAt = o.nextAt; return it;
  }
  function followUpsDue(db, now) { return Object.values(db.leads).filter(function (l) { return l.nextAt && l.nextAt <= now && l.stage !== "won" && l.stage !== "lost"; }).sort(function (a, b) { return a.nextAt - b.nextAt; }); }
  function pipeline(db, opt) {
    var only = opt && opt.sim != null ? function (l) { return l.sim === opt.sim; } : function () { return true; };
    var out = {}; STAGES.forEach(function (s) { out[s] = { count: 0, value: 0 }; });
    Object.values(db.leads).filter(only).forEach(function (l) { out[l.stage].count++; out[l.stage].value += l.value; });
    return out;
  }
  function segmentCounts(db) { var o = {}; Object.values(db.leads).forEach(function (l) { o[l.segment] = (o[l.segment] || 0) + 1; }); return o; }
  function conversion(db) { var all = Object.values(db.leads), won = all.filter(function (l) { return l.stage === "won"; }).length; return all.length ? won / all.length : 0; }

  // ---- Chăm sóc khách: ticket + SLA + leo thang ----
  var SLA_H = { high: 4, normal: 24, low: 72 };
  function openTicket(db, o) {
    var T = { id: id(db, "T"), leadId: o.leadId || null, subject: o.subject || "", priority: SLA_H[o.priority] ? o.priority : "normal", status: "open", level: 1, openedAt: o.now, dueAt: o.now + SLA_H[SLA_H[o.priority] ? o.priority : "normal"] * 3600000, notes: [], sim: o.sim !== false };
    db.tickets[T.id] = T; return T;
  }
  function slaSweep(db, now) { var esc = []; Object.values(db.tickets).forEach(function (t) { if (t.status === "open" && now > t.dueAt && t.level < 3) { t.level++; t.dueAt = now + SLA_H[t.priority] * 3600000; t.notes.push({ at: now, n: "auto-escalate L" + t.level }); esc.push(t.id); } }); return esc; }
  function resolveTicket(db, tid, now, csat) { var t = db.tickets[tid]; if (!t) throw err("UNKNOWN_TICKET"); t.status = "resolved"; t.resolvedAt = now; if (csat != null) { if (csat < 1 || csat > 5) throw err("BAD_CSAT"); t.csat = csat; db.feedback.push({ at: now, ticket: tid, csat: csat }); } return t; }
  function csat(db) { var f = db.feedback; return f.length ? f.reduce(function (s, x) { return s + x.csat; }, 0) / f.length : null; }

  // Nhập CSV prospects (cột theo business/README). Trả số đã thêm + bỏ qua.
  function parseCSV(text) {
    var rows = [], row = [], cur = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
      else if (c === '"') q = true; else if (c === ",") { row.push(cur); cur = ""; } else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; } else cur += c;
    }
    if (cur || row.length) { row.push(cur); rows.push(row); }
    rows = rows.filter(function (r) { return r.some(function (x) { return x.trim(); }); });
    var h = rows.shift() || []; return rows.map(function (r) { var o = {}; h.forEach(function (k, j) { o[k.trim()] = (r[j] || "").trim(); }); return o; });
  }
  var SEGMAP = { learner: "learner", "independent learner": "learner", tutor: "tutor", teacher: "tutor", "english teacher": "tutor", creator: "creator", "content creator": "creator", community: "community_host", "community host": "community_host", community_host: "community_host", club: "community_host", center: "center", small_center: "center", "small center": "center", content_creator: "creator", learning_community_host: "community_host", corporate_training: "corporate", independent_learner: "learner", "language center": "center", centre: "center", corporate: "corporate" };
  function importProspects(db, csvText, now) {
    var added = 0, skipped = [];
    parseCSV(csvText).forEach(function (r) {
      var seg = SEGMAP[(r.segment || "").toLowerCase()] || (SEGMENTS.indexOf(r.segment) >= 0 ? r.segment : "tutor");
      try { var L = addLead(db, { name: r.name, segment: seg, source: r.public_source_url, score: r.qualification_score_1to5, now: now, sim: false }); L.fit = r.product_fit; L.need = r.evidence_of_need; L.offer = r.proposed_offer; L.intro = r.personalized_intro_vi; L.next = r.next_action; added++; }
      catch (e) { skipped.push((r.name || "?") + ": " + e.code); }
    });
    return { added: added, skipped: skipped };
  }
  return { STAGES: STAGES, SEGMENTS: SEGMENTS, DAY: DAY, createDB: createDB, addLead: addLead, moveStage: moveStage, approveContact: approveContact, logInteraction: logInteraction, followUpsDue: followUpsDue, pipeline: pipeline, segmentCounts: segmentCounts, conversion: conversion, openTicket: openTicket, slaSweep: slaSweep, resolveTicket: resolveTicket, csat: csat, parseCSV: parseCSV, importProspects: importProspects };
});
