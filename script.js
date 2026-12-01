const config = window.BAKERY_CONFIG || {};
const textValue = (value, fallback = "") =>
  typeof value === "string" && value.trim() ? value.trim() : fallback;

function safeUrl(value, protocols) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value.trim(), window.location.href);
    return protocols.includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function setContactLink(selector, value, protocols) {
  const link = document.querySelector(selector);
  const href = safeUrl(value, protocols);
  if (!link || !href) return false;
  link.href = href;
  link.hidden = false;
  return true;
}

function validPhone(value) {
  if (typeof value !== "string" || !/^\+?[0-9\s().-]+$/.test(value.trim())) return false;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

function validEmail(value) {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

const name = textValue(config.name, "MAISON CRUMB");
document.title = `${name} | ${textValue(config.title, "Sample Bakery & Café Website")}`;
document.querySelector('meta[name="description"]')?.setAttribute(
  "content",
  textValue(config.description, "An illustrative bakery and café website concept.")
);
document.querySelectorAll(".brand-name").forEach((element) => { element.textContent = name; });
document.querySelectorAll(".brand[aria-label]").forEach((element) => {
  element.setAttribute("aria-label", `${name} home`);
});
const announcement = textValue(config.announcement);
if (announcement) {
  const label = document.querySelector(".announcement span:first-child");
  if (label) label.textContent = announcement;
} else {
  document.querySelector("[data-demo-notice]")?.remove();
}

const menuList = document.querySelector("#menu-list");
(Array.isArray(config.menu) ? config.menu : []).forEach((group, groupIndex) => {
  if (!group || !textValue(group.name)) return;
  const section = document.createElement("section");
  section.className = "menu-group";
  const heading = document.createElement("div");
  heading.className = "menu-group-heading";
  const number = document.createElement("span");
  number.className = "menu-number";
  number.textContent = String(groupIndex + 1).padStart(2, "0");
  const title = document.createElement("h3");
  title.textContent = group.name.trim();
  const description = document.createElement("p");
  description.textContent = textValue(group.description);
  heading.append(number, title, description);
  section.append(heading);

  const items = document.createElement("div");
  items.className = "menu-items";
  (Array.isArray(group.items) ? group.items : []).forEach((item) => {
    if (!item || !textValue(item.name)) return;
    const row = document.createElement("article");
    row.className = "menu-item";
    const itemTitle = document.createElement("h4");
    itemTitle.textContent = item.name.trim();
    const price = document.createElement("span");
    price.className = "item-price";
    price.textContent = textValue(item.price, "Sample price");
    const detail = document.createElement("p");
    detail.textContent = textValue(item.description);
    row.append(itemTitle, price, detail);
    items.append(row);
  });
  section.append(items);
  menuList?.append(section);
});

const featuredList = document.querySelector("#featured-list");
(Array.isArray(config.featured) ? config.featured : []).forEach((item, index) => {
  if (!item || !textValue(item.name)) return;
  const card = document.createElement("article");
  card.className = `featured-card featured-card-${index + 1}`;
  const art = document.createElement("div");
  art.className = `featured-art featured-art-${index + 1}`;
  art.setAttribute("role", "img");
  art.setAttribute("aria-label", `Original illustrative artwork for ${item.name}`);
  const label = document.createElement("span");
  label.textContent = "Illustrative artwork";
  const body = document.createElement("div");
  body.className = "featured-copy";
  const title = document.createElement("h3");
  title.textContent = item.name.trim();
  const description = document.createElement("p");
  description.textContent = textValue(item.description);
  const price = document.createElement("span");
  price.className = "featured-price";
  price.textContent = textValue(item.price, "Sample price");
  body.append(title, description, price);
  art.append(label);
  card.append(art, body);
  featuredList?.append(card);
});

const galleryList = document.querySelector("#gallery-list");
const galleryItems = Array.isArray(config.gallery) ? config.gallery : [];
const placeholderLabels = ["The pastry counter", "A loaf for the table", "Coffee & a little treat", "Sweet afternoon"];
let galleryImageCount = 0;
galleryItems.forEach((item, index) => {
  const src = item && safeUrl(item.src, ["https:", "http:"]);
  if (!src) return;
  const figure = document.createElement("figure");
  figure.className = `gallery-item gallery-photo gallery-item-${index + 1}`;
  const image = document.createElement("img");
  image.src = src;
  image.alt = textValue(item.alt, `Bakery gallery image ${index + 1}`);
  image.loading = "lazy";
  image.decoding = "async";
  figure.append(image);
  galleryList?.append(figure);
  galleryImageCount += 1;
});
if (galleryImageCount === 0) {
  placeholderLabels.forEach((label, index) => {
    const figure = document.createElement("figure");
    figure.className = `gallery-item gallery-placeholder gallery-item-${index + 1}`;
    figure.setAttribute("role", "img");
    figure.setAttribute("aria-label", `Original decorative placeholder: ${label}`);
    const caption = document.createElement("figcaption");
    caption.textContent = label;
    figure.append(caption);
    galleryList?.append(figure);
  });
}

const address = textValue(config.address);
const addressElement = document.querySelector("[data-address]");
if (addressElement) addressElement.textContent = address || "Location details are not available in this sample.";
const mapLink = document.querySelector("[data-map-link]");
if (address && setContactLink("[data-map-link]", config.mapUrl, ["https:"]) && mapLink) {
  mapLink.hidden = false;
}

const phone = textValue(config.phone);
const email = textValue(config.email);
const phoneNumber = validPhone(phone) ? phone.replace(/[^\d+]/g, "") : "";
const hasPhone = setContactLink("[data-phone-link]", phoneNumber ? `tel:${phoneNumber}` : "", ["tel:"]);
const hasEmail = validEmail(email) && setContactLink("[data-email-link]", `mailto:${email.trim()}`, ["mailto:"]);
const phoneLink = document.querySelector("[data-phone-link]");
const emailLink = document.querySelector("[data-email-link]");
if (hasPhone && phoneLink) phoneLink.textContent = phone;
if (hasEmail && emailLink) emailLink.textContent = email;
document.querySelector("[data-contact-placeholder]")?.toggleAttribute("hidden", hasPhone || hasEmail);

const hoursList = document.querySelector("#hours-list");
(Array.isArray(config.hours) ? config.hours : []).forEach((item) => {
  if (!item || !textValue(item.day) || !textValue(item.time)) return;
  const row = document.createElement("li");
  const day = document.createElement("span");
  const time = document.createElement("span");
  day.textContent = item.day.trim();
  time.textContent = item.time.trim();
  row.append(day, time);
  hoursList?.append(row);
});
document.querySelector("[data-hours-placeholder]")?.toggleAttribute("hidden", Boolean(hoursList?.children.length));

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
function setMenuOpen(isOpen) {
  if (!menuToggle || !nav) return;
  nav.classList.toggle("is-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.textContent = isOpen ? "×" : "☰";
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
}
menuToggle?.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});
nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenuOpen(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle?.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});
window.matchMedia("(max-width: 900px)").addEventListener("change", () => setMenuOpen(false));
