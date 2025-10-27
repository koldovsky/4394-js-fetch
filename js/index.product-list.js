const products = [
    {
        id: 1,
        name: 'Baby Yoda',
        price: 29.99,
        image: 'img/baby-yoda.svg',
        description: 'A cute little alien from a galaxy far, far away ready to join your sticker pack.',
    },
    {
        id: 2,
        name: 'Banana',
        price: 6.99,
        image: 'img/banana.svg',
        description: 'A bright and cheerful banana sticker that adds plenty of potassium to any surface.',
    },
    {
        id: 3,
        name: 'Girl',
        price: 8.49,
        image: 'img/girl.svg',
        description: 'A playful girl illustration that brings personality and color to laptops and notebooks.',
    },
    {
        id: 4,
        name: 'Viking',
        price: 11.99,
        image: 'img/viking.svg',
        description: 'A fearless viking warrior ready to sail across your desk, backpack, or water bottle.',
        nameModifier: 'products__name--viking',
    },
];

function renderProducts(products) {
    const productsHTML = [];
    for (const product of products) {
        const productHTML = `
       <article class="products__item">
            <img class="products__image" src="${product.image}" alt="${product.name}">
            <h3 class="products__name">${product.name}</h3>
            <p class="products__description">${product.description}</p>
            <div class="products__actions">
                <button class="products__button products__button--info button button-card">
                    Info
                </button>
                <button class="products__button products__button--buy button button-card">
                    Buy - $${product.price.toFixed(2)}
                </button>
            </div>
        </article> 
        `;
        productsHTML.push(productHTML);
    }
    const productsList = document.querySelector('.products__list');
    productsList.innerHTML = productsHTML.join('');
}
renderProducts(products);