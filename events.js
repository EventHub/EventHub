
const eventsList = document.getElementById("eventsList");
const eventForm = document.getElementById("eventForm");
const addButton = document.getElementById("addButton");
const cancelButton = document.getElementById("cancelButton");

function getEvents() {
  return JSON.parse(localStorage.getItem("events")) || [];
}

function saveEvents(events) {
  localStorage.setItem("events", JSON.stringify(events));
}

function renderEvents() {
  const events = getEvents();

  eventsList.innerHTML = "";

  if (events.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "まだイベントがありません。";
    eventsList.appendChild(empty);
    return;
  }

  events.forEach(event => {
    const attendees = Array.isArray(event.attendees)
      ? event.attendees
      : [];

    const participants = attendees.filter(
      person => person.attendance === "参加"
    ).length;

    const card = document.createElement("div");
    card.className = "event-card";

    const name = document.createElement("h3");
    name.textContent = event.name;

    const date = document.createElement("p");
    date.textContent = "開催日：" + event.date;

    const place = document.createElement("p");
    place.textContent = "開催場所：" + event.place;

    const count = document.createElement("p");
    count.textContent = "参加予定：" + participants + "人";

    const detailLink = document.createElement("a");
    detailLink.href =
      "event-detail.html?id=" + encodeURIComponent(event.id);
    detailLink.textContent = "イベント詳細・管理 →";

    card.append(name, date, place, count, detailLink);
    eventsList.appendChild(card);
  });
}

addButton.addEventListener("click", () => {
  eventForm.hidden = false;
  eventForm.scrollIntoView({ behavior: "smooth" });
});

cancelButton.addEventListener("click", () => {
  eventForm.reset();
  eventForm.hidden = true;
});

eventForm.addEventListener("submit", e => {
  e.preventDefault();

  const events = getEvents();

  const newEvent = {
    id: Date.now(),
    name: document.getElementById("eventName").value.trim(),
    date: document.getElementById("eventDate").value,
    place: document.getElementById("eventPlace").value.trim(),
    participants: 0,
    attendees: []
  };

  if (!newEvent.name || !newEvent.date || !newEvent.place) {
    return;
  }

  events.push(newEvent);
  saveEvents(events);

  eventForm.reset();
  eventForm.hidden = true;

  renderEvents();
});

renderEvents();

window.addEventListener("pageshow", renderEvents);
