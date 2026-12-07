document.documentElement.classList.add("js");

const themeToggle = document.querySelector(".theme-toggle");
const themeLabel = document.querySelector(".theme-label");
const savedTheme = localStorage.getItem("druhuzivot-theme");

function setTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeLabel.textContent = isDark ? "Svetlý režim" : "Tmavý režim";
  themeToggle.setAttribute("aria-label", `Prepnúť na ${isDark ? "svetlý" : "tmavý"} režim`);
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.title = `Prepnúť na ${isDark ? "svetlý" : "tmavý"} režim`;
  document.querySelector('meta[name="theme-color"]').content = isDark ? "#0B1120" : "#FFFFFF";
}

setTheme(savedTheme === "dark" ? "dark" : "light");
themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(nextTheme);
  localStorage.setItem("druhuzivot-theme", nextTheme);
});

const readingProgress = document.querySelector("#reading-progress-bar");
let progressFrame = 0;

function updateReadingProgress() {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
  readingProgress.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  progressFrame = 0;
}

function scheduleProgressUpdate() {
  if (!progressFrame) progressFrame = window.requestAnimationFrame(updateReadingProgress);
}

window.addEventListener("scroll", scheduleProgressUpdate, { passive: true });
window.addEventListener("resize", scheduleProgressUpdate);
if ("ResizeObserver" in window) new ResizeObserver(scheduleProgressUpdate).observe(document.documentElement);
updateReadingProgress();

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Otvoriť navigáciu");
  mainNav.classList.remove("is-open");
}

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Otvoriť navigáciu" : "Zavrieť navigáciu");
  mainNav.classList.toggle("is-open", !isExpanded);
});

mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") closeMenu();
});

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    document.querySelectorAll(".filter-button").forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });
    document.querySelectorAll(".work-card").forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    });
  });
});

document.querySelectorAll(".work-image").forEach((comparison) => {
  const range = comparison.querySelector(".compare-range");
  const updateComparison = () => comparison.style.setProperty("--compare-position", `${range.value}%`);
  range.addEventListener("input", updateComparison);
  updateComparison();
});

const estimateTable = {
  chair: { min: 70, max: 150, weeks: [1, 2] },
  table: { min: 220, max: 480, weeks: [2, 4] },
  dresser: { min: 180, max: 420, weeks: [2, 4] },
  other: { min: 100, max: 300, weeks: [1, 3] }
};
const damageMultipliers = {
  light: { price: 0.65, weeks: 1 },
  medium: { price: 1, weeks: 1 },
  full: { price: 1.7, weeks: 2 }
};
const furnitureType = document.querySelector("#furniture-type");
const damageType = document.querySelector("#damage-type");
const transportInput = document.querySelector("#transport");
const estimatePrice = document.querySelector("#estimate-price");
const estimateTime = document.querySelector("#estimate-time");
const formatEuro = (amount) => `${Math.round(amount / 10) * 10} €`;

function updateEstimate() {
  const base = estimateTable[furnitureType.value];
  const damage = damageMultipliers[damageType.value];
  const transport = transportInput.checked ? 35 : 0;
  const minimum = Math.round(base.min * damage.price / 10) * 10 + transport;
  const maximum = Math.round(base.max * damage.price / 10) * 10 + transport;
  estimatePrice.textContent = `${formatEuro(minimum)} – ${formatEuro(maximum)}`;
  estimateTime.textContent = `${base.weeks[0] + damage.weeks - 1} – ${base.weeks[1] + damage.weeks - 1} ${base.weeks[1] + damage.weeks - 1 === 1 ? "týždeň" : "týždne"}`;
}

[furnitureType, damageType, transportInput].forEach((input) => input.addEventListener("change", updateEstimate));
updateEstimate();

const caseStudies = {
  chair: {
    category: "STOLIČKA / KRESLO",
    condition: "Povrch buku bol zašlý a miestami poškriabaný. Konštrukcia si vyžadovala kontrolu spojov a šetrné spevnenie.",
    method: "Ručné brúsenie, lokálne opravy a tvrdý voskový olej na zvýraznenie prirodzenej kresby buka.",
    duration: "Približne 2 týždne",
    price: "180 – 260 €",
    furniture: "chair"
  },
  table: {
    category: "JEDÁLENSKÝ STÔL",
    condition: "Doska mala uvoľnené miesta dyhy a viditeľné stopy dlhodobého používania. Zachovali sme pôvodný charakter masívu.",
    method: "Oprava a opätovné upevnenie dyhy, jemné prebrúsenie a matný prírodný olej.",
    duration: "Približne 3 – 4 týždne",
    price: "380 – 620 €",
    furniture: "table"
  },
  dresser: {
    category: "KOMODA",
    condition: "Povrch orechovej komody bol unavený, no pôvodná patina a detaily sa zachovali v dobrom stave.",
    method: "Lokálne čistenie, citlivé opravy a ručne nanášaná šelaková politúra.",
    duration: "Približne 3 týždne",
    price: "420 – 680 €",
    furniture: "dresser"
  }
};
const caseModal = document.querySelector("#case-modal");

document.querySelectorAll("[data-case-open]").forEach((button) => {
  button.addEventListener("click", () => {
    const study = caseStudies[button.dataset.caseOpen];
    const card = button.closest(".work-card");
    document.querySelector("#case-modal-type").textContent = study.category;
    document.querySelector("#case-modal-title").textContent = card.querySelector("h3").textContent;
    document.querySelector("#case-modal-condition").textContent = study.condition;
    document.querySelector("#case-modal-method").textContent = study.method;
    document.querySelector("#case-modal-duration").textContent = study.duration;
    document.querySelector("#case-modal-price").textContent = study.price;
    caseModal.dataset.furniture = study.furniture;
    caseModal.showModal();
  });
});

function closeCaseModal() {
  if (caseModal.open) caseModal.close();
}

document.querySelector(".case-modal-close").addEventListener("click", closeCaseModal);
document.querySelector(".case-quote-button").addEventListener("click", () => {
  furnitureType.value = caseModal.dataset.furniture;
  updateEstimate();
  closeCaseModal();
  const inquiry = document.querySelector("#dopyt");
  inquiry.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  window.setTimeout(() => furnitureType.focus({ preventScroll: true }), 350);
});
caseModal.addEventListener("click", (event) => {
  if (event.target === caseModal) closeCaseModal();
});

const finishOptions = {
  wax: {
    title: "Prírodný včelí vosk",
    description: "Zvýrazní kresbu dreva a zanechá príjemný, prirodzene matný povrch s jemným leskom.",
    durability: "Jemná · vyžaduje pravidelnú starostlivosť",
    use: "Dekoratívny nábytok a menej namáhané plochy"
  },
  osmo: {
    title: "Tvrdý voskový olej Osmo",
    description: "Preniká do dreva a vytvára odolný, ľahko udržiavateľný povrch, ktorý zachováva jeho prirodzený vzhľad.",
    durability: "Vysoká · vhodná na pravidelné používanie",
    use: "Stolové dosky, pracovné plochy a podlahy"
  },
  shellac: {
    title: "Šelaková politúra",
    description: "Tradičná ručná úprava s hĺbkou a teplým leskom, ktorá podčiarkne krásu staršieho nábytku.",
    durability: "Stredná · citlivá na teplo a alkohol",
    use: "Starožitnosti, komody a reprezentatívny nábytok"
  },
  stain: {
    title: "Morenie dub / orech",
    description: "Tónovacia úprava zjednotí alebo prehĺbi odtieň a pritom ponechá prirodzenú kresbu dreva viditeľnú.",
    durability: "Závisí od zvolenej ochrannej vrstvy",
    use: "Dubový a bukový nábytok pri zmene odtieňa"
  }
};

const finishButtons = Array.from(document.querySelectorAll(".finish-option"));

finishButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    const isActive = button.classList.contains("is-active");
    const finish = finishOptions[button.dataset.finish];
    finishButtons.forEach((option) => {
      const selected = option === button;
      option.classList.toggle("is-active", selected);
      option.setAttribute("aria-selected", String(selected));
      option.tabIndex = selected ? 0 : -1;
    });
    const detail = document.querySelector("#finish-detail");
    detail.setAttribute("aria-labelledby", button.id);
    document.querySelector("#finish-title").textContent = finish.title;
    document.querySelector("#finish-description").textContent = finish.description;
    document.querySelector("#finish-durability").textContent = finish.durability;
    document.querySelector("#finish-use").textContent = finish.use;
    if (!isActive) detail.animate([{ opacity: 0.55, transform: "translateY(4px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 220, easing: "ease-out" });
  });

  button.addEventListener("keydown", (event) => {
    const direction = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1
      : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1
        : event.key === "Home" ? -index
          : event.key === "End" ? finishButtons.length - index - 1
            : 0;
    if (!direction) return;
    event.preventDefault();
    const nextIndex = (index + direction + finishButtons.length) % finishButtons.length;
    finishButtons[nextIndex].focus();
    finishButtons[nextIndex].click();
  });
});

const photosInput = document.querySelector("#photos");
const fileList = document.querySelector("#file-list");
const previews = document.querySelector("#photo-previews");
const form = document.querySelector("#quote-form");
const modal = document.querySelector("#confirmation-modal");
const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
let previewUrls = [];

function clearPreviews() {
  previewUrls.forEach((url) => URL.revokeObjectURL(url));
  previewUrls = [];
  previews.replaceChildren();
}

photosInput.addEventListener("change", () => {
  const files = Array.from(photosInput.files);
  const invalidFile = files.find((file) => !allowedTypes.includes(file.type));
  const oversizedFile = files.find((file) => file.size > 10 * 1024 * 1024);
  clearPreviews();

  if (files.length > 3 || invalidFile || oversizedFile) {
    photosInput.value = "";
    photosInput.setCustomValidity("Vyberte najviac 3 obrázky JPG, PNG alebo WebP do 10 MB.");
    fileList.textContent = files.length > 3
      ? "Vyberte najviac 3 fotografie."
      : invalidFile
        ? "Použite súbory JPG, PNG alebo WebP."
        : "Každá fotografia môže mať najviac 10 MB.";
    fileList.classList.add("has-error");
    return;
  }

  photosInput.setCustomValidity("");
  fileList.classList.remove("has-error");
  fileList.textContent = files.length ? `${files.length} ${files.length === 1 ? "fotografia vybraná" : "fotografie vybrané"}.` : "Fotografie pomôžu spresniť odhad.";
  files.forEach((file) => {
    const url = URL.createObjectURL(file);
    previewUrls.push(url);
    const thumbnail = document.createElement("span");
    thumbnail.className = "photo-preview";
    const image = document.createElement("img");
    image.src = url;
    image.alt = `Náhľad fotografie: ${file.name}`;
    thumbnail.append(image);
    previews.append(thumbnail);
  });
});

document.querySelectorAll("[data-request]").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelector("#request-type").value = link.dataset.request;
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const formData = new FormData(form);
  const name = formData.get("name").trim();
  const furnitureLabel = furnitureType.options[furnitureType.selectedIndex].text;
  const damageLabel = damageType.options[damageType.selectedIndex].text;
  const requestLabel = formData.get("requestType") === "partnership" ? "B2B spolupráca" : "Renovácia nábytku";
  const details = [
    `Typ dopytu: ${requestLabel}`,
    `Nábytok: ${furnitureLabel}`,
    `Rozsah prác: ${damageLabel}`,
    `Odhad: ${estimatePrice.textContent} · ${estimateTime.textContent}`,
    `Doprava: ${transportInput.checked ? "Áno (+35 €)" : "Nie"}`,
    `Osobná obhliadka: ${document.querySelector("#inspection").checked ? "Áno" : "Nie"}`,
    `E-mail: ${formData.get("email")}`,
    `Fotografie: ${photosInput.files.length}`
  ];
  document.querySelector("#modal-name").textContent = name;
  document.querySelector("#modal-summary").textContent = details.join("\n");
  modal.showModal();
});

function closeModal() {
  if (modal.open) modal.close();
}

document.querySelector(".modal-close").addEventListener("click", closeModal);
document.querySelector(".modal-done").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
