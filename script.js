/**
 * Authors Publication — EB-1A Landing Page
 * Vanilla JS: Modal, AJAX Forms, FAQ Accordion, Mobile Nav, Scroll Effects
 */

(function () {
  'use strict';

  // ========================
  // DOM References
  // ========================
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');
  const modalOverlay = document.getElementById('modal-overlay');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const openModalBtns = document.querySelectorAll('.open-modal-btn');
  const contactForm = document.getElementById('contact-form');
  const modalForm = document.getElementById('modal-form');
  const heroForm = document.getElementById('hero-form');
  const faqItems = document.querySelectorAll('.faq-item');
  const revealElements = document.querySelectorAll('.reveal');

  // ========================
  // Header Scroll Effect
  // ========================
  function handleHeaderScroll() {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  // ========================
  // Mobile Navigation
  // ========================
  menuToggle.addEventListener('click', function () {
    const isOpen = mainNav.classList.toggle('open');
    menuToggle.classList.toggle('active');
    menuToggle.setAttribute('aria-expanded', isOpen);
  });

  // Close mobile nav when clicking a link
  mainNav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      mainNav.classList.remove('open');
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Close mobile nav on outside click
  document.addEventListener('click', function (e) {
    if (!mainNav.contains(e.target) && !menuToggle.contains(e.target)) {
      mainNav.classList.remove('open');
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });

  // ========================
  // Modal Logic
  // ========================
  function openModal() {
    modalOverlay.classList.add('active');
    document.body.classList.add('modal-open');
    // Focus the first input
    setTimeout(function () {
      var firstInput = modalOverlay.querySelector('input');
      if (firstInput) firstInput.focus();
    }, 350);
  }

  function closeModal() {
    modalOverlay.classList.remove('active');
    document.body.classList.remove('modal-open');
  }

  openModalBtns.forEach(function (btn) {
    btn.addEventListener('click', openModal);
  });

  closeModalBtn.addEventListener('click', closeModal);

  // Close on backdrop click
  modalOverlay.addEventListener('click', function (e) {
    if (e.target === modalOverlay) {
      closeModal();
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
      closeModal();
    }
  });

  // ========================
  // AJAX Form Submission
  // ========================
  function showAlert(alertEl, type, message) {
    alertEl.className = 'form-alert show ' + type;
    alertEl.innerHTML = (type === 'success'
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'
    ) + '<span>' + message + '</span>';
  }

  function setButtonLoading(btn, isLoading) {
    if (isLoading) {
      btn.disabled = true;
      btn.dataset.originalText = btn.innerHTML;
      btn.innerHTML = '<span class="spinner"></span> Submitting...';
    } else {
      btn.disabled = false;
      btn.innerHTML = btn.dataset.originalText || btn.innerHTML;
    }
  }

  function validateForm(form) {
    var name = form.querySelector('[name="full_name"]').value.trim();
    var email = form.querySelector('[name="email"]').value.trim();
    var phone = form.querySelector('[name="phone"]').value.trim();
    var message = form.querySelector('[name="message"]').value.trim();

    if (!name || !email || !phone || !message) {
      return 'Please fill in all required fields.';
    }

    // Basic email validation
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return 'Please enter a valid email address.';
    }

    return null;
  }

  function handleFormSubmit(form, submitBtn, alertEl) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // Validate
      var error = validateForm(form);
      if (error) {
        showAlert(alertEl, 'error', error);
        return;
      }

      // Set loading
      setButtonLoading(submitBtn, true);
      alertEl.className = 'form-alert';

      // Build FormData
      var formData = new FormData(form);

      fetch('mail.php', {
        method: 'POST',
        body: formData
      })
        .then(function (response) {
          return response.json();
        })
        .then(function (data) {
          setButtonLoading(submitBtn, false);

          if (data.status === 'success') {
            showAlert(alertEl, 'success', data.message);
            form.reset();
          } else {
            showAlert(alertEl, 'error', data.message || 'Something went wrong. Please try again.');
          }
        })
        .catch(function () {
          setButtonLoading(submitBtn, false);
          showAlert(alertEl, 'error', 'Network error. Please check your connection or message us directly on WhatsApp.');
        });
    });
  }

  // Initialize forms
  if (contactForm) {
    handleFormSubmit(
      contactForm,
      document.getElementById('contact-submit-btn'),
      document.getElementById('contact-form-alert')
    );
  }

  if (modalForm) {
    handleFormSubmit(
      modalForm,
      document.getElementById('modal-submit-btn'),
      document.getElementById('modal-form-alert')
    );
  }
  
  if (heroForm) {
    handleFormSubmit(
      heroForm,
      document.getElementById('hero-submit-btn'),
      document.getElementById('hero-form-alert')
    );
  }

  // ========================
  // FAQ Accordion
  // ========================
  faqItems.forEach(function (item) {
    var question = item.querySelector('.faq-question');

    question.addEventListener('click', function () {
      var isActive = item.classList.contains('active');

      // Close all items
      faqItems.forEach(function (otherItem) {
        otherItem.classList.remove('active');
        otherItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });

      // Toggle current
      if (!isActive) {
        item.classList.add('active');
        question.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ========================
  // Scroll Reveal (IntersectionObserver)
  // ========================
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    // Fallback: show all elements
    revealElements.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  // ========================
  // Active Nav Link on Scroll
  // ========================
  var sections = document.querySelectorAll('section[id]');

  function highlightNav() {
    var scrollY = window.scrollY + 120;

    sections.forEach(function (section) {
      var sectionTop = section.offsetTop;
      var sectionHeight = section.offsetHeight;
      var sectionId = section.getAttribute('id');

      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        mainNav.querySelectorAll('a').forEach(function (link) {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + sectionId) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', highlightNav, { passive: true });

  // ========================
  // Smooth scroll for nav links (polyfill behavior)
  // ========================
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (targetId === '#') return;

      var target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

})();
