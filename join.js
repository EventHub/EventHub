
const params = new URLSearchParams(location.search);
const eventId = params.get("id");

const events = JSON.parse(localStorage.getItem("events")) || [];
const event = events.find(item => String(item.id) === eventId);

const title = document.getElementById("eventTitle");
const date = document.getElementById("eventDate");
const place = document.getElementById("eventPlace");
const form = document.getElementById("joinForm");
const message = document.getElementById("message");

if (!event) {
  title.textContent = "イベントが見つかりません";
  document.getElementById("registrationArea").hidden = true;
} else {
  title.textContent = event.name;
  date.textContent = "開催日：" + event.date;
  place.textContent = "開催場所：" + event.place;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  if (!event) return;

  const name = document.getElementById("participantName").value.trim();
  const attendance = document.getElementById("attendance").value;

  if (!name) return;

  const latestEvents =
    JSON.parse(localStorage.getItem("events")) || [];

  const target = latestEvents.find(
    item => String(item.id) === eventId
  );

  if (!target) {
    message.textContent = "イベントが見つかりません。";
    return;
  }

  if (!Array.isArray(target.attendees)) {
    target.attendees = [];
  }

  target.attendees.push({
    name: name,
    attendance: attendance
  });

  target.participants = target.attendees.filter(
    person => person.attendance === "参加"
  ).length;

 localStorage.setItem("events", JSON.stringify(latestEvents));

message.textContent = "回答を登録しました！";
form.hidden = true;

const homeLink = document.createElement("a");
homeLink.href = "index.html";
homeLink.textContent = "ホーム画面に戻る";
homeLink.className = "home-button";

message.appendChild(document.createElement("br"));
message.appendChild(document.createElement("br"));
message.appendChild(homeLink);
});
