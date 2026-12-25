// To use your own photos, replace src with e.g. "images/forest.jpg"


const photo = (id) => `https://picsum.photos/id/${id}/1200/900`;

const images = [
  { title: "Forest",       category: "nature",  src: photo(10) },
  { title: "River valley", category: "nature",  src: photo(1015) },
  { title: "Mountains",    category: "nature",  src: photo(1018) },
  { title: "City lights",  category: "city",    src: photo(122) },
  { title: "Buildings",    category: "city",    src: photo(1067) },
  { title: "Castle",       category: "city",    src: photo(1040) },
  { title: "Puppy",        category: "animals", src: photo(237) },
  { title: "Pug",          category: "animals", src: photo(1025) },
  { title: "Lioness",      category: "animals", src: photo(1074) },
  { title: "river",        category:"nature", src:photo(1003)},
    { title: "elephant",     category:"animals", src:photo(1002)},
];
const $ = (id) => document.getElementById(id);
const gallery = $("gallery"), lightbox = $("lightbox"), large = $("large");

let visible = [...images]; // images in the selected category
let current = 0;

// Build the cards
images.forEach((image) => {
  const card = document.createElement("button");
  card.className = "card";
  card.innerHTML = `<img src="${image.src}" alt="${image.title}" loading="lazy"><span>${image.title}</span>`;
  card.addEventListener("click", () => {
    show(visible.indexOf(image));
    lightbox.showModal();
  });
  image.card = card;
  gallery.appendChild(card);
});

// Show one image; the index wraps around at both ends
function show(index) {
  current = (index + visible.length) % visible.length;
  const image = visible[current];
  large.classList.add("loading");
  large.src = image.src;
  large.alt = image.title;
  $("caption").textContent = `${image.title} (${current + 1} of ${visible.length})`;
}
large.addEventListener("load", () => large.classList.remove("loading"));
large.addEventListener("error", () => large.classList.remove("loading"));

// Category filtering
$("categories").addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  document.querySelectorAll("#categories button").forEach((b) => {
    b.classList.toggle("active", b === button);
    b.setAttribute("aria-pressed", b === button);
  });
  const category = button.dataset.category;
  images.forEach((img) => {
    img.card.hidden = category !== "all" && img.category !== category;
  });
  visible = images.filter((img) => !img.card.hidden);
});

// Navigation
$("prev").addEventListener("click", () => show(current - 1));
$("next").addEventListener("click", () => show(current + 1));
$("close").addEventListener("click", () => lightbox.close());
$("effect").addEventListener("change", (e) => (large.style.filter = e.target.value));

// Keyboard (Esc is handled by <dialog> itself)
lightbox.addEventListener("keydown", (e) => {
  if (e.target.tagName === "SELECT") return;
  if (e.key === "ArrowLeft") show(current - 1);
  if (e.key === "ArrowRight") show(current + 1);
});

// Swipe on touch screens
let startX = 0;
lightbox.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX));
lightbox.addEventListener("touchend", (e) => {
  const distance = e.changedTouches[0].clientX - startX;
  if (Math.abs(distance) > 50) show(current + (distance < 0 ? 1 : -1));
});