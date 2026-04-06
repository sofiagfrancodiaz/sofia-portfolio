// Mobile menu toggle
const toggle = document.querySelector('.nav-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
toggle.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('active');
  mobileMenu.setAttribute('aria-hidden', !isOpen);
  toggle.setAttribute('aria-expanded', isOpen);
});
mobileMenu.querySelectorAll('a').forEach(link =>
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('active');
    mobileMenu.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
  })
);

// Scroll fade-in
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

// Apply fade-in with staggered delays for approach cards
document.querySelectorAll('.approach-card').forEach((el, i) => {
  el.classList.add('fade-in', `fade-in-delay-${i + 1}`);
  observer.observe(el);
});

document.querySelectorAll('.about, .approach-header, .projects-header, .project-card, .bookshelf-header, .contact-content').forEach(el => {
  el.classList.add('fade-in');
  observer.observe(el);
});

// Stagger book cards as they scroll into view
const bookObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      bookObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.book-card').forEach((el, i) => {
  el.classList.add('fade-in');
  el.style.transitionDelay = `${i * 0.05}s`;
  bookObserver.observe(el);
});

// Nav background on scroll
const nav = document.querySelector('.nav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 80) {
    nav.style.boxShadow = '0 2px 20px rgba(0,0,0,0.05)';
  } else {
    nav.style.boxShadow = 'none';
  }
});
