// Store JWT after login
function setToken(token) {
	localStorage.setItem('mehndi_token', token);
}

function getToken() {
	return localStorage.getItem('mehndi_token');
}

// Booking logic
async function bookMehndi() {
	const date = document.getElementById('date').value;
	const designType = document.getElementById('designType').value;
	const notes = document.getElementById('notes').value;
	const token = getToken();
	if (!token) {
		document.getElementById('bookingMsg').innerText = 'Please login first.';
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
	document.getElementById('bookingMsg').innerText = data.message || data.error;
}

// Login logic
async function login() {
	const email = document.getElementById('email').value;
	const password = document.getElementById('password').value;
	const res = await fetch('http://localhost:5000/login', {
		method: 'POST',
		headers: {'Content-Type':'application/json'},
		body: JSON.stringify({ email, password })
	});
	const data = await res.json();
	if (data.token) {
		setToken(data.token);
		window.location.href = 'booking.html';
	} else {
		alert(data.message || data.error);
	}
}

// Signup logic
async function signup() {
	const name = document.getElementById('name').value;
	const email = document.getElementById('email').value;
	const password = document.getElementById('password').value;
	const msgDiv = document.getElementById('signupMsg');
	msgDiv.innerText = '';
	const res = await fetch('http://localhost:5000/register', {
		method: 'POST',
		headers: {'Content-Type':'application/json'},
		body: JSON.stringify({ name, email, password })
	});
	const data = await res.json();
	if (data.message === 'User registered!') {
		msgDiv.innerText = 'Signup successful! Logging you in...';
		console.log('Signup successful, waiting before redirect...');
		setTimeout(async () => {
			await loginAfterSignup(email, password);
		}, 3000);
	} else {
		msgDiv.innerText = data.message || data.error;
		console.log('Signup error:', data.message || data.error);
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
		window.location.href = 'booking.html';
	} else {
		alert('Signup succeeded, but login failed. Please try logging in.');
	}
}
