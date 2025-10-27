import { slides } from './slides.js';

const slideTemplates = slides.map(
  ({ src, alt }) => `<div><img class="product-carousel__image" src="${src}" alt="${alt}"></div>`,
);

let currentSlide = 0;

function renderCarousel() {
    const carouselItemsContainer = document.querySelector('.product-carousel__items');
    if (!carouselItemsContainer) return;

    carouselItemsContainer.innerHTML = slideTemplates[currentSlide];
    if (window.matchMedia("(min-width: 640px)").matches) {
        const secondSlideIndex = (currentSlide + 1) % slides.length;
        carouselItemsContainer.innerHTML += slideTemplates[secondSlideIndex];
        if (window.matchMedia("(min-width: 1024px)").matches) {
            const thirdSlideIndex = (currentSlide + 2) % slides.length;
            carouselItemsContainer.innerHTML += slideTemplates[thirdSlideIndex];
        }
    }
}

function showNextSlide() {
    currentSlide = (currentSlide + 1) % slides.length;
    renderCarousel();
}

function showPrevSlide() {
    currentSlide = (currentSlide - 1 + slides.length) % slides.length;
    renderCarousel();
}

// setInterval(showNextSlide, 3000);
renderCarousel();

const nextBtn = document.querySelector('.product-carousel__control--next');

nextBtn.addEventListener('click', showNextSlide)

const prevBtn = document.querySelector('.product-carousel__control--prev');
prevBtn.addEventListener('click', showPrevSlide);

window.addEventListener('resize', renderCarousel);