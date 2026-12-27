/* 📄 Nút "Tải PDF lên" cho Notebook "PDF file" (TJ 2026-12-27: "có chỗ để tự làm trên web không").
   Chỉ Admin thấy, chỉ khi đang đứng ở Notebook "PDF file" hoặc 1 nhóm con của nó.
   Chọn file PDF -> chọn nhóm (mặc định nhóm cuối còn chưa đủ 3 file, đủ rồi thì mở nhóm mới)
   -> file lên kệ Bảng (Worker tj-shelf, thư mục "PDF file/<nhóm>/") -> thêm Page > Batch > Block trỏ tới file
   -> mở luôn Block đó (detail.js renderPdfInline vẽ trang PDF gốc). File giữ nguyên, không đổi gì. */
(function (w) {
  "use strict";
  var SHELF = "https://tj-shelf.tj-wordloop.workers.dev";
  var MAX_MB = 25;   /* Worker tj-shelf chặn 25 MB/file */
  var PER_GROUP = 3;

  function inPdfNotebook() {
    var S = w.S, id = S && S.notebookId;
    if (!id || !w.DB || !w.DB.PDF_NB_ID) return false;
    if (id === w.DB.PDF_NB_ID) return true;
    var nb = (S.notebooks || []).find(function (n) { return n.id === id; });
    return !!(nb && nb.parent_notebook_id === w.DB.PDF_NB_ID);
  }

  function paint() {
    var head = w.$ && w.$("#screen-blocks .screen-head");
    if (!head) return;
    var btn = w.$("#btn-pdf-upload");
    document.body.classList.toggle("pdf-nb", inPdfNotebook());   /* app.css: ẩn phần ôn từ vựng ở danh sách file */
    var show = inPdfNotebook() && w.Auth && w.Auth.isAdmin && w.Auth.isAdmin();
    if (!show) { if (btn) btn.hidden = true; return; }
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "btn-pdf-upload";
      btn.className = "btn-primary pdf-up-btn";
      btn.type = "button";
      btn.textContent = "📄 Tải PDF lên";
      btn.onclick = openModal;
      head.appendChild(btn);
    }
    btn.hidden = false;
  }

  function niceTitle(fileName) {
    return String(fileName).replace(/[.]pdf$/i, "").replace(/[_]+/g, " ").replace(/\s+/g, " ").trim() || "File PDF";
  }
  function safeName(fileName) {
    var base = String(fileName).replace(/[.]pdf$/i, "").replace(/[\/\\?#%"<>|:*]+/g, "_").trim() || "file";
    return base + ".pdf";
  }
  function encPath(p) { return p.split("/").map(encodeURIComponent).join("/"); }

  async function countPages(file) {
    if (!w.pdfjsLib) throw new Error("Chưa tải được trình đọc PDF, thử tải lại trang.");
    var pdf = await w.pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    var n = pdf.numPages;
    try { pdf.destroy(); } catch (e) {}
    return n;
  }

  async function shelfHas(folder, name) {
    try {
      var r = await fetch(SHELF + "/list?prefix=" + encodeURIComponent(folder));
      var j = await r.json();
      return (j.items || []).some(function (x) { return x.name === name; });
    } catch (e) { return false; }
  }

  var M = null;
  function buildModal() {
    var ov = document.createElement("div");
    ov.className = "modal-overlay";
    ov.id = "modal-pdf-upload";
    ov.hidden = true;
    ov.innerHTML =
      '<div class="modal-box">' +
        '<h3>📄 Tải PDF lên notebook "PDF file"</h3>' +
        '<p class="modal-desc">File giữ nguyên y bản gốc. Tải xong là đọc được ngay trong notebook (tối đa ' + MAX_MB + ' MB/file).</p>' +
        '<label class="pdf-up-row"><span>1. Chọn file PDF</span><input type="file" id="pdf-up-file" accept="application/pdf,.pdf"></label>' +
        '<label class="pdf-up-row"><span>2. Cất vào nhóm</span><select id="pdf-up-group"></select></label>' +
        '<label class="pdf-up-row" id="pdf-up-newrow" hidden><span>Tên nhóm mới</span><input type="text" id="pdf-up-newname" maxlength="80"></label>' +
        '<label class="pdf-up-row"><span>3. Tên file hiện trong notebook</span><input type="text" id="pdf-up-title" maxlength="120" placeholder="Tự lấy theo tên file"></label>' +
        '<p class="muted" id="pdf-up-status"></p>' +
        '<div class="modal-actions">' +
          '<button class="btn-ghost" type="button" id="pdf-up-cancel">Hủy</button>' +
          '<button class="btn-primary" type="button" id="pdf-up-go">⬆️ Tải lên</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
    M = {
      ov: ov, file: ov.querySelector("#pdf-up-file"), group: ov.querySelector("#pdf-up-group"),
      newRow: ov.querySelector("#pdf-up-newrow"), newName: ov.querySelector("#pdf-up-newname"),
      title: ov.querySelector("#pdf-up-title"), status: ov.querySelector("#pdf-up-status"),
      go: ov.querySelector("#pdf-up-go"), cancel: ov.querySelector("#pdf-up-cancel"), groups: [], busy: false
    };
    M.cancel.onclick = close;
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    M.group.onchange = function () { M.newRow.hidden = M.group.value !== "__new"; };
    M.file.onchange = function () {
      var f = M.file.files && M.file.files[0];
      if (f) M.title.value = niceTitle(f.name);
    };
    M.go.onclick = doUpload;
  }

  function close() { if (M && !M.busy) M.ov.hidden = true; }

  async function openModal() {
    if (!M) buildModal();
    M.file.value = "";
    M.title.value = "";
    M.status.textContent = "⏳ Đang xem các nhóm…";
    M.group.innerHTML = "";
    M.go.disabled = true;
    M.ov.hidden = false;
    try {
      M.groups = await w.DB.pdfGroups();
    } catch (e) {
      M.status.textContent = "Không đọc được danh sách nhóm: " + (e.message || e);
      return;
    }
    var cur = w.S && w.S.notebookId;
    var last = M.groups[M.groups.length - 1];
    var pick = M.groups.find(function (g) { return g.id === cur && g.count < PER_GROUP; }) ||
               (last && last.count < PER_GROUP ? last : null);   /* mặc định điền tiếp nhóm cuối; đủ 3 file thì mở nhóm mới */
    M.group.innerHTML = M.groups.map(function (g) {
      return '<option value="' + w.esc(g.id) + '">' + w.esc(g.name) + " (" + g.count + "/" + PER_GROUP + " file)</option>";
    }).join("") + '<option value="__new">➕ Nhóm mới</option>';
    M.group.value = pick ? pick.id : "__new";
    M.newName.value = "Nhóm " + (M.groups.length + 1);
    M.newRow.hidden = M.group.value !== "__new";
    M.status.textContent = "";
    M.go.disabled = false;
  }

  async function doUpload() {
    if (!M || M.busy) return;
    var f = M.file.files && M.file.files[0];
    if (!f) { M.status.textContent = "Chọn file PDF trước nha."; return; }
    if (!/[.]pdf$/i.test(f.name) && f.type !== "application/pdf") { M.status.textContent = "File này không phải PDF."; return; }
    if (f.size > MAX_MB * 1024 * 1024) { M.status.textContent = "File lớn hơn " + MAX_MB + " MB, kệ không nhận. Nén nhỏ lại rồi thử lại nha."; return; }
    var newName = M.newName.value.trim();
    if (M.group.value === "__new" && !newName) { M.status.textContent = "Đặt tên cho nhóm mới nha."; return; }
    var title = M.title.value.trim() || niceTitle(f.name);
    M.busy = true; M.go.disabled = true; M.cancel.disabled = true;
    try {
      M.status.textContent = "⏳ Đang đọc file…";
      var pages = await countPages(f);

      var g = M.groups.find(function (x) { return x.id === M.group.value; });
      var folder = g && g.folder ? g.folder : "PDF file/" + (g ? g.name : newName).replace(/[\/\\?#%"<>|:*]+/g, "-").trim();
      var name = safeName(f.name);
      if (await shelfHas(folder, name)) name = name.replace(/[.]pdf$/i, "") + "_" + Date.now().toString(36) + ".pdf";
      var path = folder + "/" + name;

      M.status.textContent = "⏳ Đang tải file lên (" + Math.round(f.size / 1024 / 1024 * 10) / 10 + " MB)…";
      var r = await fetch(SHELF + "/file/" + encPath(path), { method: "PUT", headers: { "content-type": "application/pdf" }, body: f });
      var j = await r.json().catch(function () { return {}; });
      if (!r.ok) throw new Error(j.error || ("HTTP " + r.status));

      M.status.textContent = "⏳ Đang thêm vào notebook…";
      if (!g) {
        var maxSort = M.groups.reduce(function (m, x) { return Math.max(m, x.sort || 0); }, 0);
        g = await w.DB.addPdfGroup(w.S.hubId, newName, maxSort + 1);
      }
      var ids = await w.DB.addPdfDoc(g.sectionId, g.count + 1, title, pages, SHELF + "/file/" + encPath(path));

      M.busy = false; M.cancel.disabled = false; M.ov.hidden = true;
      w.toast("Đã thêm \"" + title + "\" vào " + g.name, "ok");
      if (w.App && w.App.reloadCurrent) await w.App.reloadCurrent();
      if (w.App && w.App.jumpTo) await w.App.jumpTo({ hubId: w.S.hubId, notebookId: g.id, sectionId: g.sectionId, pageId: ids.pageId, batchId: ids.batchId, blockId: ids.blockId });
    } catch (e) {
      M.status.textContent = "Chưa tải được: " + (e.message || e) + ". Thử lại nha.";
    } finally {
      M.busy = false; M.go.disabled = false; M.cancel.disabled = false;
    }
  }

  document.addEventListener("tjwl-nb-loaded", paint);
  w.addEventListener("load", function () { setTimeout(paint, 0); });
  w.PdfDoc = { paint: paint };
})(window);
