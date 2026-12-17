const canvas = document.querySelector("#code-rain");
const context = canvas.getContext("2d");
const symbols = ["0", "1", "{", "}", "<", ">", "/", "=", ";", "const", "()", "=>"];
let columns = [];
let frame = 0;
let animationFrame;

function resizeCanvas() {
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * scale;
  canvas.height = window.innerHeight * scale;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  columns = Array.from({ length: Math.ceil(window.innerWidth / 22) }, () =>
    Math.random() * -window.innerHeight / 13,
  );
}

function drawCodeRain() {
  frame += 1;
  if (frame % 2 !== 0) {
    animationFrame = requestAnimationFrame(drawCodeRain);
    return;
  }

  context.fillStyle = "rgba(11, 11, 11, 0.12)";
  context.fillRect(0, 0, window.innerWidth, window.innerHeight);
  context.font = "9px 'DM Mono', monospace";

  columns.forEach((y, index) => {
    const symbol = symbols[Math.floor(Math.random() * symbols.length)];
    const x = index * 22;
    const highlight = index % 8 === 0;
    context.fillStyle = highlight ? "rgba(255, 106, 42, 0.32)" : "rgba(166, 160, 148, 0.24)";
    context.fillText(symbol, x, y * 13);
    columns[index] = y * 13 > window.innerHeight + 20 && Math.random() > 0.98 ? -2 : y + 0.58;
  });

  animationFrame = requestAnimationFrame(drawCodeRain);
}

if (context && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  resizeCanvas();
  drawCodeRain();
  window.addEventListener("resize", resizeCanvas);
}

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#main-nav");
const profilePhoto = document.querySelector(".profile-photo");
const profileFallback = document.querySelector(".profile-fallback");

function showProfileFallback() {
  profileFallback.hidden = false;
  profilePhoto.hidden = true;
}

profilePhoto.addEventListener("error", showProfileFallback);
if (profilePhoto.complete && profilePhoto.naturalWidth === 0) showProfileFallback();

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  navigation.classList.toggle("open", !isOpen);
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    navigation.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  }
});

const educationCards = document.querySelector("#education-cards");
const dragStatus = document.querySelector(".drag-status");
let draggedCard = null;

educationCards.addEventListener("dragstart", (event) => {
  draggedCard = event.target.closest(".education-card");
  if (!draggedCard) return;
  draggedCard.classList.add("dragging");
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/plain", draggedCard.querySelector("h3").textContent);
});

educationCards.addEventListener("dragover", (event) => {
  event.preventDefault();
  const targetCard = event.target.closest(".education-card");
  if (!draggedCard || !targetCard || targetCard === draggedCard) return;
  educationCards.querySelectorAll(".drag-over").forEach((card) => card.classList.remove("drag-over"));
  targetCard.classList.add("drag-over");
});

educationCards.addEventListener("drop", (event) => {
  event.preventDefault();
  const targetCard = event.target.closest(".education-card");
  if (!draggedCard || !targetCard || targetCard === draggedCard) return;

  const cards = [...educationCards.children];
  const draggedIndex = cards.indexOf(draggedCard);
  const targetIndex = cards.indexOf(targetCard);
  educationCards.insertBefore(draggedCard, draggedIndex < targetIndex ? targetCard.nextSibling : targetCard);
  dragStatus.textContent = `Ordem atualizada: ${draggedCard.querySelector("h3").textContent}.`;
});

educationCards.addEventListener("dragend", () => {
  if (draggedCard) draggedCard.classList.remove("dragging");
  educationCards.querySelectorAll(".drag-over").forEach((card) => card.classList.remove("drag-over"));
  draggedCard = null;
});

educationCards.addEventListener("keydown", (event) => {
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
  const card = event.target.closest(".education-card");
  if (!card) return;
  event.preventDefault();
  const cards = [...educationCards.children];
  const index = cards.indexOf(card);
  const nextIndex = event.key === "ArrowLeft" || event.key === "ArrowUp" ? index - 1 : index + 1;
  if (nextIndex < 0 || nextIndex >= cards.length) return;
  const nextCard = cards[nextIndex];
  educationCards.insertBefore(card, nextIndex > index ? nextCard.nextSibling : nextCard);
  card.focus();
  dragStatus.textContent = `Ordem atualizada: ${card.querySelector("h3").textContent}.`;
});

const resumeCardButtons = document.querySelectorAll(".resume-card");
const resumeViewer = document.querySelector("#resume-viewer");
const resumeViewerTitle = document.querySelector("#resume-viewer-title");
const resumeFrame = document.querySelector("#resume-frame");
const resumeImage = document.querySelector("#resume-image");
const resumeZoomLevel = document.querySelector("#resume-zoom-level");
const resumeOpenTab = document.querySelector("#resume-open-tab");
const zoomButtons = document.querySelectorAll(".zoom-button");
let activeResumeUrl = "";
let activeResumeType = "";
let resumeZoom = 100;

function showResume(resume) {
  activeResumeUrl = resume.url;
  activeResumeType = resume.type;
  resumeZoom = 100;
  resumeViewerTitle.textContent = resume.name;
  resumeOpenTab.href = resume.url;
  resumeFrame.hidden = resume.type !== "pdf";
  resumeImage.hidden = resume.type === "pdf";
  if (resume.type === "pdf") {
    resumeImage.removeAttribute("src");
  } else {
    resumeImage.alt = `Currículo ${resume.name}`;
    resumeImage.src = resume.url;
    resumeFrame.src = "about:blank";
  }
  resumeViewer.showModal();
  updateResumeZoom();
}

function updateResumeZoom() {
  resumeZoomLevel.value = `${resumeZoom}%`;
  if (activeResumeType === "pdf") {
    resumeFrame.src = `${activeResumeUrl}#toolbar=1&navpanes=0&zoom=${resumeZoom}`;
  } else {
    resumeImage.style.width = `${resumeZoom}%`;
  }
  document.querySelector('[data-zoom="out"]').disabled = resumeZoom <= 50;
  document.querySelector('[data-zoom="in"]').disabled = resumeZoom >= 200;
}

resumeCardButtons.forEach((card) => {
  card.addEventListener("click", () => {
    showResume({
      name: card.dataset.resumeName,
      url: card.dataset.resumeUrl,
      type: card.dataset.resumeType,
    });
  });
});

zoomButtons.forEach((button) => {
  button.addEventListener("click", () => {
    resumeZoom += button.dataset.zoom === "in" ? 20 : -20;
    resumeZoom = Math.max(50, Math.min(200, resumeZoom));
    updateResumeZoom();
  });
});

document.querySelector(".viewer-close").addEventListener("click", () => resumeViewer.close());
resumeViewer.addEventListener("click", (event) => {
  if (event.target === resumeViewer) resumeViewer.close();
});
resumeViewer.addEventListener("close", () => {
  activeResumeUrl = "";
  activeResumeType = "";
  resumeFrame.src = "about:blank";
  resumeImage.removeAttribute("src");
});

window.addEventListener("beforeunload", () => cancelAnimationFrame(animationFrame));
