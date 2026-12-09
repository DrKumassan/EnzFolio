function initFontLoading() {
    const root = document.documentElement;

    if (!('fonts' in document)) {
        root.classList.add('fonts-loaded');
        return;
    }

    root.classList.add('fonts-loading');

    Promise.all([
        document.fonts.load('400 1rem "Bricolage Grotesque"'),
        document.fonts.load('800 1rem "Bricolage Grotesque"'),
    ])
        .catch(() => {})
        .finally(() => {
            root.classList.remove('fonts-loading');
            root.classList.add('fonts-loaded');
        });
}

document.addEventListener('DOMContentLoaded', () => {
    initFontLoading();
    initTypingEffects();
    initCarouselModules();
    initContactForm();
});

/* Effet machine à écrire sur les éléments portant data-words */
function initTypingEffects() {
    const els = Array.from(document.querySelectorAll('[data-words]'));
    els.forEach((el) => {
        const raw = el.getAttribute('data-words') || '';
        const words = raw.split('|').map((s) => s.trim()).filter(Boolean);
        if (words.length === 0) return;
        startTyping(el, words);
    });
}

function startTyping(el, words, typeSpeed = 80, backSpeed = 50, pause = 1200) {
    const prefersReducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
        el.textContent = words[0];
        return;
    }

    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const tick = () => {
        const current = words[wordIndex];
        if (!deleting) {
            el.textContent = current.slice(0, charIndex + 1);
            charIndex++;
            if (charIndex === current.length) {
                deleting = true;
                setTimeout(tick, pause);
                return;
            }
            setTimeout(tick, typeSpeed + Math.random() * 60);
        } else {
            el.textContent = current.slice(0, charIndex - 1);
            charIndex--;
            if (charIndex === 0) {
                deleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                setTimeout(tick, 200);
                return;
            }
            setTimeout(tick, backSpeed + Math.random() * 40);
        }
    };

    tick();
}

function initCarouselModules() {
    const modules = document.querySelectorAll('.carousel-module');
    modules.forEach((module) => {
        const slides = Array.from(module.querySelectorAll('.carousel-slide'));
        const prev = module.querySelector('.carousel-nav.prev');
        const next = module.querySelector('.carousel-nav.next');
        const dotsContainer = module.querySelector('.carousel-dots');
        if (slides.length === 0 || !prev || !next || !dotsContainer) return;

        let currentIndex = 0;

        const setIndex = (index) => {
            const normalized = (index + slides.length) % slides.length;
            slides[currentIndex].classList.remove('active');
            dotsContainer.children[currentIndex].classList.remove('active');
            dotsContainer.children[currentIndex].removeAttribute('aria-current');
            currentIndex = normalized;
            slides[currentIndex].classList.add('active');
            dotsContainer.children[currentIndex].classList.add('active');
            dotsContainer.children[currentIndex].setAttribute('aria-current', 'true');
        };

        slides.forEach((_, index) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'carousel-dot' + (index === 0 ? ' active' : '');
            dot.setAttribute('aria-label', `Aller à la diapositive ${index + 1}`);
            if (index === 0) dot.setAttribute('aria-current', 'true');
            dot.addEventListener('click', () => setIndex(index));
            dotsContainer.appendChild(dot);
        });

        prev.addEventListener('click', () => setIndex(currentIndex - 1));
        next.addEventListener('click', () => setIndex(currentIndex + 1));
    });
}

function initContactForm() {
    const form = document.getElementById('contact-form');
    const status = document.getElementById('contact-status');
    if (!form || !status) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    const endpoint = (form.dataset.endpoint || '').trim();

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const honeypot = form.querySelector('input[name="_gotcha"]');
        if (honeypot && honeypot.value) return;

        const name = (document.getElementById('name')?.value || '').trim();
        const email = (document.getElementById('email')?.value || '').trim();
        const message = (document.getElementById('message')?.value || '').trim();

        if (!name || !email || !message) {
            status.textContent = 'Merci de remplir tous les champs avant d’envoyer.';
            return;
        }

        if (!endpoint) {
            const subject = encodeURIComponent(`Contact portfolio - ${name}`);
            const body = encodeURIComponent(`Nom : ${name}\nEmail : ${email}\n\n${message}`);
            status.textContent = 'Ouverture de votre client mail pour finaliser l’envoi.';
            window.location.href = `mailto:gauthier_enzo@icloud.com?subject=${subject}&body=${body}`;
            return;
        }

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Envoi...';
        }
        status.textContent = 'Envoi du message en cours...';

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                body: new FormData(form),
                headers: { Accept: 'application/json' },
            });

            if (response.ok) {
                form.reset();
                status.textContent = 'Message envoyé avec succès. Merci !';
            } else {
                status.textContent = 'Échec de l’envoi. Utilise directement gauthier_enzo@icloud.com.';
            }
        } catch (error) {
            status.textContent = 'Erreur réseau. Utilise directement gauthier_enzo@icloud.com.';
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Envoyer';
            }
        }
    });
}
