const header = document.getElementById('header')
const burger = document.getElementById('burger')
const mobileMenu = document.getElementById('mobileMenu')

const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const hasGSAP = typeof window.gsap !== 'undefined'
const hasScrollTrigger = hasGSAP && typeof window.ScrollTrigger !== 'undefined'
const hasScrollTo = hasGSAP && typeof window.ScrollToPlugin !== 'undefined'

// -------------------------

const qs = (sel, root = document) => root.querySelector(sel)
const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel))

const clamp = (min, value, max) => Math.min(Math.max(value, min), max)

const lockBodyScroll = (isLocked) => {
  document.documentElement.classList.toggle('is-locked', isLocked)
  document.body.classList.toggle('is-locked', isLocked)
}

const safeGSAP = (fn) => {
  if (!hasGSAP || prefersReducedMotion) return
  try { fn() } catch (e) { /* no-op */ }
}

// Register plugins once (safe)
safeGSAP(() => {
  if (hasScrollTrigger) gsap.registerPlugin(ScrollTrigger)
  if (hasScrollTo) gsap.registerPlugin(ScrollToPlugin)
})

// -------------------------

if (header) {
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 20)
  }, { passive: true })

  safeGSAP(() => {
    if (!hasScrollTrigger) return

    gsap.set(header, { y: 0 })

    ScrollTrigger.create({
      start: 0,
      end: 99999,
      onUpdate(self) {
        const p = clamp(0, self.progress, 1)
        gsap.to(header, {
          y: p > 0.01 ? -2 : 0,
          duration: 0.35,
          overwrite: 'auto'
        })
      }
    })

    const logoMark = qs('.header__logo-mark')
    if (logoMark) {
      gsap.to(logoMark, {
        scale: 1.12,
        duration: 1.6,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut'
      })
    }
  })
}

// -------------------------

const openMobileMenu = () => {
  if (!mobileMenu) return
  mobileMenu.classList.add('active')
  lockBodyScroll(true)

  safeGSAP(() => {
    gsap.killTweensOf(mobileMenu)
    gsap.set(mobileMenu, { autoAlpha: 1 })
    gsap.fromTo(mobileMenu, { y: 10 }, { y: 0, duration: 0.35, ease: 'power2.out' })

    const items = qsa('a, button', mobileMenu)
    gsap.fromTo(items, { y: 8, autoAlpha: 0 }, {
      y: 0,
      autoAlpha: 1,
      duration: 0.35,
      stagger: 0.05,
      ease: 'power2.out',
      delay: 0.05
    })
  })
}

const closeMobileMenu = () => {
  if (!mobileMenu) return


  const isOpen = mobileMenu.classList.contains('active')
  lockBodyScroll(false)
  if (!isOpen) return

  if (!hasGSAP || prefersReducedMotion) {
    mobileMenu.classList.remove('active')
    return
  }

  const items = qsa('a, button', mobileMenu)
  gsap.to(items, { y: 6, autoAlpha: 0, duration: 0.2, stagger: 0.03, ease: 'power2.in', overwrite: true })
  gsap.to(mobileMenu, {
    y: 10,
    autoAlpha: 0,
    duration: 0.25,
    ease: 'power2.in',
    overwrite: true,
    onComplete: () => mobileMenu.classList.remove('active')
  })
}

if (burger && mobileMenu) {
  burger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('active')
    isOpen ? closeMobileMenu() : openMobileMenu()
  })

  document.addEventListener('click', (e) => {
    if (!mobileMenu.classList.contains('active')) return
    const isClickInside = mobileMenu.contains(e.target) || burger.contains(e.target)
    if (!isClickInside) closeMobileMenu()
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('active')) closeMobileMenu()
  })
}

// Make mobile CTA scroll to responsible
const mobileCtaBtn = qs('.header__mobile-cta')
if (mobileCtaBtn) {
  mobileCtaBtn.addEventListener('click', () => {
    closeMobileMenu()
    const target = qs('#responsible')
    if (target) smoothScrollTo(target)
  })
}

// -------------------------

function smoothScrollTo(targetEl) {
  if (!targetEl) return
  const headerOffset = header ? header.offsetHeight + 12 : 84
  const y = targetEl.getBoundingClientRect().top + window.pageYOffset - headerOffset


  if (hasGSAP && hasScrollTo && !prefersReducedMotion) {
    gsap.to(window, {
      duration: 0.9,
      scrollTo: { y, autoKill: true },
      ease: 'power2.out',
      onComplete: () => {
        if (hasScrollTrigger) ScrollTrigger.refresh()
      }
    })
  } else {
    window.scrollTo({ top: y, behavior: 'smooth' })

    if (hasScrollTrigger && !prefersReducedMotion) {
      setTimeout(() => ScrollTrigger.refresh(), 350)
    }
  }
}



// -------------------------

const animatePercentCounters = (elements, duration = 2) => {
  if (!elements || elements.length === 0) return

  if (!hasGSAP || prefersReducedMotion) {
    elements.forEach(el => {
      const target = Number(el.dataset.count || 0)
      el.textContent = target + '%'
    })
    return
  }

  elements.forEach(el => {
    const target = Number(el.dataset.count || 0)
    const obj = { val: 0 }

    gsap.to(obj, {
      val: target,
      duration,
      ease: 'power2.out',
      overwrite: true,
      onUpdate: () => {
        el.textContent = Math.round(obj.val) + '%'
      }
    })
  })
}

safeGSAP(() => {
  if (!hasScrollTrigger) return

  const heroCounters = qsa('.hero-stat__value')
  if (heroCounters.length) {
    ScrollTrigger.create({
      trigger: '.hero',
      start: 'top 70%',
      once: true,
      onEnter: () => animatePercentCounters(heroCounters, 1.8)
    })
  }

  const marketCounters = qsa('.market-card__value')
  if (marketCounters.length) {
    ScrollTrigger.create({
      trigger: '.market',
      start: 'top 70%',
      once: true,
      onEnter: () => animatePercentCounters(marketCounters, 2.1)
    })
  }
})

// -------------------------

const filters = qsa('.formats__filter')
const formatCards = qsa('.format-card')

const applyFormatsFilter = (type, opts = {}) => {
  const { immediate = false } = opts

  formatCards.forEach(card => {
    const match = type === 'all' || card.dataset.type === type


    if (immediate) {
      card.classList.toggle('hidden', !match)
      if (hasGSAP && !prefersReducedMotion) {
        gsap.set(card, { autoAlpha: match ? 1 : 0.15 })

      }
      return
    }


    if (!hasGSAP || prefersReducedMotion) {
      card.classList.toggle('hidden', !match)
      return
    }

    if (match) {
      card.classList.remove('hidden')
      gsap.fromTo(card,
          { autoAlpha: 0, y: 10 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.35,
            ease: 'power2.out',
            overwrite: 'auto',

            onComplete: () => gsap.set(card, { clearProps: 'transform' })
          }
      )
    } else {
      gsap.to(card, {
        autoAlpha: 0.15,
        y: 6,
        duration: 0.25,
        ease: 'power2.inOut',
        overwrite: 'auto',
        onComplete: () => {
          card.classList.add('hidden')
          gsap.set(card, { clearProps: 'transform' })
        }
      })
    }
  })
}

filters.forEach(filter => {
  filter.addEventListener('click', () => {
    filters.forEach(f => f.classList.remove('active'))
    filter.classList.add('active')

    applyFormatsFilter(filter.dataset.filter)

    safeGSAP(() => {
      gsap.fromTo(filter, { scale: 0.96 }, { scale: 1, duration: 0.25, ease: 'power2.out', overwrite: true })
    })
  })
})


if (filters.length && formatCards.length) {
  const active = qs('.formats__filter.active')?.dataset.filter || 'all'
  applyFormatsFilter(active, { immediate: true })
}

// -------------------------

safeGSAP(() => {
  if (!hasScrollTrigger) return
  ScrollTrigger.config({ ignoreMobileResize: true })

  const reveal = (selector, opts = {}) => {
    const els = gsap.utils.toArray(selector)
    if (!els.length) return

    const {
      y = 28,
      duration = 0.9,
      stagger = 0.12,
      start = 'top 85%',
      once = true,
    } = opts

    gsap.from(els, {
      y,
      autoAlpha: 0,
      duration,
      ease: 'power2.out',
      stagger,

      onComplete: () => gsap.set(els, { clearProps: 'transform' }),
      scrollTrigger: {
        trigger: els[0].closest('section') || els[0],
        start,
        once,
      }
    })
  }


  reveal('.hero__eyebrow, .hero__title, .hero__subtitle', { stagger: 0.08, start: 'top 75%' })
  reveal('.hero__actions .hero__btn', { y: 18, stagger: 0.08, start: 'top 75%' })
  reveal('.hero__stats .hero-stat', { y: 16, stagger: 0.08, start: 'top 75%' })
  reveal('.hero__visual .hero-card', { y: 22, stagger: 0.1, start: 'top 75%' })

  reveal('.formats__header > *', { stagger: 0.08 })
  reveal('.formats__filters .formats__filter', { y: 16, stagger: 0.06 })

  reveal('.formats__grid .format-card', { y: 26, stagger: 0.08 })

  reveal('.market__header > *', { y: 24, stagger: 0.08 })
  reveal('.market__grid .market-card', { y: 26, stagger: 0.08 })

  reveal('.why__intro > *', { y: 24, stagger: 0.08 })
  reveal('.why__grid .why-card', { y: 20, stagger: 0.08 })

  reveal('.responsible__content > *', { y: 24, stagger: 0.07 })
  reveal('.responsible__grid .responsible-card', { y: 22, stagger: 0.08 })

  reveal('.faq__header > *', { y: 24, stagger: 0.08 })
  reveal('.faq__list .faq-item', { y: 18, stagger: 0.07 })

  reveal('.footer__top > *', { y: 18, stagger: 0.08, start: 'top 92%' })
  reveal('.footer__bottom > *', { y: 12, stagger: 0.06, start: 'top 95%' })


  reveal('.policy h1', { y: 24, start: 'top 82%' })
  reveal('.policy h2', { y: 18, stagger: 0.05 })
  reveal('.policy p, .policy li', { y: 14, stagger: 0.03, start: 'top 92%' })
})

// -------------------------
safeGSAP(() => {
  if (!hasScrollTrigger) return

  const hero = qs('.hero')
  if (hero) {
    const heroContent = qs('.hero__content')
    const heroVisual = qs('.hero__visual')

    if (heroContent) {
      gsap.to(heroContent, {
        y: -16,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
      })
    }

    if (heroVisual) {
      gsap.to(heroVisual, {
        y: 18,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
      })
    }

    const heroCards = qsa('.hero__visual .hero-card')
    heroCards.forEach((card, i) => {
      gsap.to(card, {
        y: i % 2 === 0 ? -10 : 10,
        duration: 3.2 + i * 0.3,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut'
      })
    })
  }

  gsap.utils.toArray('.format-card__media img').forEach((img) => {
    const triggerEl = img.closest('.format-card__media') || img
    gsap.to(img, {
      yPercent: -12,
      ease: 'none',
      scrollTrigger: { trigger: triggerEl, start: 'top bottom', end: 'bottom top', scrub: true }
    })
  })

  gsap.utils.toArray('.market-card').forEach((card, i) => {
    gsap.to(card, {
      y: (i % 2 === 0 ? -10 : 10),
      ease: 'none',
      scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true }
    })
  })

  gsap.utils.toArray('.responsible-card__icon').forEach((icon, i) => {
    gsap.to(icon, {
      y: i % 2 === 0 ? -8 : 8,
      ease: 'none',
      scrollTrigger: { trigger: icon.closest('.responsible-card') || icon, start: 'top bottom', end: 'bottom top', scrub: true }
    })
  })
})

// -------------------------
const faqItems = qsa('.faq-item')
if (faqItems.length) {
  faqItems.forEach(item => {
    const head = qs('.faq-item__head', item)
    const body = qs('.faq-item__body', item)
    if (!head || !body) return

    if (hasGSAP && !prefersReducedMotion) {
      body.style.transition = 'none'
      body.style.maxHeight = '0px'
      body.style.overflow = 'hidden'
    }

    head.addEventListener('click', () => {
      const isOpen = item.classList.contains('active')

      faqItems.forEach(i => {
        i.classList.remove('active')
        const b = qs('.faq-item__body', i)
        if (!b) return

        if (!hasGSAP || prefersReducedMotion) {
          b.style.maxHeight = '0px'
          return
        }

        gsap.to(b, { maxHeight: 0, duration: 0.32, ease: 'power2.inOut', overwrite: true })
      })

      if (isOpen) return

      item.classList.add('active')

      if (!hasGSAP || prefersReducedMotion) {
        body.style.maxHeight = body.scrollHeight + 'px'
        return
      }

      const h = body.scrollHeight
      gsap.to(body, {
        maxHeight: h,
        duration: 0.36,
        ease: 'power2.inOut',
        overwrite: true
      })
    })
  })
}

// -------------------------
safeGSAP(() => {
  const magneticTargets = [
    ...qsa('.header__cta'),
    ...qsa('.hero__btn')
  ]

  magneticTargets.forEach(el => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.25, ease: 'power2.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.25, ease: 'power2.out' })

    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect()
      const relX = (e.clientX - (r.left + r.width / 2)) / r.width
      const relY = (e.clientY - (r.top + r.height / 2)) / r.height
      xTo(clamp(-1, relX, 1) * 10)
      yTo(clamp(-1, relY, 1) * 8)
    })

    el.addEventListener('pointerleave', () => {
      xTo(0)
      yTo(0)
    })
  })
})

// -------------------------
safeGSAP(() => {
  if (!hasScrollTrigger) return
  window.addEventListener('load', () => {

    setTimeout(() => ScrollTrigger.refresh(), 120)
  })
})
