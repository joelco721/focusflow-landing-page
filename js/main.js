/* ==========================================================
   FocusFlow — main.js
   All interactive behavior is built with jQuery.
   --------------------------------------------------------------
   Sections in this file:
      1. Theme toggle (light / dark, with localStorage)
      2. Mobile menu toggle
      3. Smooth scrolling for in-page links
      4. Sticky header shadow on scroll
      5. Active navigation state on scroll (scroll spy)
      6. FAQ accordion (show / hide)
      7. Button click ripple effect
      8. Reveal-on-scroll animations
      9. Animated stats counters (count-up when in view)
     10. Testimonial slider (prev / next / dots / auto-rotate)
     11. Pricing — billing toggle (monthly / yearly) + selectable cards
     12. Character counter for the message textarea
     13. Contact form validation
     14. Newsletter signup (footer mini-form)
     15. Back-to-top button
     16. Misc — current year in footer
   ========================================================== */

$(function () {

  /* ============================================================
     1. Theme toggle (light / dark)
     ============================================================
     We store the user's choice in localStorage so it sticks
     between visits, and respect the OS preference on first load.
  ============================================================ */
  var $html        = $('html');
  var $themeToggle = $('#themeToggle');
  var STORAGE_KEY  = 'focusflow-theme';

  function applyTheme(theme) {
    $html.attr('data-theme', theme);
    $themeToggle.attr(
      'aria-label',
      theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
    );
  }

  // Pick the saved theme, or fall back to the user's OS preference
  var savedTheme = localStorage.getItem(STORAGE_KEY);
  if (savedTheme) {
    applyTheme(savedTheme);
  } else if (window.matchMedia &&
             window.matchMedia('(prefers-color-scheme: dark)').matches) {
    applyTheme('dark');
  }

  // Toggle theme on click
  $themeToggle.on('click', function () {
    var next = $html.attr('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(STORAGE_KEY, next);
  });


  /* ============================================================
     2. Mobile menu toggle
     ============================================================ */
  var $menuToggle = $('#menuToggle');
  var $navList    = $('#navList');

  $menuToggle.on('click', function () {
    var isOpen = $navList.toggleClass('is-open').hasClass('is-open');
    $menuToggle.toggleClass('is-open', isOpen);
    $menuToggle.attr('aria-expanded', isOpen ? 'true' : 'false');
    $menuToggle.attr('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });

  // Close mobile menu after tapping a link
  $navList.on('click', 'a', function () {
    if ($navList.hasClass('is-open')) {
      $navList.removeClass('is-open');
      $menuToggle.removeClass('is-open').attr('aria-expanded', 'false');
    }
  });


  /* ============================================================
     3. Smooth scrolling for in-page anchor links
     ============================================================ */
  $('a[href^="#"]').on('click', function (e) {
    var targetId = $(this).attr('href');
    if (!targetId || targetId === '#') return;

    var $target = $(targetId);
    if ($target.length === 0) return;

    e.preventDefault();
    var headerHeight = $('#siteHeader').outerHeight() || 0;
    var top = $target.offset().top - headerHeight + 1;
    $('html, body').animate({ scrollTop: top }, 600);
  });


  /* ============================================================
     4. Sticky header shadow
     ============================================================ */
  var $header = $('#siteHeader');

  function updateHeaderShadow() {
    $header.toggleClass('scrolled', $(window).scrollTop() > 10);
  }


  /* ============================================================
     5. Scroll spy — highlight the current section in the nav
     ============================================================ */
  var $sections = $('main section[id]');
  var $navLinks = $('.primary-nav .nav-link');

  function updateActiveNav() {
    var scrollPos    = $(window).scrollTop();
    var headerHeight = $header.outerHeight() || 0;
    var currentId    = '';

    $sections.each(function () {
      var top = $(this).offset().top - headerHeight - 20;
      if (scrollPos >= top) currentId = $(this).attr('id');
    });

    $navLinks.each(function () {
      var $link = $(this);
      $link.toggleClass('active', $link.attr('href') === '#' + currentId);
    });
  }


  /* ============================================================
     6. FAQ accordion
     ============================================================ */
  $('.faq-question').on('click', function () {
    var $btn    = $(this);
    var $item   = $btn.closest('.faq-item');
    var $answer = $item.find('.faq-answer');
    var isOpen  = $item.hasClass('open');

    // Close every other open item first
    $('.faq-item.open').not($item)
      .removeClass('open')
      .find('.faq-answer').slideUp(200).end()
      .find('.faq-question').attr('aria-expanded', 'false');

    $item.toggleClass('open', !isOpen);
    $answer.slideToggle(200);
    $btn.attr('aria-expanded', !isOpen ? 'true' : 'false');
  });


  /* ============================================================
     7. Button click ripple effect
     ============================================================ */
  $(document).on('click', '.btn', function (e) {
    var $btn   = $(this);
    var offset = $btn.offset();
    var size   = Math.max($btn.outerWidth(), $btn.outerHeight());

    var $ripple = $('<span class="ripple"></span>').css({
      width:  size,
      height: size,
      left:   e.pageX - offset.left - size / 2,
      top:    e.pageY - offset.top  - size / 2
    });

    $btn.append($ripple);
    setTimeout(function () { $ripple.remove(); }, 600);
  });


  /* ============================================================
     8. Reveal-on-scroll animations
     ============================================================
     Any element with .reveal fades in when it enters the viewport.
     We use IntersectionObserver (a built-in browser API) for great
     performance, with a jQuery fallback if it's not available.
  ============================================================ */
  var $revealItems = $('.reveal');

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target); // animate once, then stop watching
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    $revealItems.each(function () { io.observe(this); });
  } else {
    // Fallback: just show everything
    $revealItems.addClass('is-visible');
  }


  /* ============================================================
     9. Animated stats counters
     ============================================================
     Each .stat-number has data-count-to (the final value).
     Optional: data-suffix, data-divide (for decimals like 4.9),
               data-format="compact" (e.g. 1.2M).
     Animation runs once when the stats section enters the viewport.
  ============================================================ */
  function formatCompact(n) {
    // Turn 1200000 -> "1.2M", 12000 -> "12K"
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1000)    return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    return n.toString();
  }

  function animateCounter($el) {
    var target  = parseFloat($el.data('count-to')) || 0;
    var divide  = parseFloat($el.data('divide')) || 1;
    var suffix  = $el.data('suffix') || '';
    var format  = $el.data('format');
    var counter = { val: 0 };

    // jQuery .animate() supports custom numeric properties — we tween
    // counter.val from 0 to target and update the DOM each step.
    $(counter).animate({ val: target }, {
      duration: 1600,
      easing: 'swing',
      step: function (now) {
        var n = now / divide;
        var text;
        if (format === 'compact') {
          text = formatCompact(Math.round(now));
        } else if (divide > 1) {
          text = n.toFixed(1);
        } else {
          text = Math.round(n).toLocaleString();
        }
        $el.text(text + suffix);
      },
      complete: function () {
        // Snap to the exact final value at the end
        var finalN = target / divide;
        var finalText;
        if (format === 'compact') {
          finalText = formatCompact(target);
        } else if (divide > 1) {
          finalText = finalN.toFixed(1);
        } else {
          finalText = Math.round(finalN).toLocaleString();
        }
        $el.text(finalText + suffix);
      }
    });
  }

  var $statsSection = $('.section-stats');
  if ($statsSection.length) {
    var statsAnimated = false;

    var triggerStats = function () {
      if (statsAnimated) return;
      var sectionTop    = $statsSection.offset().top;
      var sectionBottom = sectionTop + $statsSection.outerHeight();
      var viewBottom    = $(window).scrollTop() + $(window).height();
      if (viewBottom > sectionTop + 80 && $(window).scrollTop() < sectionBottom) {
        statsAnimated = true;
        $statsSection.find('.stat-number').each(function () {
          animateCounter($(this));
        });
      }
    };

    // Check on load and on scroll
    triggerStats();
    $(window).on('scroll', triggerStats);
  }


  /* ============================================================
     10. Testimonial slider
     ============================================================
     - Prev / Next arrows
     - Clickable dot indicators
     - Auto-rotate every 6 seconds
     - Pauses while the user is hovering the slider
     - Keyboard arrow-key support when focused
  ============================================================ */
  var $slider = $('#testimonialSlider');
  if ($slider.length) {
    var $slides   = $slider.find('.slide');
    var $dots     = $slider.find('.slider-dot');
    var current   = 0;
    var total     = $slides.length;
    var autoTimer = null;
    var AUTO_MS   = 6000;

    function goToSlide(index) {
      // Wrap around at the ends
      if (index < 0)      index = total - 1;
      if (index >= total) index = 0;
      current = index;

      $slides.removeClass('is-active').eq(current).addClass('is-active');
      $dots.removeClass('is-active').attr('aria-selected', 'false')
           .eq(current).addClass('is-active').attr('aria-selected', 'true');
    }

    function next() { goToSlide(current + 1); }
    function prev() { goToSlide(current - 1); }

    function startAuto() {
      stopAuto();
      autoTimer = setInterval(next, AUTO_MS);
    }
    function stopAuto() {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    }

    $slider.on('click', '.slider-next', function () { next(); startAuto(); });
    $slider.on('click', '.slider-prev', function () { prev(); startAuto(); });
    $slider.on('click', '.slider-dot', function () {
      goToSlide(parseInt($(this).data('index'), 10));
      startAuto();
    });

    // Pause on hover, resume on mouse leave
    $slider.on('mouseenter', stopAuto).on('mouseleave', startAuto);

    // Keyboard support (when an element inside the slider has focus)
    $slider.on('keydown', function (e) {
      if (e.key === 'ArrowRight') { next(); startAuto(); }
      else if (e.key === 'ArrowLeft') { prev(); startAuto(); }
    });

    startAuto();
  }


  /* ============================================================
     11. Pricing — billing toggle + selectable cards
     ============================================================ */
  var $billingOptions = $('.billing-option');

  $billingOptions.on('click', function () {
    var $btn    = $(this);
    var billing = $btn.data('billing'); // "monthly" or "yearly"

    // Update toggle button states
    $billingOptions.removeClass('is-active').attr('aria-pressed', 'false');
    $btn.addClass('is-active').attr('aria-pressed', 'true');

    // Update each price card. Numbers are stored as data attributes,
    // so we only swap the text — no separate yearly / monthly markup.
    $('.price-value').each(function () {
      var $value  = $(this);
      var newPrice = $value.data(billing);
      if (newPrice === undefined) return; // free tier has no price to swap

      // Quick fade for a smoother feel
      $value.fadeOut(120, function () {
        $(this).text(newPrice).fadeIn(120);
      });
    });

    // Show the matching period label ("/month" vs "/mo, billed yearly")
    if (billing === 'yearly') {
      $('.period-monthly').attr('hidden', true);
      $('.period-yearly').removeAttr('hidden');
    } else {
      $('.period-yearly').attr('hidden', true);
      $('.period-monthly').removeAttr('hidden');
    }
  });

  // Click a pricing card to "select" it (visual highlight only).
  // Clicking the inner button still scrolls to the contact form normally.
  $('.price-card').on('click', function (e) {
    if ($(e.target).closest('a, button').length) return; // ignore inner clicks
    $('.price-card').removeClass('is-selected');
    $(this).addClass('is-selected');
  });

  // Keyboard support: Enter or Space selects a focused card
  $('.price-card').on('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      $('.price-card').removeClass('is-selected');
      $(this).addClass('is-selected');
    }
  });


  /* ============================================================
     12. Character counter for the message textarea
     ============================================================ */
  var $message = $('#message');
  var $counter = $('#charCounter');
  var MAX_LEN  = 300;

  if ($message.length && $counter.length) {
    $message.on('input', function () {
      var len = $(this).val().length;
      $counter.text(len + ' / ' + MAX_LEN);

      // Color thresholds: warn near limit, error if over
      $counter.toggleClass('is-near', len > MAX_LEN * 0.8 && len <= MAX_LEN);
      $counter.toggleClass('is-over', len > MAX_LEN);
    });
  }


  /* ============================================================
     13. Contact form validation
     ============================================================ */
  var $form    = $('#contactForm');
  var $success = $('#formSuccess');
  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setError($field, message) {
    $field.closest('.form-field').addClass('has-error');
    $field.siblings('.form-error').text(message);
  }
  function clearError($field) {
    $field.closest('.form-field').removeClass('has-error');
    $field.siblings('.form-error').text('');
  }

  // Clear errors as the user fixes them
  $form.on('input change', 'input, select, textarea', function () {
    clearError($(this));
    $success.attr('hidden', true);
  });

  $form.on('submit', function (e) {
    e.preventDefault();

    var $name  = $('#name');
    var $email = $('#email');
    var $role  = $('#role');
    var hasError = false;

    if ($.trim($name.val()).length < 2) {
      setError($name, 'Please enter your full name (at least 2 characters).');
      hasError = true;
    }
    if (!emailRegex.test($.trim($email.val()))) {
      setError($email, 'Please enter a valid email address.');
      hasError = true;
    }
    if (!$role.val()) {
      setError($role, 'Please choose an option.');
      hasError = true;
    }

    if (hasError) {
      $form.find('.has-error').first().find('input, select, textarea').trigger('focus');
      return;
    }

    // Success — no backend, so just show a confirmation
    $success.removeAttr('hidden').hide().fadeIn(250);
    $form[0].reset();
    $counter.text('0 / ' + MAX_LEN).removeClass('is-near is-over');
  });


  /* ============================================================
     14. Newsletter signup (footer mini-form)
     ============================================================ */
  var $newsletter        = $('#newsletterForm');
  var $newsletterEmail   = $('#newsletterEmail');
  var $newsletterError   = $('#newsletterError');
  var $newsletterSuccess = $('#newsletterSuccess');

  $newsletter.on('submit', function (e) {
    e.preventDefault();
    var value = $.trim($newsletterEmail.val());

    if (!emailRegex.test(value)) {
      $newsletterEmail.addClass('has-error');
      $newsletterError.text('Please enter a valid email address.');
      $newsletterSuccess.attr('hidden', true);
      $newsletterEmail.trigger('focus');
      return;
    }

    $newsletterEmail.removeClass('has-error').val('');
    $newsletterError.text('');
    $newsletterSuccess.removeAttr('hidden').hide().fadeIn(250);
  });

  $newsletterEmail.on('input', function () {
    $(this).removeClass('has-error');
    $newsletterError.text('');
  });


  /* ============================================================
     15. Back-to-top button
     ============================================================ */
  var $backToTop = $('#backToTop');

  function updateBackToTop() {
    var show = $(window).scrollTop() > 600;
    if (show) {
      $backToTop.removeAttr('hidden').addClass('is-visible');
    } else {
      $backToTop.removeClass('is-visible');
      // Hide from a11y tree once the fade-out is finished
      setTimeout(function () {
        if (!$backToTop.hasClass('is-visible')) {
          $backToTop.attr('hidden', true);
        }
      }, 300);
    }
  }

  $backToTop.on('click', function () {
    $('html, body').animate({ scrollTop: 0 }, 500);
  });


  /* ============================================================
     Combined scroll handler
     ============================================================
     We run header-shadow, scroll-spy, and back-to-top inside one
     requestAnimationFrame for smooth, throttled performance.
  ============================================================ */
  var scrollScheduled = false;
  $(window).on('scroll', function () {
    if (!scrollScheduled) {
      scrollScheduled = true;
      window.requestAnimationFrame(function () {
        updateHeaderShadow();
        updateActiveNav();
        updateBackToTop();
        scrollScheduled = false;
      });
    }
  });

  // Initial run on page load
  updateHeaderShadow();
  updateActiveNav();
  updateBackToTop();


  /* ============================================================
     16. Misc — current year in footer
     ============================================================ */
  $('#year').text(new Date().getFullYear());

});
