(() => {
  const el = (sel) => document.querySelector(sel);
  const els = (sel) => Array.from(document.querySelectorAll(sel));

  const STORAGE_KEY = "job_applications_v1";

  /** @type {Array<{id:number, company:string, role:string, date:string, status:string, notes:string}>} */
  let state = load();

  // UI refs
  const $form = el("#app-form");
  const $formTitle = el("#form-title");
  const $company = el("#company");
  const $role = el("#role");
  const $date = el("#date");
  const $status = el("#status");
  const $notes = el("#notes");
  const $submitBtn = el("#submit-btn");
  const $resetBtn = el("#reset-btn");
  const $seedBtn = el("#seed-btn");
  const $tbody = el("#table-body");

  const $search = el("#search");
  const $filterStatus = el("#filter-status");
  const $sortBy = el("#sort-by");

  const $statTotal = el("#stat-total");
  const $statApplied = el("#stat-applied");
  const $statInterviewing = el("#stat-interviewing");
  const $statOffer = el("#stat-offer");
  const $statRejected = el("#stat-rejected");

  const $exportBtn = el("#export-csv");
  const $clearAllBtn = el("#clear-all");

  let editingId = null;

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

  function resetForm() {
    editingId = null;
    $formTitle.textContent = "Add Application";
    $submitBtn.textContent = "Add";
    $form.reset();
    // Set today's date by default
    $date.value = new Date().toISOString().slice(0,10);
  }

  function onSubmit(e) {
    e.preventDefault();
    const company = $company.value.trim();
    const role = $role.value.trim();
    const date = $date.value;
    const status = $status.value;
    const notes = $notes.value.trim();

    if (!company || !role || !date || !status) {
      alert("Please fill all required fields.");
      return;
    }

    if (editingId) {
      state = state.map(item => item.id === editingId ? { ...item, company, role, date, status, notes } : item);
    } else {
      state.push({ id: Date.now(), company, role, date, status, notes });
    }
    save();
    resetForm();
    render();
  }

  function onEdit(id) {
    const item = state.find(x => x.id === id);
    if (!item) return;
    editingId = id;
    $formTitle.textContent = "Edit Application";
    $submitBtn.textContent = "Update";
    $company.value = item.company;
    $role.value = item.role;
    $date.value = item.date;
    $status.value = item.status;
    $notes.value = item.notes || "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function onDelete(id) {
    if (!confirm("Delete this application?")) return;
    state = state.filter(x => x.id !== id);
    save();
    render();
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso + "T00:00:00");
      return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return iso;
    }
  }

  function matchesFilters(item) {
    const q = $search.value.trim().toLowerCase();
    const status = $filterStatus.value;
    const textMatch = !q || item.company.toLowerCase().includes(q) || item.role.toLowerCase().includes(q);
    const statusMatch = status === "all" ? true : item.status === status;
    return textMatch && statusMatch;
  }

  function sortItems(arr) {
    const val = $sortBy.value;
    const sorted = [...arr];
    switch (val) {
      case "date_desc":
        sorted.sort((a,b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
        break;
      case "date_asc":
        sorted.sort((a,b) => (a.date > b.date ? 1 : a.date < b.date ? -1 : 0));
        break;
      case "company_asc":
        sorted.sort((a,b) => a.company.localeCompare(b.company));
        break;
      case "company_desc":
        sorted.sort((a,b) => b.company.localeCompare(a.company));
        break;
      case "status_asc":
        sorted.sort((a,b) => a.status.localeCompare(b.status));
        break;
      case "status_desc":
        sorted.sort((a,b) => b.status.localeCompare(a.status));
        break;
    }
    return sorted;
  }

  function renderStats() {
    $statTotal.textContent = state.length;
    $statApplied.textContent = state.filter(x => x.status === "Applied").length;
    $statInterviewing.textContent = state.filter(x => x.status === "Interviewing").length;
    $statOffer.textContent = state.filter(x => x.status === "Offer").length;
    $statRejected.textContent = state.filter(x => x.status === "Rejected").length;
  }

  function renderTable() {
    const filtered = state.filter(matchesFilters);
    const data = sortItems(filtered);

    if (data.length === 0) {
      $tbody.innerHTML = '<tr><td colspan="6" class="empty">No matching applications.</td></tr>';
      return;
    }

    $tbody.innerHTML = data.map(item => `
      <tr>
        <td>${escapeHtml(item.company)}</td>
        <td>${escapeHtml(item.role)}</td>
        <td>${formatDate(item.date)}</td>
        <td><span class="badge ${item.status}">${item.status}</span></td>
        <td>${escapeHtml(item.notes || "")}</td>
        <td class="actions-cell">
          <button class="icon-btn" data-edit="${item.id}">✏️ Edit</button>
          <button class="icon-btn" data-del="${item.id}">🗑️ Delete</button>
        </td>
      </tr>
    `).join("");

    // bind row buttons
    els("[data-edit]").forEach(btn => btn.addEventListener("click", () => onEdit(Number(btn.dataset.edit))));
    els("[data-del]").forEach(btn => btn.addEventListener("click", () => onDelete(Number(btn.dataset.del))));
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, s => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[s] || s);
  }

  function exportCSV() {
    if (!state.length) {
      alert("Nothing to export yet.");
      return;
    }
    const headers = ["company","role","date","status","notes"];
    const rows = state.map(x => headers.map(h => ('' + (x[h] ?? "")).replace(/"/g,'""')));
    const csv = [headers.join(","), ...rows.map(r => r.map(c => `"${c}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "applications.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function clearAll() {
    if (!state.length) return;
    if (!confirm("This will delete all applications. Continue?")) return;
    state = [];
    save();
    render();
  }

  function seedSample() {
    if (!confirm("Add some sample entries?")) return;
    const today = new Date();
    const pad = (n) => n.toString().padStart(2, "0");
    const d = (offset) => {
      const t = new Date(today);
      t.setDate(t.getDate() - offset);
      return `${t.getFullYear()}-${pad(t.getMonth()+1)}-${pad(t.getDate())}`;
    };
    const samples = [
      { company: "Infosys", role: "Associate Engineer", date: d(2), status: "Applied", notes: "Via Naukri" },
      { company: "TCS", role: "Service Desk", date: d(7), status: "Interviewing", notes: "HR round scheduled" },
      { company: "Wipro", role: "Project Engineer", date: d(15), status: "Rejected", notes: "Auto-rejected" },
      { company: "Accenture", role: "New Associate", date: d(1), status: "Applied", notes: "" },
      { company: "Cognizant", role: "Programmer Trainee", date: d(20), status: "Offer", notes: "Offer under review" },
    ];
    state.push(...samples.map(s => ({ id: Date.now() + Math.random()*1000 | 0, ...s })));
    save();
    render();
  }

  function bind() {
    $form.addEventListener("submit", onSubmit);
    $resetBtn.addEventListener("click", resetForm);
    $seedBtn.addEventListener("click", seedSample);
    $search.addEventListener("input", renderTable);
    $filterStatus.addEventListener("change", renderTable);
    $sortBy.addEventListener("change", renderTable);
    $exportBtn.addEventListener("click", exportCSV);
    $clearAllBtn.addEventListener("click", clearAll);
  }

  function render() {
    renderStats();
    renderTable();
  }

  // init
  bind();
  resetForm();
  render();
})();