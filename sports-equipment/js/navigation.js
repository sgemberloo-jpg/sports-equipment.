const navigation = document.querySelector('header nav[aria-label="القائمة الرئيسية"]');

if (navigation) {
  const links = Array.from(navigation.querySelectorAll('a[href^="#"]'));
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (links.length === 0 || sections.length === 0) return;

  const updateCurrentLink = () => {
    const activeSection = sections
      .filter((section) => section.getBoundingClientRect().top <= navigation.parentElement.offsetHeight + 1)
      .pop();
    const activeId = activeSection ? activeSection.id : sections[0].id;

    links.forEach((link) => {
      if (link.hash === `#${activeId}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  window.addEventListener("scroll", updateCurrentLink, { passive: true });
  window.addEventListener("resize", updateCurrentLink);
  updateCurrentLink();
}
