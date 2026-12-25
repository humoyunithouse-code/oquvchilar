document.querySelectorAll('[data-menu-button]').forEach((button) => {
    button.addEventListener('click', (event) => {
        event.stopPropagation();
        const menuId = button.dataset.menuButton;
        const menu = document.getElementById(menuId);
        const shouldOpen = menu.classList.contains('hidden');

        document.querySelectorAll('[data-menu-button]').forEach((otherButton) => {
            document.getElementById(otherButton.dataset.menuButton).classList.add('hidden');
            otherButton.setAttribute('aria-expanded', 'false');
        });

        if (shouldOpen) {
            menu.classList.remove('hidden');
            button.setAttribute('aria-expanded', 'true');
        }
    });
});

document.querySelectorAll('[data-location]').forEach((button) => {
    button.addEventListener('click', () => {
        document.querySelector('[data-location-label]').textContent = button.dataset.location;
        document.getElementById('location-menu').classList.add('hidden');
        document.querySelector('[data-menu-button="location-menu"]').setAttribute('aria-expanded', 'false');
    });
});

document.querySelectorAll('[data-language]').forEach((button) => {
    button.addEventListener('click', () => {
        document.querySelector('[data-language-label]').textContent = button.dataset.language;
        document.documentElement.lang = button.dataset.language === 'RU' ? 'ru' : 'uz';
        document.getElementById('language-menu').classList.add('hidden');
        document.querySelector('[data-menu-button="language-menu"]').setAttribute('aria-expanded', 'false');
    });
});

document.addEventListener('click', () => {
    document.querySelectorAll('[data-menu-button]').forEach((button) => {
        document.getElementById(button.dataset.menuButton).classList.add('hidden');
        button.setAttribute('aria-expanded', 'false');
    });
});

const heroCarousel = document.querySelector('[data-hero-carousel]');
if (heroCarousel) {
    const heroTrack = heroCarousel.querySelector('[data-hero-track]');
    const heroSlides = Array.from(heroCarousel.querySelectorAll('[data-hero-slide]'));
    const heroDots = Array.from(heroCarousel.querySelectorAll('[data-hero-dot]'));
    let activeHeroSlide = 0;

    function showHeroSlide(index) {
        activeHeroSlide = (index + heroSlides.length) % heroSlides.length;
        heroTrack.style.transform = `translateX(-${activeHeroSlide * 100}%)`;
        heroSlides.forEach((slide, slideIndex) => {
            const isActive = slideIndex === activeHeroSlide;
            slide.setAttribute('aria-hidden', String(!isActive));
            slide.inert = !isActive;
        });
        heroDots.forEach((dot, dotIndex) => {
            dot.setAttribute('aria-current', String(dotIndex === activeHeroSlide));
        });
    }

    heroCarousel.querySelector('[data-hero-previous]').addEventListener('click', () => {
        showHeroSlide(activeHeroSlide - 1);
    });
    heroCarousel.querySelector('[data-hero-next]').addEventListener('click', () => {
        showHeroSlide(activeHeroSlide + 1);
    });
    heroDots.forEach((dot) => {
        dot.addEventListener('click', () => {
            showHeroSlide(Number(dot.dataset.heroDot));
        });
    });
    heroCarousel.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            showHeroSlide(activeHeroSlide - 1);
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            showHeroSlide(activeHeroSlide + 1);
        }
    });
    showHeroSlide(activeHeroSlide);
}
