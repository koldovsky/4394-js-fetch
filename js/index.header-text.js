const greetings = ['Вітання!', 'Привіт!', 'Доброго дня!', 'Здоровенькі були!', 'Вітаємо!'];
const colors = ['red', 'blue', 'green', 'purple', 'orange', 'crimson', 'teal', 'magenta'];

const title = document.querySelector('h1');
title.innerText = greetings[Math.floor(Math.random() * greetings.length)];
title.style.color = colors[Math.floor(Math.random() * colors.length)];

const titlesH2 = document.querySelectorAll('h2');
titlesH2[1].innerText = 'Зв\'яжіться з нами';

