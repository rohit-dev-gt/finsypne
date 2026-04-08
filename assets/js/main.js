const mobileBtn = document.getElementById('mobile-menu-btn');
const nav = document.getElementById('main-nav');

if (mobileBtn && nav) {
    mobileBtn.addEventListener('click', () => {
        nav.classList.toggle('nav--open');
    });
}

(function () {
    const ticker = document.getElementById('brands-ticker');
    const track  = document.getElementById('brands-track');
    if (!ticker || !track) return;

    let isDragging  = false;
    let startX      = 0;
    let scrollLeft  = 0;
    let animOffset  = 0;   // accumulated drag offset
    let rafId       = null;
    let velocity    = 0;
    let lastX       = 0;
    let lastTime    = 0;

    const pauseAnim  = () => track.classList.add('paused');
    const resumeAnim = () => track.classList.remove('paused');

    ticker.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX     = e.pageX;
        lastX      = e.pageX;
        lastTime   = Date.now();
        velocity   = 0;
        ticker.classList.add('is-dragging');
        pauseAnim();
        cancelAnimationFrame(rafId);
        e.preventDefault();
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const now  = Date.now();
        const dx   = e.pageX - startX;
        const dt   = now - lastTime || 1;
        velocity   = (e.pageX - lastX) / dt;
        lastX      = e.pageX;
        lastTime   = now;

        track.style.transform = `translateX(${dx + animOffset}px)`;
    });

    window.addEventListener('mouseup', (e) => {
        if (!isDragging) return;
        isDragging = false;
        ticker.classList.remove('is-dragging');

        const currentDx = e.pageX - startX;
        animOffset += currentDx;
        const trackWidth = track.scrollWidth / 2; // half because duplicated

        let momentum = velocity * 120; // scale up for feel
        let pos = animOffset;

        function glide() {
            momentum *= 0.92; // friction
            pos += momentum;

            if (pos < -trackWidth) pos += trackWidth;
            if (pos > 0)           pos -= trackWidth;

            animOffset = pos;
            track.style.transform = `translateX(${pos}px)`;

            if (Math.abs(momentum) > 0.3) {
                rafId = requestAnimationFrame(glide);
            } else {

                const percent  = (-animOffset % trackWidth) / trackWidth;
                const duration = 30; // seconds — matches CSS
                track.style.transform   = '';
                track.style.animationDelay = `-${percent * duration}s`;
                resumeAnim();
            }
        }

        rafId = requestAnimationFrame(glide);
    });

    ticker.addEventListener('touchstart', (e) => {
        startX    = e.touches[0].pageX;
        lastX     = startX;
        lastTime  = Date.now();
        velocity  = 0;
        animOffset = 0;
        pauseAnim();
        cancelAnimationFrame(rafId);
    }, { passive: true });

    ticker.addEventListener('touchmove', (e) => {
        const now = Date.now();
        const dx  = e.touches[0].pageX - startX;
        const dt  = now - lastTime || 1;
        velocity  = (e.touches[0].pageX - lastX) / dt;
        lastX     = e.touches[0].pageX;
        lastTime  = now;
        track.style.transform = `translateX(${dx}px)`;
    }, { passive: true });

    ticker.addEventListener('touchend', (e) => {
        const trackWidth = track.scrollWidth / 2;
        const finalDx    = (e.changedTouches[0]?.pageX ?? lastX) - startX;
        animOffset       = finalDx;
        let momentum     = velocity * 100;
        let pos          = animOffset;

        function glide() {
            momentum *= 0.92;
            pos      += momentum;
            if (pos < -trackWidth) pos += trackWidth;
            if (pos > 0)           pos -= trackWidth;
            animOffset = pos;
            track.style.transform = `translateX(${pos}px)`;

            if (Math.abs(momentum) > 0.3) {
                rafId = requestAnimationFrame(glide);
            } else {
                const percent = (-animOffset % trackWidth) / trackWidth;
                track.style.transform  = '';
                track.style.animationDelay = `-${percent * 30}s`;
                resumeAnim();
            }
        }
        rafId = requestAnimationFrame(glide);
    });

    ticker.addEventListener('click', (e) => {
        if (Math.abs(e.pageX - startX) > 5) e.preventDefault();
    });
})();

(function () {
    const counters = document.querySelectorAll('.counter-number');
    if (!counters.length) return;

    function easeOutQuart(t) {
        return 1 - Math.pow(1 - t, 4);
    }

    function animateCounter(el) {
        const target   = parseFloat(el.dataset.target);
        const prefix   = el.dataset.prefix  || '';
        const suffix   = el.dataset.suffix  || '';
        const duration = 1800; // ms
        const start    = performance.now();

        function format(val) {

            if (Number.isInteger(target)) {
                return prefix + Math.round(val).toLocaleString('en-IN') + suffix;
            }
            return prefix + val.toFixed(1) + suffix;
        }

        function tick(now) {
            const elapsed  = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased    = easeOutQuart(progress);
            el.textContent = format(eased * target);
            if (progress < 1) requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                counters.forEach(animateCounter);
                observer.disconnect(); // run once
            }
        });
    }, { threshold: 0.3 });

    const section = document.getElementById('stats');
    if (section) observer.observe(section);
})();

(function () {
    const tabBtns   = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');
    if (!tabBtns.length) return;

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.tab;

            tabBtns.forEach(b   => b.classList.remove('tab-btn--active'));
            tabPanels.forEach(p => p.classList.remove('tab-panel--active'));

            btn.classList.add('tab-btn--active');
            const panel = document.getElementById('tab-' + target);
            if (panel) panel.classList.add('tab-panel--active');
        });
    });
})();

(function () {
    if (typeof Swiper === 'undefined') return;

    new Swiper('.reviews-swiper', {
        loop: true,
        speed: 600,
        autoplay: {
            delay: 3500,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
        },
        grabCursor: true,
        slidesPerView: 1.1,
        spaceBetween: 16,
        pagination: false,
        navigation: false,
        breakpoints: {
            600: {
                slidesPerView: 2.1,
                spaceBetween: 16,
            },
            900: {
                slidesPerView: 3,
                spaceBetween: 20,
            },
            1200: {
                slidesPerView: 4,
                spaceBetween: 20,
            },
        },
    });
})();

(function () {
    const accordions = document.querySelectorAll('.guides-accordion .accordion-item');
    if (!accordions.length) return;

    accordions.forEach(item => {
        const header = item.querySelector('.accordion-header');
        if (!header) return;

        header.addEventListener('click', () => {
            const isOpen = item.classList.contains('open');

            accordions.forEach(acc => acc.classList.remove('open'));

            if (!isOpen) {
                item.classList.add('open');
            }
        });
    });
})();

(function () {
    const faqItems = document.querySelectorAll('.faq-item');
    if (!faqItems.length) return;

    faqItems.forEach(item => {
        const header = item.querySelector('.faq-header-bar');
        if (!header) return;

        header.addEventListener('click', () => {
            const isOpen = item.classList.contains('open');

            faqItems.forEach(acc => acc.classList.remove('open'));

            if (!isOpen) {
                item.classList.add('open');
            }
        });
    });
})();
