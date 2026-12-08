
const eventList = document.getElementById("eventList");

function getEvents() {
  return JSON.parse(localStorage.getItem("events")) || [];
}

function renderHome() {
  const events = getEvents();

  const normalizedEvents = events.map(event => {
    const attendees = Array.isArray(event.attendees)
      ? event.attendees
      : [];

    return {
      ...event,
      attendees,
      participants: attendees.filter(
        person => person.attendance === "参加"
      ).length
    };
  });

  document.getElementById("eventCount").textContent =
    events.length;

  const total = normalizedEvents.reduce(
    (sum, event) => sum + event.participants,
    0
  );

  document.getElementById("participantCount").textContent =
    total;

  eventList.innerHTML = "";

  if (events.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "まだイベントがありません。イベント一覧から作成できます。";
    eventList.appendChild(empty);
    return;
  }

  normalizedEvents.slice(-3).reverse().forEach(event => {
    const card = document.createElement("div");
    card.className = "event-card";

    const name = document.createElement("h3");
    name.textContent = event.name;

    const date = document.createElement("p");
    date.textContent = "開催日：" + event.date;

    const place = document.createElement("p");
    place.textContent = "場所：" + event.place;

    const count = document.createElement("p");
    count.textContent = "参加予定：" + event.participants + "人";

    const link = document.createElement("a");
    link.href = "event-detail.html?id=" +
      encodeURIComponent(event.id);
    link.textContent = "詳細を見る →";

    card.append(name, date, place, count, link);
    eventList.appendChild(card);
  });
}

renderHome();

window.addEventListener("pageshow", renderHome);

window.addEventListener("storage", renderHome);
