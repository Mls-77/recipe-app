const API = "https://www.themealdb.com/api/json/v1/1/"; // free public test key "1"
const $ = (id) => document.getElementById(id);

async function api(path) {
  const res = await fetch(API + path);
  if (!res.ok) throw new Error("Request failed");
  return (await res.json()).meals; // null when nothing found
}

// TheMealDB stores ingredients as strIngredient1..20 and strMeasure1..20
function ingredients(m) {
  const list = [];
  for (let i = 1; i <= 20; i++) {
    const name = (m["strIngredient" + i] || "").trim();
    if (name) list.push(((m["strMeasure" + i] || "").trim() + " " + name).trim());
  }
  return list;
}

function showCards(meals) {
  const grid = $("grid");
  grid.textContent = "";
  meals.forEach((m) => {
    const b = document.createElement("button");
    b.className = "card";
    b.type = "button";
    const img = document.createElement("img");
    img.src = m.strMealThumb + "/preview"; img.alt = m.strMeal; img.loading = "lazy";
    const t = document.createElement("div"); t.className = "t"; t.textContent = m.strMeal;
    const s = document.createElement("div"); s.className = "m"; s.textContent = [m.strCategory, m.strArea].filter(Boolean).join(", ");
    b.append(img, t, s);
    b.onclick = () => openMeal(m);
    grid.appendChild(b);
  });
}

function openMeal(m) {
  const body = $("dlgBody");
  body.textContent = "";
  const close = document.createElement("button");
  close.className = "close alt"; close.textContent = "Close";
  close.onclick = () => $("dlg").close();
  const img = document.createElement("img"); img.src = m.strMealThumb; img.alt = m.strMeal;
  const h = document.createElement("h2"); h.textContent = m.strMeal;
  const h3a = document.createElement("h3"); h3a.textContent = "Ingredients";
  const ul = document.createElement("ul"); ul.className = "ing";
  ingredients(m).forEach((x) => { const li = document.createElement("li"); li.textContent = x; ul.appendChild(li); });
  const h3b = document.createElement("h3"); h3b.textContent = "Instructions";
  const p = document.createElement("p"); p.className = "steps"; p.textContent = m.strInstructions;
  body.append(close, img, h, h3a, ul, h3b, p);
  if (m.strYoutube && m.strYoutube.startsWith("https://")) {
    const a = document.createElement("a"); a.href = m.strYoutube; a.target = "_blank"; a.rel = "noopener";
    a.textContent = "Watch the video"; body.appendChild(a);
  }
  $("dlg").showModal();
}

async function run(fn, emptyMsg) {
  $("status").textContent = "Loading...";
  $("grid").textContent = "";
  try {
    const meals = await fn();
    if (!meals) { $("status").textContent = emptyMsg; return; }
    $("status").textContent = meals.length + (meals.length === 1 ? " recipe found" : " recipes found");
    showCards(meals);
  } catch (e) {
    $("status").textContent = "Could not load recipes. Check your connection and try again.";
  }
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = $("q").value.trim();
  if (q) run(() => api("search.php?s=" + encodeURIComponent(q)), "No recipes found. Try another word, for example \"chicken\".");
});
$("random").onclick = () => run(() => api("random.php"), "No recipe found.");

run(() => api("search.php?s=chicken"), "No recipes found.");
