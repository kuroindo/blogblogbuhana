const progressBar = document.querySelector("#progressBar");
const backToTopButton = document.querySelector("#backToTop");
const revealElements = document.querySelectorAll("[data-reveal]");
const pageLinks = document.querySelectorAll("[data-page-link]");
const pages = document.querySelectorAll(".lesson-page");
const pagerButtons = document.querySelectorAll("[data-go]");
const contentPanel = document.querySelector("#mainContent");

document.documentElement.classList.add("js-ready");

function getPageIdFromHash() {
  return window.location.hash.replace("#", "") || "identitas";
}

function getValidPageId(pageId) {
  return document.getElementById(pageId) ? pageId : "identitas";
}

function setActivePage(pageId, shouldScroll = true) {
  const activeId = getValidPageId(pageId);

  pages.forEach((page) => {
    const isActive = page.id === activeId;
    page.classList.toggle("is-active", isActive);
    page.setAttribute("aria-hidden", String(!isActive));
  });

  pageLinks.forEach((link) => {
    link.classList.toggle("is-active", link.dataset.pageLink === activeId);
  });

  if (window.location.hash !== `#${activeId}`) {
    history.pushState(null, "", `#${activeId}`);
  }

  if (shouldScroll && contentPanel) {
    const topbarOffset = 76;
    const top = contentPanel.getBoundingClientRect().top + window.scrollY - topbarOffset;
    window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });
  }

  document.title = `${document.getElementById(activeId).dataset.pageTitle} | LKPD Laravel`;
  updateProgress();
}

function updateProgress() {
  const scrollTop = window.scrollY;
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;

  if (progressBar) {
    progressBar.style.width = `${progress}%`;
  }

  if (backToTopButton) {
    backToTopButton.classList.toggle("is-visible", scrollTop > 420);
  }
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12,
  }
);

revealElements.forEach((element) => observer.observe(element));

pageLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setActivePage(link.dataset.pageLink);
  });
});

pagerButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setActivePage(button.dataset.go);
  });
});

window.addEventListener("hashchange", () => {
  setActivePage(getPageIdFromHash(), false);
});

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);

if (backToTopButton) {
  backToTopButton.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
}

async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

document.querySelectorAll("pre").forEach((pre) => {
  const code = pre.querySelector("code");

  if (!code) {
    return;
  }

  const button = document.createElement("button");
  button.className = "copy-button";
  button.type = "button";
  button.textContent = "Salin";
  button.setAttribute("aria-label", "Salin kode");

  button.addEventListener("click", async () => {
    try {
      await copyToClipboard(code.innerText);
      button.textContent = "OK";
      button.classList.add("is-copied");
      window.setTimeout(() => {
        button.textContent = "Salin";
        button.classList.remove("is-copied");
      }, 1200);
    } catch (error) {
      button.textContent = "Gagal";
      window.setTimeout(() => {
        button.textContent = "Salin";
      }, 1200);
    }
  });

  pre.appendChild(button);
});

setActivePage(getPageIdFromHash(), false);
updateProgress();
