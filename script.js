
console.log("Outlaw Survivors website loaded!");

document.querySelectorAll('nav a').forEach(link => {
    link.addEventListener('click', () => {
        console.log("Navegação:", link.textContent);
    });
});
