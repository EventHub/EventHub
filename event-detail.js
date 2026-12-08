
const params = new URLSearchParams(location.search);
const eventId = params.get("id");

function getEvents() {
  try {
    return JSON.parse(localStorage.getItem("events")) || [];
  } catch {
    return [];
  }
}

function saveEvents(events) {
  localStorage.setItem("events", JSON.stringify(events));
}

function getCurrentEvent() {
  return getEvents().find(
    event => String(event.id) === eventId
  );
}

function updateEvent(updatedEvent) {
  const events = getEvents();
  const index = events.findIndex(
    event => String(event.id) === eventId
  );

  if (index === -1) return false;

  events[index] = updatedEvent;
  saveEvents(events);
  return true;
}

// HTML要素
const title = document.getElementById("eventTitle");
const date = document.getElementById("eventDate");
const place = document.getElementById("eventPlace");

const editForm = document.getElementById("editEventForm");
const addForm = document.getElementById("addAttendeeForm");
const attendeeList = document.getElementById("attendeeList");

const feeForm = document.getElementById("feeForm");
const attendingFeeInput = document.getElementById("attendingFee");
const absentFeeInput = document.getElementById("absentFee");
const feeMessage = document.getElementById("feeMessage");
const collectedFee = document.getElementById("collectedFee");
const uncollectedFee = document.getElementById("uncollectedFee");

function yen(amount) {
  return "¥" + Number(amount).toLocaleString("ja-JP");
}

function getPersonFee(event, person) {
  const fees = event.fees || {
    attending: 0,
    absent: 0
  };

  return person.attendance === "参加"
    ? Number(fees.attending || 0)
    : Number(fees.absent || 0);
}

// 支払い集計
function renderPaymentSummary(event) {
  const attendees = Array.isArray(event.attendees)
    ? event.attendees
    : [];

  const collected = attendees
    .filter(person => person.paid)
    .reduce(
      (sum, person) => sum + getPersonFee(event, person),
      0
    );

  const uncollected = attendees
    .filter(person => !person.paid)
    .reduce(
      (sum, person) => sum + getPersonFee(event, person),
      0
    );

  collectedFee.textContent = yen(collected);
  uncollectedFee.textContent = yen(uncollected);
}

// 参加者一覧
function renderAttendees(event) {
  const attendees = Array.isArray(event.attendees)
    ? event.attendees
    : [];

  attendeeList.innerHTML = "";

  if (attendees.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "まだ参加者が登録されていません。";
    attendeeList.appendChild(empty);
    return;
  }

  attendees.forEach((person, index) => {
    const row = document.createElement("div");
    row.className = "attendee-row";

    const name = document.createElement("strong");
    name.textContent = person.name;

    // 参加・不参加
    const status = document.createElement("select");
    status.className = "attendee-status";

    ["参加", "不参加"].forEach(value => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      status.appendChild(option);
    });

    status.value = person.attendance;

    status.addEventListener("change", () => {
      const latest = getCurrentEvent();
      if (!latest || !Array.isArray(latest.attendees)) return;

      latest.attendees[index].attendance = status.value;

      latest.participants = latest.attendees.filter(
        p => p.attendance === "参加"
      ).length;

      updateEvent(latest);
      renderDetail();
    });

    // 参加費・支払い状況
    const paymentArea = document.createElement("div");
    paymentArea.className = "payment-area";

    const feeText = document.createElement("span");
    feeText.textContent = yen(getPersonFee(event, person));

    const paymentButton = document.createElement("button");
    paymentButton.type = "button";
    paymentButton.className = "payment-button";
    paymentButton.textContent = person.paid
      ? "支払い済み"
      : "未払い";

    paymentButton.classList.toggle("paid", !!person.paid);

    paymentButton.addEventListener("click", () => {
      const latest = getCurrentEvent();
      if (!latest || !Array.isArray(latest.attendees)) return;

      latest.attendees[index].paid =
        !latest.attendees[index].paid;

      updateEvent(latest);
      renderDetail();
    });

    paymentArea.append(feeText, paymentButton);

    // 削除
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "cancel";
    removeButton.textContent = "削除";

    removeButton.addEventListener("click", () => {
      const latest = getCurrentEvent();
      if (!latest || !Array.isArray(latest.attendees)) return;

      latest.attendees.splice(index, 1);

      latest.participants = latest.attendees.filter(
        p => p.attendance === "参加"
      ).length;

      updateEvent(latest);
      renderDetail();
    });

    row.append(name, status, paymentArea, removeButton);
    attendeeList.appendChild(row);
  });
}

// 画面更新
function renderDetail() {
  const event = getCurrentEvent();

  if (!event) {
    title.textContent = "イベントが見つかりません";
    editForm.hidden = true;
    addForm.hidden = true;
    feeForm.hidden = true;
    attendeeList.innerHTML = "";
    return;
  }

  if (!Array.isArray(event.attendees)) {
    event.attendees = [];
  }

  if (!event.fees) {
    event.fees = {
      attending: 0,
      absent: 0
    };
  }

  title.textContent = event.name;
  date.textContent = "開催日：" + event.date;
  place.textContent = "開催場所：" + event.place;

  document.getElementById("editName").value = event.name;
  document.getElementById("editDate").value = event.date;
  document.getElementById("editPlace").value = event.place;

  const attending = event.attendees.filter(
    person => person.attendance === "参加"
  ).length;

  const absent = event.attendees.filter(
    person => person.attendance === "不参加"
  ).length;

  document.getElementById("attendingCount").textContent = attending;
  document.getElementById("absentCount").textContent = absent;

  attendingFeeInput.value = event.fees.attending;
  absentFeeInput.value = event.fees.absent;

  renderAttendees(event);
  renderPaymentSummary(event);
}

// イベント情報編集
editForm.addEventListener("submit", e => {
  e.preventDefault();

  const event = getCurrentEvent();
  if (!event) return;

  event.name = document.getElementById("editName").value.trim();
  event.date = document.getElementById("editDate").value;
  event.place = document.getElementById("editPlace").value.trim();

  if (!event.name || !event.date || !event.place) return;

  updateEvent(event);
  renderDetail();

  alert("イベント情報を更新しました！");
});

// 参加者追加
addForm.addEventListener("submit", e => {
  e.preventDefault();

  const event = getCurrentEvent();
  if (!event) return;

  const name = document.getElementById("newAttendeeName").value.trim();
  const attendance = document.getElementById("newAttendeeStatus").value;

  if (!name) return;

  event.attendees.push({
    id: String(Date.now()) + Math.random().toString(36).slice(2),
    name,
    attendance,
    paid: false
  });

  event.participants = event.attendees.filter(
    person => person.attendance === "参加"
  ).length;

  updateEvent(event);
  addForm.reset();
  renderDetail();
});

// 参加費保存
feeForm.addEventListener("submit", e => {
  e.preventDefault();

  const event = getCurrentEvent();
  if (!event) return;

  const attending = Number(attendingFeeInput.value);
  const absent = Number(absentFeeInput.value);

  if (
    !Number.isSafeInteger(attending) ||
    !Number.isSafeInteger(absent) ||
    attending < 0 ||
    absent < 0
  ) {
    feeMessage.textContent = "金額を正しく入力してください。";
    return;
  }

  event.fees = {
    attending,
    absent
  };

  updateEvent(event);
  renderDetail();

  feeMessage.textContent = "参加費を保存しました！";
});

// 参加登録URLをコピー
document.getElementById("copyUrlButton").addEventListener("click", async () => {
  const url = new URL(
    "join.html?id=" + encodeURIComponent(eventId),
    location.href
  ).href;

  try {
    await navigator.clipboard.writeText(url);
    alert("参加登録URLをコピーしました！");
  } catch {
    prompt("こちらのURLをコピーしてください", url);
  }
});

// イベント削除
document.getElementById("deleteEventButton").addEventListener("click", () => {
  const event = getCurrentEvent();
  if (!event) return;

  if (!confirm("このイベントと参加者情報を削除しますか？")) {
    return;
  }

  const events = getEvents().filter(
    item => String(item.id) !== eventId
  );

  saveEvents(events);
  location.href = "events.html";
});

renderDetail();

window.addEventListener("pageshow", renderDetail);
