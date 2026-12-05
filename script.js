
// Smooth navigation

document.querySelectorAll('.navbar a').forEach(link => {

    link.addEventListener('click', function(event) {

        const target = document.querySelector(
            this.getAttribute('href')
        );

        if (target) {
            event.preventDefault();

            target.scrollIntoView({
                behavior: 'smooth'
            });
        }

    });

});


// Academic and Others card interaction

document.querySelectorAll('.image-card').forEach(card => {

    card.addEventListener('click', () => {

        card.classList.toggle('selected');

    });

});


// Social media card interaction

document.querySelectorAll('.social-card').forEach(card => {

    card.addEventListener('click', () => {

        card.classList.toggle('selected');

    });

});


// Welcome message

console.log("Welcome to Shahadat Shishir's Portfolio!");
