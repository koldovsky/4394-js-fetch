const clockElement = document.querySelector('.header__clock');
function updateClock() {
    clockElement.innerText = new Date().toLocaleTimeString('uk');
}
setInterval(updateClock, 1000);
updateClock();