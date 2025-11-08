// Weather Cards — Manual Entry
// LocalStorage key
const STORAGE_KEY = "manual-weather-cards:v1";

const form = document.getElementById("weather-form");
const cardsEl = document.getElementById("cards");
const emptyEl = document.getElementById("empty-state");
const clearAllBtn = document.getElementById("clear-all-btn");
const cityInput = document.getElementById("city");
const cityError = document.getElementById("city-error");
const formError = document.getElementById("form-error");

// Helpers
const isNumberish = (v) => v !== "" && !isNaN(Number(v));
const toInt = (v) => Math.round(Number(v));
const toOneDecimal = (v) => Math.round(Number(v) * 10) / 10;
const nowTs = () => Date.now();

function save(cards){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}
function load(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  }catch{ return []; }
}

function conditionToIcon(condText){
  const t = (condText || "").toLowerCase().trim();
  const svg = (path) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  // minimal, recognizable icons (single path per our tiny style)
  if(t.includes("rain") || t.includes("shower")) return svg("M7 10a5 5 0 0 1 10 0h1a3 3 0 0 1 0 6H6a3 3 0 0 1 0-6h1zm3 8l-2 3m6-3l-2 3");
  if(t.includes("storm") || t.includes("thunder")) return svg("M7 10a5 5 0 0 1 10 0h1a3 3 0 0 1 0 6H6a3 3 0 0 1 0-6h1zm5 2l-3 5h3l-2 4");
  if(t.includes("snow")) return svg("M12 2v20M4 12h16M6 6l12 12M6 18L18 6");
  if(t.includes("cloud")) return svg("M7 12a5 5 0 0 1 10 0h1a3 3 0 1 1 0 6H6a4 4 0 1 1 1-6h0");
  if(t.includes("fog") || t.includes("haze") || t.includes("mist") || t.includes("smoke")) return svg("M3 9h18M2 13h20M3 17h18");
  if(t.includes("wind") || t.includes("breeze")) return svg("M3 12h10a3 3 0 1 0 0-6M5 16h8a2 2 0 1 1 0 4");
  if(t.includes("overcast")) return svg("M7 12a5 5 0 0 1 10 0H6a4 4 0 1 1 1-6");
  if(t.includes("clear") || t.includes("sun") || t.includes("bright")) return svg("M12 4v-2M12 22v-2M4 12H2M22 12h-2M4.9 4.9L3.5 3.5M20.5 20.5l-1.4-1.4M4.9 19.1L3.5 20.5M20.5 3.5l-1.4 1.4M12 8a4 4 0 1 1 0 8a4 4 0 0 1 0-8");
  // default: partly sunny
  return svg("M12 8a4 4 0 1 1 0 8M4 12H2M22 12h-2M12 4V2M12 22v-2");
}

function relativeTime(ts){
  const diff = Math.max(0, nowTs() - ts);
  const sec = Math.round(diff/1000);
  if(sec < 60) return `${sec}s ago`;
  const min = Math.round(sec/60);
  if(min < 60) return `${min} min ago`;
  const hr = Math.round(min/60);
  if(hr < 24) return `${hr} hr${hr>1?'s':''} ago`;
  const d = Math.round(hr/24);
  return `${d} day${d>1?'s':''} ago`;
}

function render(){
  const cards = load();
  cardsEl.innerHTML = "";
  if(cards.length === 0){
    emptyEl.hidden = false;
    return;
  }
  emptyEl.hidden = true;

  const tpl = document.getElementById("card-template");
  cards.forEach((c, idx) => {
    const node = tpl.content.cloneNode(true);
    node.querySelector(".city").textContent = c.city;
    node.querySelector(".country").textContent = c.country ? c.country.toUpperCase() : "";
    const tempLabel = isNumberish(c.temp) ? `${toInt(c.temp)}${c.unit || '°C'}` : "—";
    node.querySelector(".temp").textContent = tempLabel;
    node.querySelector(".feels").textContent = isNumberish(c.feels) ? `Feels like ${toInt(c.feels)}${c.unit || '°C'}` : "";
    node.querySelector(".cond-icon").innerHTML = conditionToIcon(c.condition);
    node.querySelector(".cond-text").textContent = c.condition || "—";
    const hum = isNumberish(c.humidity) ? `${toInt(c.humidity)}%` : "—";
    node.querySelector(".humidity").textContent = hum;
    const wind = isNumberish(c.wind) ? `${toOneDecimal(c.wind)} ${c.unit === '°F' ? 'mph' : 'm/s'}` : "—";
    node.querySelector(".wind").textContent = wind;
    node.querySelector(".updated").textContent = `Updated ${relativeTime(c.updated)}`;

    node.querySelector(".remove").addEventListener("click", () => removeAt(idx));
    cardsEl.appendChild(node);
  });
}

function removeAt(i){
  const cards = load();
  cards.splice(i,1);
  save(cards);
  render();
}

function clearAll(){
  if(!confirm("Clear all cards? This cannot be undone.")) return;
  save([]);
  render();
}

function validate(formData){
  const city = formData.get("city").trim();
  if(city.length === 0){
    cityError.textContent = "City is required.";
    return { ok:false, error: "City is required." };
  }
  cityError.textContent = "";

  const numFields = ["temp","feels","humidity","wind"];
  for(const f of numFields){
    const v = formData.get(f).trim();
    if(v !== "" && isNaN(Number(v))){
      return { ok:false, error: `“${f}” should be a number.` };
    }
  }
  return { ok:true };
}

function toCard(formData){
  return {
    city: formData.get("city").trim(),
    country: formData.get("country").trim(),
    temp: formData.get("temp").trim(),
    unit: formData.get("unit"),
    feels: formData.get("feels").trim(),
    condition: formData.get("condition").trim(),
    humidity: formData.get("humidity").trim(),
    wind: formData.get("wind").trim(),
    updated: nowTs()
  };
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  formError.textContent = "";
  const fd = new FormData(form);
  const v = validate(fd);
  if(!v.ok){
    formError.textContent = v.error;
    return;
  }
  const card = toCard(fd);
  const cards = load();
  cards.unshift(card); // newest first
  save(cards);
  form.reset();
  // Keep default unit after reset
  document.getElementById("unit").value = card.unit || "°C";
  render();
  cityInput.focus();
});

clearAllBtn.addEventListener("click", clearAll);

// live relative time updater
setInterval(() => {
  const cards = load();
  if(cards.length === 0) return;
  // update only the labels, not re-render whole DOM to avoid jumps
  const updatedEls = document.querySelectorAll(".weather-card .updated");
  updatedEls.forEach((el, i) => {
    const c = cards[i];
    if(c) el.textContent = `Updated ${relativeTime(c.updated)}`;
  });
}, 30000); // every 30s

// boot
render();
