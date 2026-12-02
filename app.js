// Número do WhatsApp da Aurora (só dígitos, com 55 + DDD). Vazio: o WhatsApp abre e a pessoa escolhe o contato.
const WHATSAPP = "";

const PRICES = {
  "Chaveiro inicial": 16, "Caneta personalizada": 12, "Marca-página": 20, "Dominó personalizado": 120,
  "Kit Delicado": 26, "Kit Leitura": 30, "Kit Charme": 35, "Kit Completo": 45,
};

const form = document.getElementById("encomenda");
const peca = document.getElementById("peca");
const nome = document.getElementById("nome");
const cores = document.getElementById("cores");
const pecaField = peca.closest(".field");
const pieces = [...document.querySelectorAll(".piece")];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

function swing(el) {
  if (reduced) return;
  el.classList.remove("is-swinging");
  void el.offsetWidth;
  el.classList.add("is-swinging");
}

function choose(item, { focusName = true } = {}) {
  peca.value = item;
  pieces.forEach((p) => p.classList.toggle("is-picked", p.dataset.item === item));
  pecaField.classList.remove("is-written");
  void pecaField.offsetWidth;
  pecaField.classList.add("is-written");
  if (focusName) {
    const slipTop = form.getBoundingClientRect().top;
    if (slipTop < 0 || slipTop > innerHeight * 0.7) form.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    nome.focus({ preventScroll: true });
  }
}

pieces.forEach((p) => {
  p.addEventListener("click", () => { swing(p); choose(p.dataset.item); });
  p.addEventListener("animationend", () => p.classList.remove("is-swinging"));
});
document.querySelectorAll(".kit").forEach((k) => k.addEventListener("click", () => choose(k.dataset.item)));
peca.addEventListener("change", () => choose(peca.value, { focusName: false }));

// colour dots write into the free-text Cores field (and toggle back out)
document.querySelectorAll(".swatch").forEach((sw) => {
  sw.setAttribute("aria-pressed", "false");
  sw.addEventListener("click", () => {
    const color = sw.dataset.color;
    const list = cores.value.split(/\s*,\s*|\s+e\s+/).map((c) => c.trim()).filter(Boolean);
    const i = list.indexOf(color);
    if (i >= 0) list.splice(i, 1); else list.push(color);
    cores.value = list.length > 1 ? list.slice(0, -1).join(", ") + " e " + list.at(-1) : (list[0] || "");
    document.querySelectorAll(".swatch").forEach((s) => s.setAttribute("aria-pressed", String(list.includes(s.dataset.color))));
  });
});
cores.addEventListener("input", () => {
  const list = cores.value.toLowerCase().split(/\s*,\s*|\s+e\s+/).map((c) => c.trim());
  document.querySelectorAll(".swatch").forEach((s) => s.setAttribute("aria-pressed", String(list.includes(s.dataset.color))));
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const item = peca.value;
  const lines = [
    "Oi, Aurora! Quero encomendar:",
    `• Peça: ${item} (R$ ${PRICES[item]})`,
    `• Nome: ${nome.value.trim() || "(vou combinar)"}`,
    `• Cores: ${cores.value.trim() || "(quero sugestão)"}`,
  ];
  const text = encodeURIComponent(lines.join("\n"));
  const url = WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${text}` : `https://wa.me/?text=${text}`;
  window.open(url, "_blank", "noopener");
});

// the stand settles once on arrival: each piece sways on its hook, staggered
if (!reduced) {
  pieces.forEach((p, i) => setTimeout(() => swing(p), 250 + i * 140));
}
