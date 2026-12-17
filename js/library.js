const BOOKS = [
  { id: "1", title: "Портрет Дориана Грея", author: "Оскар Уайльд", distance: 3.0, genre: "Классика", lang: "Русский", cond: "Видавшая виды", 
    cover: "assets/Дориан.jpg" },
  { id: "2", title: "Великий Гэтсби", author: "Ф. Фицджеральд", distance: 1.5, genre: "Роман", lang: "Русский", cond: "Новая", 
    cover: "assets/Гэтсби.jpg" },
  { id: "3", title: "Дюна", author: "Фрэнк Герберт", distance: 1.6, genre: "Фантастика", lang: "Русский", cond: "Новая", 
    cover: "assets/Дюна.jpg" },
  { id: "4", title: "Убийство в \"Восточном экспрессе\"", author: "Агата Кристи", distance: 1.0, genre: "Детектив", lang: "Русский", cond: "Новая", 
    cover: "assets/Убийство.jpg" },
  { id: "5", title: "Цветы для Элджернона", author: "Дэниел Киз", distance: 1.9, genre: "Проза", lang: "Русский", cond: "Новая", 
    cover: "assets/Цветы.jpg" },
  { id: "6", title: "Сияние", author: "Стивен Кинг", distance: 1.1, genre: "Ужасы", lang: "Русский", cond: "Видавшая виды", 
    cover: "assets/Сияние.jpg" },
  { id: "7", title: "Мастер и Маргарита", author: "Михаил Булгаков", distance: 3.5, genre: "Классика", lang: "Русский", cond: "Видавшая виды", 
    cover: "assets/Мастер_и_Маргарита.jpg" },
  { id: "8", title: "Грозовой перевал", author: "Эмили Бронте", distance: 3.9, genre: "Классика", lang: "Английский", cond: "Новая", 
    cover: "assets/Перевал.jpg" },
  { id: "9", title: "Преступление и наказание", author: "Федор Достоевский", distance: 3.7, genre: "Классика", lang: "Русский", cond: "Видавшая виды", 
    cover: "assets/Преступл.jpg" },
];

/* ОПТИМИЗАЦИЯ 1: результаты повторяющихся запросов к DOM сохраняются */
const domCache = {};

function getCached(key, selector) {
  if (!(key in domCache)) domCache[key] = document.querySelector(selector);
  return domCache[key];
}

function getCheckedValues(name) {
  const key = "inputs:" + name;
  let inputs = domCache[key];
  if (!inputs) {
    inputs = domCache[key] = [...document.querySelectorAll(`input[name="${name}"]`)];
  }
  return inputs.filter(i => i.checked).map(i => i.value);
}

/* ОПТИМИЗАЦИЯ 1: поисковые строки (название + автор) вычисляются один раз
   при загрузке, а не заново для каждой книги при каждом нажатии клавиши */
const SEARCH_INDEX = BOOKS.map(b => ({
  book: b,
  haystack: (b.title + " " + b.author).toLowerCase(),
}));

function applyFilters() {
  const q = (getCached("search", "[data-library-search]")?.value || "").trim().toLowerCase();
  const genres = new Set(getCheckedValues("genre"));
  const langs = new Set(getCheckedValues("lang"));
  const conds = new Set(getCheckedValues("cond"));

  const result = SEARCH_INDEX
    .filter(({ book: b, haystack }) => {
      const matchesQ = !q || haystack.includes(q);
      const matchesGenre = genres.size === 0 || genres.has(b.genre);
      const matchesLang = langs.size === 0 || langs.has(b.lang);
      const matchesCond = conds.size === 0 || conds.has(b.cond);
      return matchesQ && matchesGenre && matchesLang && matchesCond;
    })
    .map(({ book }) => book);
  return result;
}

function render(list) {
  const grid = getCached("grid", "[data-grid]");
  if (!grid) return;

  grid.innerHTML = list.map(b => `
    
    <article class="card book-card" data-book-card>
    <a href="book-details.html?id=${encodeURIComponent(b.id)}">
      <div class="cover">
        <img src="${b.cover}" alt="Обложка: ${b.title}">
      </div>
    
      <p class="title">${b.title}</p>
    </a>
      <p class="author">${b.author}</p>
      <p class="distance">${b.distance} км от вас</p>
    
      

      <button class="icon-btn icon-heart" type="button" data-fav-toggle
        data-book-id="${b.id}" aria-label="Добавить в избранное">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 21s-7.2-4.7-9.6-8.5C.2 9.1 1.6 5.6 5 4.7c2-.5 4 .3 5.1 2 1.1-1.7 3.1-2.5 5.1-2 3.4.9 4.8 4.4 2.6 7.8C19.2 16.3 12 21 12 21z" />
        </svg>
      </button>
    </article>
    
  `).join("");
  window.BS?.syncFavoriteButtons(grid);
}

function syncFromQueryString() {
  const url = new URL(window.location.href);
  const q = url.searchParams.get("q");
  const input = document.querySelector("[data-library-search]");
  if (q && input) input.value = q;
}

/* ОПТИМИЗАЦИЯ 2 (Вариант А — Debounce): итоговый результат после паузы.
   Поиск при вводе не пересчитывается на каждое нажатие клавиши. */
function debounce(fn, delay) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
}

function wire() {
  const input = document.querySelector("[data-library-search]");
  const filters = document.querySelector("[data-filters]");

  const update = () => render(applyFilters());

  input?.addEventListener("input", debounce(update, 300));
  filters?.addEventListener("change", update);

  syncFromQueryString();
  update();
}

document.addEventListener("DOMContentLoaded", wire);

function initFilters() {
    const sidebar = document.querySelector('[data-filters]');
    const toggle = document.querySelector('[data-filter-toggle]');

    if (sidebar && toggle) {
        toggle.addEventListener('click', () => {
            sidebar.classList.toggle('is-open');
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initFilters();  // Инициализация сворачивания фильтров
});
