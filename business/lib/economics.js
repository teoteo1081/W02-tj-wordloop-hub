/* Mô phỏng kinh tế kinh doanh WordLoop. Mọi số mặc định đều gắn nhãn nguồn: VERIFIED (có link) hoặc ASSUMPTION. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.BizEcon = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  // Mỗi tham số: {v, src, note}. src = "VERIFIED" | "ASSUMPTION". Nguồn: business/OPERATIONS.md §7 + W02_COORDINATION/business/MARKET_EVIDENCE.md (private)
  var DEFAULTS = {
    price: { v: 99000, src: "ASSUMPTION", note: "Host Pro/tháng — giả thuyết README 2026-10-02, chưa ai trả" },
    payers: { v: 10, src: "ASSUMPTION", note: "số khách trả tiền tháng đang xét" },
    newPerMonth: { v: 4, src: "ASSUMPTION", note: "khách trả tiền mới mỗi tháng" },
    churn: { v: 0.08, src: "ASSUMPTION", note: "tỉ lệ rời bỏ/tháng (SaaS SMB thường 3–8%)" },
    feePct: { v: 0.0, src: "VERIFIED", note: "payOS không thu % (payos.vn, 2026-12-07)" },
    feeFixed: { v: 350, src: "VERIFIED", note: "payOS gói PRO từ 350đ/giao dịch, 600 giao dịch đầu miễn phí (payos.vn, 2026-12-07); SePay FREE 50 GD/tháng" },
    aiCallsPerPayer: { v: 300, src: "ASSUMPTION", note: "lượt AI/khách/tháng" },
    aiCostPerCallUsd: { v: 0.001, src: "ASSUMPTION", note: "README: ~0,001 USD/lượt (Gemini Flash qua proxy); Gemini free tier có thể = 0" },
    usdVnd: { v: 26000, src: "ASSUMPTION", note: "tỉ giá làm tròn" },
    infraUsd: { v: 25, src: "ASSUMPTION", note: "Supabase Pro ~25 USD/tháng khi lên gói trả phí (hiện Free = 0)" },
    otherFixedVnd: { v: 0, src: "ASSUMPTION", note: "domain, email, công cụ" },
    cacVnd: { v: 150000, src: "ASSUMPTION", note: "chi phí có 1 khách (quảng cáo + thời gian quy đổi)" },
    supportHoursPerPayer: { v: 0.5, src: "ASSUMPTION", note: "giờ hỗ trợ/khách/tháng" },
    hourValueVnd: { v: 0, src: "ASSUMPTION", note: "giá trị 1 giờ của TJ (0 = không tính)" }
  };
  function val(p, k) { var x = p && p[k]; if (x && typeof x === "object") return Number(x.v); if (x != null) return Number(x); return DEFAULTS[k].v; }

  function compute(p) {
    var g = function (k) { return val(p, k); };
    var n = g("payers"), price = g("price"), fx = g("usdVnd");
    var revenue = n * price;
    var payFees = n * (price * g("feePct") + g("feeFixed"));
    var aiCost = n * g("aiCallsPerPayer") * g("aiCostPerCallUsd") * fx;
    var support = n * g("supportHoursPerPayer") * g("hourValueVnd");
    var variable = payFees + aiCost + support;
    var fixed = g("infraUsd") * fx + g("otherFixedVnd");
    var contribution = revenue - variable;
    var unitContribution = price - (price * g("feePct") + g("feeFixed")) - g("aiCallsPerPayer") * g("aiCostPerCallUsd") * fx - g("supportHoursPerPayer") * g("hourValueVnd");
    var acquisition = g("newPerMonth") * g("cacVnd");
    var profit = contribution - fixed - acquisition;
    var churn = g("churn");
    var lifetimeMonths = churn > 0 ? 1 / churn : Infinity;
    var ltv = unitContribution * lifetimeMonths;
    // Hoà vốn tính CẢ chi phí cố định LẪN chi phí có khách mới trong tháng (audit F7: bỏ CAC làm hiểu sai).
    var breakEven = unitContribution > 0 ? Math.ceil((fixed + acquisition) / unitContribution) : Infinity;
    var breakEvenFixedOnly = unitContribution > 0 ? Math.ceil(fixed / unitContribution) : Infinity;
    return {
      revenue: revenue, payFees: payFees, aiCost: aiCost, support: support, fixed: fixed, acquisition: acquisition,
      contribution: contribution, contributionMarginPct: revenue ? contribution / revenue : 0,
      unitContribution: unitContribution, profit: profit, lifetimeMonths: lifetimeMonths, ltv: ltv,
      ltvToCac: g("cacVnd") > 0 ? ltv / g("cacVnd") : Infinity, paybackMonths: unitContribution > 0 ? g("cacVnd") / unitContribution : Infinity,
      breakEvenPayers: breakEven, breakEvenFixedOnly: breakEvenFixedOnly
    };
  }

  // Dự phóng N tháng: khách tháng sau = khách × (1 − churn) + khách mới.
  function project(p, months) {
    var rows = [], n = val(p, "payers"), cum = 0;
    for (var i = 1; i <= months; i++) {
      var q = Object.assign({}, p, { payers: n });
      var r = compute(q); cum += r.profit;
      rows.push({ month: i, payers: Math.round(n * 10) / 10, revenue: r.revenue, profit: r.profit, cumProfit: cum });
      n = n * (1 - val(p, "churn")) + val(p, "newPerMonth");
    }
    return rows;
  }

  function scenarios(base) {
    var mk = function (over) { var q = Object.assign({}, base); Object.keys(over).forEach(function (k) { q[k] = over[k]; }); return compute(q); };
    return {
      pessimistic: mk({ payers: 3, churn: 0.15, cacVnd: 300000, aiCallsPerPayer: 600 }),
      base: compute(base || {}),
      optimistic: mk({ payers: 40, churn: 0.04, cacVnd: 80000, price: 129000 })
    };
  }
  return { DEFAULTS: DEFAULTS, compute: compute, project: project, scenarios: scenarios };
});
