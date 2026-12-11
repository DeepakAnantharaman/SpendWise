const CATS = {
  expense: ["Food", "Transport", "Shopping", "Bills", "Health", "Entertainment", "Other"],
  income: ["Salary", "Freelance", "Gift", "Other"]
};
const $ = (id) => document.getElementById(id);
const money = (n) => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const today = () => new Date().toLocaleDateString("en-CA");

function load(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; }
  catch (e) { return fallback; }
}
function save() {
  try {
    localStorage.setItem("sw_items", JSON.stringify(items));
    localStorage.setItem("sw_budget", JSON.stringify(budget));
  } catch (e) { /* storage unavailable: app still works for this session */ }
}

let items = load("sw_items", []);
let budget = load("sw_budget", 0);

function fillCategories() {
  $("category").innerHTML = CATS[$("type").value].map((c) => `<option>${c}</option>`).join("");
}

function render() {
  const sum = (list) => list.reduce((t, i) => t + i.amount, 0);
  const income = sum(items.filter((i) => i.type === "income"));
  const expense = sum(items.filter((i) => i.type === "expense"));
  $("income").textContent = money(income);
  $("expense").textContent = money(expense);
  $("balance").textContent = money(income - expense);

  const month = today().slice(0, 7);
  const spent = sum(items.filter((i) => i.type === "expense" && i.date.startsWith(month)));
  const fill = $("fill");
  fill.className = "";
  if (budget > 0) {
    const pct = (spent / budget) * 100;
    fill.style.width = Math.min(pct, 100) + "%";
    if (pct >= 100) fill.className = "over";
    else if (pct >= 80) fill.className = "warn";
    $("bar").setAttribute("aria-valuenow", Math.round(pct));
    $("leftLabel").textContent = spent > budget ? "Over budget this month by" : "Left to spend this month";
    $("leftAmt").textContent = money(Math.abs(budget - spent));
  } else {
    fill.style.width = "0";
    $("leftLabel").textContent = "Set a monthly budget to get spending alerts";
    $("leftAmt").textContent = "";
  }

  const byCat = {};
  items.filter((i) => i.type === "expense").forEach((i) => { byCat[i.category] = (byCat[i.category] || 0) + i.amount; });
  const rows = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  $("breakdown").innerHTML = rows.length
    ? rows.map(([c, v]) => `<div class="row"><div><span>${esc(c)}</span><span>${money(v)}</span></div><div class="track"><i style="width:${(v / expense) * 100}%"></i></div></div>`).join("")
    : '<p class="empty">No expenses yet. Add one to see your spending split.</p>';

  const f = $("filter").value;
  const shown = items.filter((i) => f === "all" || i.type === f).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  $("list").innerHTML = shown.length
    ? shown.map((i) => `<li><div class="info"><b>${esc(i.desc)}</b><small>${esc(i.category)} on ${i.date}</small></div><span class="amt ${i.type === "income" ? "pos" : "neg"}">${i.type === "income" ? "+" : "-"}${money(i.amount)}</span><button class="del" data-id="${i.id}" aria-label="Delete ${esc(i.desc)}">Delete</button></li>`).join("")
    : '<li><p class="empty">Nothing here yet. Add your first transaction above.</p></li>';
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const desc = $("desc").value.trim();
  const amount = parseFloat($("amount").value);
  if (!desc || !(amount > 0)) return;
  items.push({ id: Date.now(), desc, amount, type: $("type").value, category: $("category").value, date: $("date").value });
  save();
  $("form").reset();
  $("date").value = today();
  fillCategories();
  render();
});

$("list").addEventListener("click", (e) => {
  const btn = e.target.closest(".del");
  if (!btn) return;
  items = items.filter((i) => String(i.id) !== btn.dataset.id);
  save();
  render();
});

$("type").addEventListener("change", fillCategories);
$("filter").addEventListener("change", render);
$("budget").addEventListener("input", (e) => {
  budget = Math.max(0, parseFloat(e.target.value) || 0);
  save();
  render();
});

$("export").addEventListener("click", () => {
  const q = (s) => '"' + String(s).replace(/"/g, '""') + '"';
  const lines = ["Date,Description,Type,Category,Amount"].concat(items.map((i) => [i.date, q(i.desc), i.type, i.category, i.amount].join(",")));
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url; a.download = "spendwise-transactions.csv"; a.click();
  URL.revokeObjectURL(url);
});

$("date").value = today();
$("budget").value = budget || "";
fillCategories();
render();
