// ---------------------- DATA ----------------------
 const movies = [
     { id: 1, title: "Avatar: Fire & Ash", genre: "Sci-Fi / Adventure", price: 350, image: "images/avaatar-non_binder.png" },
     { id: 2, title: "Moana 2", genre: "Animation / Musical", price: 300, image: "images/dol - copy.png" },
     { id: 3, title: "The Amazing Spider-Man", genre: "Action / Superhero", price: 320, image: "images/spidermem.png" },
     { id: 4, title: "Interstellar 2", genre: "Sci-Fi / Drama", price: 380, image: "images/bio-space.png" }
 ];
 let selectedMovie = null;
 let selectedSeats = [];
 let bookedTickets = JSON.parse(localStorage.getItem('cinemaTickets') || '[]');
 // Seat layout: A1-A6, B1-B6, C1-C6, D1-D6
 const rows = ['A','B','C','D'];
 const seatsPerRow = 6;
 let takenSeatsGlobal = ['B3', 'C4']; // Pre-taken seats
 bookedTickets.forEach(ticket => {
     ticket.seats.forEach(seatId => {
         if (!takenSeatsGlobal.includes(seatId)) {
             takenSeatsGlobal.push(seatId);
         }
     });
 });
 // ---------------------- INITIALIZE ----------------------
 document.addEventListener('DOMContentLoaded', () => {
     renderMovies();
     updateTicketsList();
 });
 // ---------------------- SECTIONS ----------------------
 function showSection(id) {
     hideLoading();
     document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
     document.getElementById(id).classList.add('active');
     window.scrollTo(0,0);
 }
 // ---------------------- LOADING SCREEN ----------------------
 function showLoading(text = "Please wait...", duration = 1200) {
     const overlay = document.getElementById('loadingOverlay');
     document.getElementById('loadingText').textContent = text;
     overlay.classList.remove('hidden');
     return new Promise(resolve => {
         setTimeout(() => {
             overlay.classList.add('hidden');
             resolve();
         }, duration);
     });
 }
 function hideLoading() {
     document.getElementById('loadingOverlay').classList.add('hidden');
 }
 // ---------------------- MOVIES ----------------------
 function renderMovies() {
     const grid = document.getElementById('moviesGrid');
     grid.innerHTML = movies.map(movie => `
         <div class="movie-card" onclick="selectMovie(${movie.id})">
             <img src="${movie.image}" alt="${movie.title}">
             <div class="info">
                 <h3>${movie.title}</h3>
                 <p>${movie.genre}</p>
                 <p><strong>₱${movie.price}.00 / ticket</strong></p>
             </div>
         </div>
     `).join('');
 }
 async function selectMovie(id) {
     await showLoading("Opening movie details...");
     selectedMovie = movies.find(m => m.id === id);
     selectedSeats = [];
     
     // Show movie info
     document.getElementById('selectedMovieInfo').innerHTML = `
         <h3>${selectedMovie.title}</h3>
         <p>${selectedMovie.genre} — ₱${selectedMovie.price}.00/ticket</p>
     `;
     document.getElementById('ticketPrice').textContent = selectedMovie.price;
     
     renderSeats();
     updateSummary();
     showSection('booking');
 }
 // ---------------------- SEATS ----------------------
 function renderSeats() {
     const container = document.getElementById('seatsContainer');
     container.innerHTML = rows.map(row => {
         let seatsHtml = '';
         for (let i = 1; i <= seatsPerRow; i++) {
             const seatId = `${row}${i}`;
             const isTaken = takenSeatsGlobal.includes(seatId);
             const isSelected = selectedSeats.includes(seatId);
             let statusClass = 'available';
             if (isTaken) statusClass = 'taken';
             else if (isSelected) statusClass = 'selected';
             
             seatsHtml += `
                 <div class="seat ${statusClass}" 
                      id="seat-${seatId}"
                      onclick="toggleSeat('${seatId}', ${isTaken})">
                     ${seatId}
                 </div>
             `;
         }
         return `<div class="seat-row">${seatsHtml}</div>`;
     }).join('');
 }
 function toggleSeat(seatId, isTaken) {
     if (isTaken) return;
     
     const index = selectedSeats.indexOf(seatId);
     if (index > -1) {
         selectedSeats.splice(index, 1);
     } else {
         selectedSeats.push(seatId);
         selectedSeats.sort();
     }
     renderSeats();
     updateSummary();
 }
 function updateSummary() {
     const count = selectedSeats.length;
     document.getElementById('selectedSeatsText').textContent = count ? selectedSeats.join(', ') : 'None';
     document.getElementById('totalCost').textContent = (count * selectedMovie.price).toFixed(2);
     document.getElementById('confirmBtn').disabled = count === 0;
 }
 function goBack() {
     selectedMovie = null;
     selectedSeats = [];
     showSection('movies');
 }
 // ---------------------- BOOKING CONFIRMATION ----------------------
 async function confirmBooking() {
     await showLoading("Processing your booking...", 1500);
     
     const total = selectedSeats.length * selectedMovie.price;
     const bookingRef = 'TIX-' + Date.now().toString().slice(-8);
     const bookingDate = new Date().toLocaleString('en-PH', { dateStyle: 'full', timeStyle: 'short' });
     
     // Create ticket object
     const ticket = {
         ref: bookingRef,
         movie: selectedMovie.title,
         seats: [...selectedSeats],
         price: selectedMovie.price,
         total: total,
         date: bookingDate
     };
     
     // Save to storage
     bookedTickets.unshift(ticket);
     localStorage.setItem('cinemaTickets', JSON.stringify(bookedTickets));
     
     // Mark seats as taken
     selectedSeats.forEach(s => takenSeatsGlobal.push(s));
     
     // Show confirmation
     document.getElementById('ticketDetails').innerHTML = `
         <p><strong>Reference:</strong> ${bookingRef}</p>
         <p><strong>Movie:</strong> ${selectedMovie.title}</p>
         <p><strong>Seats:</strong> ${selectedSeats.join(', ')}</p>
         <p><strong>Total:</strong> ₱${total.toFixed(2)}</p>
         <p><strong>Date:</strong> ${bookingDate}</p>
     `;
     
     updateTicketsList();
     showSection('confirmation');
 }
 // ---------------------- SAVING & TICKET LIST ----------------------
 function saveTicket() {
     if (!bookedTickets.length) return;
     const latestTicket = bookedTickets[0];
     const ticketText = `
CinemaHub Ticket
Reference: ${latestTicket.ref}
Movie: ${latestTicket.movie}
Seats: ${latestTicket.seats.join(', ')}
Total: ₱${latestTicket.total.toFixed(2)}
Date: ${latestTicket.date}
     `.trim();

     const blob = new Blob([ticketText], { type: 'text/plain' });
     const url = URL.createObjectURL(blob);
     const link = document.createElement('a');
     link.href = url;
     link.download = `${latestTicket.ref}.txt`;
     link.click();
     URL.revokeObjectURL(url);
 }

 function updateTicketsList() {
     const ticketsList = document.getElementById('ticketsList');
     if (!bookedTickets.length) {
         ticketsList.innerHTML = '<p class="empty-text">You have no booked tickets yet.</p>';
         return;
     }

     ticketsList.innerHTML = bookedTickets.map(ticket => `
         <div class="ticket-item">
             <p><strong>${ticket.ref}</strong></p>
             <p>${ticket.movie}</p>
             <p>Seats: ${ticket.seats.join(', ')}</p>
             <p>Total: ₱${ticket.total.toFixed(2)}</p>
             <p>${ticket.date}</p>
             <button class="btn-secondary cancel-ticket-btn" onclick="cancelTicket('${ticket.ref}')">Cancel Booking</button>
         </div>
     `).join('');
 }

 async function cancelTicket(bookingRef) {
     const ticketIndex = bookedTickets.findIndex(ticket => ticket.ref === bookingRef);
     if (ticketIndex === -1) return;

     const confirmed = window.confirm('Cancel this ticket booking? This seat selection will become available again.');
     if (!confirmed) return;

     await showLoading('Canceling booking...', 900);

     const [cancelledTicket] = bookedTickets.splice(ticketIndex, 1);
     cancelledTicket.seats.forEach(seatId => {
         takenSeatsGlobal = takenSeatsGlobal.filter(seat => seat !== seatId);
     });

     localStorage.setItem('cinemaTickets', JSON.stringify(bookedTickets));
     updateTicketsList();
 }
