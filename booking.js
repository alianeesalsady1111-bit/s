/* =========================================================
   Babylon Cinema - booking.js (used only by booking.html)
   The visitor picks a film, a showtime and seats, writes a
   name, and gets a ticket. Bookings are saved in the browser
   (localStorage), so booked seats stay taken after a refresh.
   ========================================================= */


/* ---------- 1. Settings ---------- */

const TICKET_PRICE = 7.5;                       // every ticket costs $7.50
const ROWS = ['A', 'B', 'C', 'D', 'E', 'F'];    // 6 rows
const SEATS_PER_ROW = 8;                        // 8 seats in each row = 48 seats per hall
const STORAGE_KEY = 'babylonBookings';          // name of our data in localStorage

// Seats already sold at the box office (sample data, the same for every showing).
const SOLD_SEATS = ['A4', 'A5', 'C2', 'C3', 'D6', 'E7', 'F1', 'F8'];


/* ---------- 2. Elements from the page ---------- */

const filmSelect = document.querySelector('#film');
const filmPoster = document.querySelector('#film-poster');
const timeSelect = document.querySelector('#showtime');
const seatMap = document.querySelector('#seat-map');
const bookingForm = document.querySelector('#booking-form');
const nameInput = document.querySelector('#customer-name');
const bookingMessage = document.querySelector('#booking-message');
const ticket = document.querySelector('#ticket');
const clearButton = document.querySelector('#clear-bookings');

// The seats the visitor has clicked, for example ['C4', 'C5'].
let selectedSeats = [];


/* ---------- 3. Saving and loading bookings ---------- */

// try/catch: some browsers block saving (for example some private windows).
// If that happens, the page still works; it just does not remember bookings.

// Returns the list of saved bookings (an empty list if there are none).
function getBookings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      return [];
    }
    return JSON.parse(saved);   // turn the saved text back into a list
  } catch (error) {
    return [];
  }
}

// Adds one booking to the saved list.
function saveBooking(booking) {
  const bookings = getBookings();
  bookings.push(booking);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));   // save the list as text
  } catch (error) {
    // saving is blocked: the ticket still shows, but the seats are not remembered
  }
}

// Returns every taken seat for the film and time chosen right now.
function getTakenSeats() {
  let takenSeats = SOLD_SEATS.slice();   // start with a copy of the sold seats
  const bookings = getBookings();

  for (const booking of bookings) {
    if (booking.film === filmSelect.value && booking.time === timeSelect.value) {
      takenSeats = takenSeats.concat(booking.seats);
    }
  }
  return takenSeats;
}


/* ---------- 4. Drawing the seats ---------- */

// Builds the seat buttons for the chosen film and time.
function drawSeats() {
  seatMap.innerHTML = '';   // remove the old seats
  selectedSeats = [];
  const takenSeats = getTakenSeats();

  for (const row of ROWS) {
    // One row: a label (A, B, C...) followed by 8 seats.
    const rowDiv = document.createElement('div');
    rowDiv.className = 'seat-row';

    const label = document.createElement('span');
    label.className = 'row-label';
    label.textContent = row;
    rowDiv.appendChild(label);

    for (let number = 1; number <= SEATS_PER_ROW; number++) {
      const seatId = row + number;   // for example "C4"

      const seat = document.createElement('button');
      seat.type = 'button';           // a normal button, so it does not send the form
      seat.className = 'seat';
      seat.textContent = number;
      seat.setAttribute('aria-label', 'Seat ' + seatId);

      if (takenSeats.includes(seatId)) {
        seat.classList.add('taken');
        seat.disabled = true;         // taken seats cannot be clicked
      } else {
        seat.setAttribute('aria-pressed', 'false');
        seat.addEventListener('click', function () {
          toggleSeat(seat, seatId);
        });
      }

      rowDiv.appendChild(seat);
    }

    seatMap.appendChild(rowDiv);
  }

  updateSummary();
}

// Selects a free seat, or unselects it if it was already selected.
function toggleSeat(seat, seatId) {
  const position = selectedSeats.indexOf(seatId);   // -1 means "not in the list"

  if (position === -1) {
    selectedSeats.push(seatId);
    seat.classList.add('selected');
    seat.setAttribute('aria-pressed', 'true');
  } else {
    selectedSeats.splice(position, 1);   // remove 1 item at that position
    seat.classList.remove('selected');
    seat.setAttribute('aria-pressed', 'false');
  }

  updateSummary();
}


/* ---------- 5. Summary and total price ---------- */

// The film name as written in the drop-down list.
function getFilmTitle() {
  return filmSelect.options[filmSelect.selectedIndex].text;
}

// Shows the poster of the chosen film. Each poster file has the same name as
// the option's value, so value="hexed" shows images/posters/hexed.jpg.
function showPoster() {
  filmPoster.src = 'images/posters/' + filmSelect.value + '.jpg';
  filmPoster.alt = 'Film poster for ' + getFilmTitle();
}

function updateSummary() {
  const total = selectedSeats.length * TICKET_PRICE;

  document.querySelector('#summary-film').textContent = getFilmTitle();
  document.querySelector('#summary-time').textContent = timeSelect.value;

  if (selectedSeats.length === 0) {
    document.querySelector('#summary-seats').textContent = 'None yet';
  } else {
    document.querySelector('#summary-seats').textContent = selectedSeats.join(', ');
  }

  // toFixed(2) always shows two decimals: 15 becomes "15.00".
  document.querySelector('#summary-total').textContent = '$' + total.toFixed(2);
}


/* ---------- 6. Confirming the booking ---------- */

bookingForm.addEventListener('submit', function (event) {
  event.preventDefault();   // stay on this page

  const name = nameInput.value.trim();

  if (selectedSeats.length === 0) {
    bookingMessage.textContent = 'Please choose at least one seat.';
    return;   // stop here
  }

  if (name.length < 2) {
    bookingMessage.textContent = 'Please write your name (at least 2 letters).';
    nameInput.focus();
    return;
  }

  bookingMessage.textContent = '';

  // An object that holds everything about this booking.
  const booking = {
    code: 'BC-' + Date.now().toString().slice(-6),   // last 6 digits of the time = a short code
    name: name,
    film: filmSelect.value,
    filmTitle: getFilmTitle(),
    time: timeSelect.value,
    seats: selectedSeats,
    total: selectedSeats.length * TICKET_PRICE
  };

  saveBooking(booking);
  showTicket(booking);

  nameInput.value = '';
  drawSeats();   // draw again: the seats just booked now show as taken
});

// Fills in the ticket and shows it.
function showTicket(booking) {
  document.querySelector('#ticket-count').textContent = booking.seats.length;   // "Admit 2"
  document.querySelector('#ticket-code').textContent = booking.code;
  document.querySelector('#ticket-name').textContent = booking.name;
  document.querySelector('#ticket-film').textContent = booking.filmTitle;
  document.querySelector('#ticket-time').textContent = booking.time;
  document.querySelector('#ticket-seats').textContent = booking.seats.join(', ');
  document.querySelector('#ticket-total').textContent = '$' + booking.total.toFixed(2);

  ticket.hidden = false;
  ticket.scrollIntoView({ behavior: 'smooth' });
}


/* ---------- 7. Events and start ---------- */

// When the film changes, show its poster and draw the seats for that showing.
filmSelect.addEventListener('change', function () {
  showPoster();
  drawSeats();
});

// When the time changes, draw the seats for that showing.
timeSelect.addEventListener('change', drawSeats);

// Deletes all saved bookings (useful when testing).
clearButton.addEventListener('click', function () {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    // nothing was saved, so there is nothing to delete
  }
  ticket.hidden = true;
  drawSeats();
});

// Show the right poster and draw the seats when the page first opens.
const urlParams = new URLSearchParams(window.location.search);
const preselectedFilm = urlParams.get('film');
if (preselectedFilm) {
  for (let i = 0; i < filmSelect.options.length; i++) {
    if (filmSelect.options[i].value === preselectedFilm) {
      filmSelect.selectedIndex = i;
      break;
    }
  }
}

showPoster();
drawSeats();

