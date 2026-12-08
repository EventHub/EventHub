
const eventForm = document.getElementById("eventForm");
const eventList = document.getElementById("eventList");
const addButton = document.getElementById("addButton");
const cancelButton = document.getElementById("cancelButton");

let events = JSON.parse(localStorage.getItem("events")) || [];

events = events.map(event => ({
  ...event,
  attendees: Array.isArray(event.attendees)
    ? event.attendees
    : [],
  participants: Array.isArray(event.attendees)
    ? event.attendees.filter(p => p.attendance === "参加").length
    : (event.participants || 0)
}));

function saveEvents() {
  localStorage.setItem("events", JSON.stringify(events));
}

function renderEvents() {
  eventList.innerHTML = "";

  document.getElementById("eventCount").textContent =
    events.length;

  const total = events.reduce(
    (sum, event) => sum + event.participants, 0
  );

  document.getElementById("participantCount").textContent =
    total;

  if (events.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "まだイベントがありません。";
    eventList.appendChild(empty);
    return;
  }

  events.forEach(event => {
    const card = document.createElement("div");
    card.className = "event-card";

    const name = document.createElement("h3");
    name.textContent = event.name;

    const date = document.createElement("p");
    date.textContent = "開催日：" + event.date;

    const place = document.createElement("p");
    place.textContent = "場所：" + event.place;

    const participants = document.createElement("p");
    participants.textContent =
      "参加予定：" + event.participants + "人";

    const link = document.createElement("a");
    link.href = "join.html?id=" + encodeURIComponent(event.id);
    link.textContent = "参加登録ページを開く";

    const copyButton = document.createElement("button");
    copyButton.textContent = "URLをコピー";

    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(
          new URL(link.href, location.href).href
        );
        copyButton.textContent = "コピーしました！";
      } catch {
        copyButton.textContent = "コピーできませんでした";
      }
    });

    card.append(name, date, place, participants, link, copyButton);
    eventList.appendChild(card);
  });
}

addButton.addEventListener("click", () => {
  eventForm.hidden = false;
});

cancelButton.addEventListener("click", () => {
  eventForm.reset();
  eventForm.hidden = true;
});

eventForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const newEvent = {
    id: Date.now(),
    name: document.getElementById("eventName").value.trim(),
    date: document.getElementById("eventDate").value,
    place: document.getElementById("eventPlace").value.trim(),
    participants: 0,
    attendees: []
  };

  events.push(newEvent);
  saveEvents();
  renderEvents();

  eventForm.reset();
  eventForm.hidden = true;
});

saveEvents();
renderEvents();
