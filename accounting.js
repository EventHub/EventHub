
const eventSelect = document.getElementById("eventSelect");
const accountingArea = document.getElementById("accountingArea");
const accountingForm = document.getElementById("accountingForm");
const accountingList = document.getElementById("accountingList");
const accountingMessage = document.getElementById("accountingMessage");
const emptyMessage = document.getElementById("emptyMessage");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");

const entryType = document.getElementById("entryType");
const entryDescription = document.getElementById("entryDescription");
const entryAmount = document.getElementById("entryAmount");
const entryDate = document.getElementById("entryDate");

let events = [];

function getEvents() {
  try {
    const data = JSON.parse(localStorage.getItem("events")) || [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveEvents() {
  localStorage.setItem("events", JSON.stringify(events));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function yen(value) {
  return "¥" + Number(value).toLocaleString("ja-JP");
}

function loadEventOptions() {
  events = getEvents();

  eventSelect.innerHTML =
    '<option value="">イベントを選択してください</option>';

  events.forEach(event => {
    const option = document.createElement("option");
    option.value = String(event.id);
    option.textContent = event.name;
    eventSelect.appendChild(option);
  });

  showSelectedEvent();
}

function showSelectedEvent() {
  const selectedId = eventSelect.value;
  const event = events.find(item => String(item.id) === selectedId);

  accountingArea.hidden = !event;
  emptyMessage.hidden = !!event;

  if (!event) return;

  if (!Array.isArray(event.accountingEntries)) {
    event.accountingEntries = [];
  }

  renderAccounting(event);
}

function renderAccounting(event) {
  const entries = event.accountingEntries;

  const income = entries
    .filter(item => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const expense = entries
    .filter(item => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  totalIncome.textContent = yen(income);
  totalExpense.textContent = yen(expense);
  balance.textContent = yen(income - expense);

  accountingList.innerHTML = "";

  if (entries.length === 0) {
    accountingList.innerHTML =
      '<p class="empty-message">まだ明細がありません。</p>';
    return;
  }

  const sortedEntries = [...entries].sort((a, b) =>
    String(b.date).localeCompare(String(a.date))
  );

  sortedEntries.forEach(entry => {
    const isIncome = entry.type === "income";
    const row = document.createElement("div");
    row.className = "accounting-entry";

    row.innerHTML = `
      <div class="entry-info">
        <span class="entry-type ${isIncome ? "income" : "expense"}">
          ${isIncome ? "収入" : "支出"}
        </span>
        <strong>${escapeHTML(entry.description)}</strong>
        <small>${escapeHTML(entry.date)}</small>
      </div>
      <strong class="${isIncome ? "income-text" : "expense-text"}">
        ${isIncome ? "+" : "-"}${yen(entry.amount)}
      </strong>
      <button class="delete-button" type="button"
        data-id="${escapeHTML(entry.id)}">削除</button>
    `;

    accountingList.appendChild(row);
  });
}

eventSelect.addEventListener("change", showSelectedEvent);

accountingForm.addEventListener("submit", event => {
  event.preventDefault();

  events = getEvents();

  const selectedEvent = events.find(
    item => String(item.id) === eventSelect.value
  );

  if (!selectedEvent) {
    accountingMessage.textContent = "イベントを選択してください。";
    return;
  }

  const amount = Number(entryAmount.value);

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    accountingMessage.textContent = "金額は1円以上の整数で入力してください。";
    return;
  }

  if (!Array.isArray(selectedEvent.accountingEntries)) {
    selectedEvent.accountingEntries = [];
  }

  selectedEvent.accountingEntries.push({
    id: String(Date.now()),
    type: entryType.value,
    description: entryDescription.value.trim(),
    amount: amount,
    date: entryDate.value
  });

  saveEvents();

  accountingMessage.textContent = "明細を登録しました！";
  accountingForm.reset();
  entryDate.value = new Date().toLocaleDateString("sv-SE");

  showSelectedEvent();
});

accountingList.addEventListener("click", event => {
  const button = event.target.closest(".delete-button");
  if (!button) return;

  if (!confirm("この明細を削除しますか？")) return;

  events = getEvents();

  const selectedEvent = events.find(
    item => String(item.id) === eventSelect.value
  );

  if (!selectedEvent) return;

  selectedEvent.accountingEntries =
    (selectedEvent.accountingEntries || []).filter(
      item => String(item.id) !== button.dataset.id
    );

  saveEvents();
  showSelectedEvent();
});

window.addEventListener("pageshow", loadEventOptions);

window.addEventListener("storage", loadEventOptions);

entryDate.value = new Date().toLocaleDateString("sv-SE");
loadEventOptions();
