// Helper functions
function setToken(token) {
  localStorage.setItem('mehndi_token', token);
}
function getToken() {
  return localStorage.getItem('mehndi_token');
}
function showAuth(type) {
  document.getElementById('loginForm').style.display = type === 'login' ? '' : 'none';
  document.getElementById('signupForm').style.display = type === 'signup' ? '' : 'none';
  document.getElementById('showLogin').classList.toggle('active', type === 'login');
  document.getElementById('showSignup').classList.toggle('active', type === 'signup');
}

// Login logic
async function login() {
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const msgDiv = document.getElementById('loginMsg');
  msgDiv.innerText = '';
  const res = await fetch('http://localhost:5000/login', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (data.token) {
    setToken(data.token);
    msgDiv.innerText = 'Login successful!';
    loadBookings();
  } else {
    msgDiv.innerText = data.message || data.error;
  }
}

// Signup logic
async function signup() {
  const name = document.getElementById('signupName').value;
  const email = document.getElementById('signupEmail').value;
  const password = document.getElementById('signupPassword').value;
  const msgDiv = document.getElementById('signupMsg');
  msgDiv.innerText = '';
  const res = await fetch('http://localhost:5000/register', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ name, email, password })
  });
  const data = await res.json();
  console.log('Signup response:', data);
  if (data.message === 'User registered!') {
    msgDiv.innerText = 'Signup successful! Logging you in...';
    msgDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(async () => {
      await loginAfterSignup(email, password);
    }, 2000);
  } else {
    msgDiv.innerText = data.message || data.error;
    msgDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

async function loginAfterSignup(email, password) {
  const res = await fetch('http://localhost:5000/login', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (data.token) {
    setToken(data.token);
    document.getElementById('loginMsg').innerText = 'Login successful!';
    loadBookings();
    showAuth('login');
  } else {
    document.getElementById('loginMsg').innerText = 'Signup succeeded, but login failed. Please try logging in.';
    showAuth('login');
  }
}

// Booking logic
async function bookMehndi() {
  const date = document.getElementById('bookingDate').value;
  const designType = document.getElementById('bookingDesign').value;
  const notes = document.getElementById('bookingNotes').value;
  const msgDiv = document.getElementById('bookingMsg');
  msgDiv.innerText = '';
  const token = getToken();
  if (!token) {
    msgDiv.innerText = 'Please login first.';
    return;
  }
  const res = await fetch('http://localhost:5000/bookings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + token
    },
    body: JSON.stringify({ date, designType, notes })
  });
  const data = await res.json();
  msgDiv.innerText = data.message || data.error;
  if (data.message) loadBookings();
}

// Load user's bookings
async function loadBookings() {
  const token = getToken();
  const bookingsDiv = document.getElementById('userBookings');
  if (!token) {
    bookingsDiv.innerHTML = '<p>Please login to view your bookings.</p>';
    return;
  }
  const res = await fetch('http://localhost:5000/bookings', {
    method: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    }
  });
  const data = await res.json();
  if (Array.isArray(data) && data.length) {
    bookingsDiv.innerHTML = '<h3>Your Bookings</h3>' + data.map(b => `<div class="booking-item"><strong>Date:</strong> ${new Date(b.date).toLocaleDateString()}<br><strong>Design:</strong> ${b.designType}<br><strong>Notes:</strong> ${b.notes || ''}</div>`).join('<hr>');
  } else {
    bookingsDiv.innerHTML = '<h3>Your Bookings</h3><p>No bookings found.</p>';
  }
}

// On page load, show login and load bookings if token exists
window.onload = function() {
  showAuth('login');
  loadBookings();
};
