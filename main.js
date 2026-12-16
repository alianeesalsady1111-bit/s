/* =========================================================
   Babylon Cinema - main.js (used by every page)
   1. Opens and closes the menu on small screens
   2. Checks the contact form before it is sent
   ========================================================= */


/* ---------- 1. Menu button ---------- */

// Find the menu button and the navigation in the page.
const menuButton = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('#main-nav');

// When the button is clicked, add or remove the "open" class on the menu.
menuButton.addEventListener('click', function () {
  // classList.toggle returns true if the class was added (menu is now open).
  const isOpen = mainNav.classList.toggle('open');

  // Tell screen readers whether the menu is open or closed.
  menuButton.setAttribute('aria-expanded', isOpen);
});


/* ---------- 2. Contact form check ---------- */

const contactForm = document.querySelector('#contact-form');

// Only the contact page has this form, so this part runs only there.
if (contactForm) {
  contactForm.addEventListener('submit', function (event) {
    // Stop the page from reloading, so we can check the fields first.
    event.preventDefault();

    // Read what the visitor typed. trim() removes spaces at the start and end.
    const nameInput = document.querySelector('#name');
    const emailInput = document.querySelector('#email');
    const subjectInput = document.querySelector('#subject');
    const messageInput = document.querySelector('#message');

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const subject = subjectInput.value.trim();
    const message = messageInput.value.trim();

    // A simple email pattern: some text, then @, then text, a dot and more text.
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Check each field. An empty string ('') means "no error".
    let nameError = '';
    let emailError = '';
    let subjectError = '';
    let messageError = '';

    if (name.length < 2) {
      nameError = 'Please enter your name (at least 2 letters).';
    }

    if (!emailPattern.test(email)) {
      emailError = 'Please enter a valid email, for example ali@gmail.com.';
    }

    if (subject.length < 3) {
      subjectError = 'Please enter a subject.';
    }

    if (message.length < 10) {
      messageError = 'Please write a message of at least 10 characters.';
    }

    // Show or clear the error under each field.
    showError(nameInput, nameError);
    showError(emailInput, emailError);
    showError(subjectInput, subjectError);
    showError(messageInput, messageError);

    const formMessage = document.querySelector('#form-message');

    // If every error is empty, the form is valid.
    if (nameError === '' && emailError === '' && subjectError === '' && messageError === '') {
      formMessage.textContent = 'Thank you, ' + name + '! Your message is complete. (This is a student project, so messages are not sent anywhere.)';
      formMessage.className = 'form-message success';
      contactForm.reset();
    } else {
      formMessage.textContent = 'Please fix the fields marked in red.';
      formMessage.className = 'form-message error';
    }
  });
}

// Writes an error message under a field and colours its border red.
// Each field has a <span> for its error with the id "fieldname-error".
function showError(input, message) {
  const errorBox = document.querySelector('#' + input.id + '-error');
  errorBox.textContent = message;

  if (message === '') {
    input.classList.remove('invalid');
    input.removeAttribute('aria-invalid');
  } else {
    input.classList.add('invalid');
    input.setAttribute('aria-invalid', 'true');
  }
}
