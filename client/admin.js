async function loadBookings() {
  const token = document.getElementById('adminToken').value;
  const bookingsDiv = document.getElementById('allBookings');
  bookingsDiv.innerHTML = '<p>Loading...</p>';
  const res = await fetch('http://localhost:5000/all-bookings', {
    method: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    }
  });
  const data = await res.json();
  if (Array.isArray(data) && data.length) {
    bookingsDiv.innerHTML = '<h3>All Bookings</h3>' + data.map(b => `<div class="booking-item"><strong>User:</strong> ${b.user?.name || ''} (${b.user?.email || ''})<br><strong>Date:</strong> ${new Date(b.date).toLocaleDateString()}<br><strong>Design:</strong> ${b.designType}<br><strong>Notes:</strong> ${b.notes || ''}</div>`).join('<hr>');
  } else if (data.error) {
    bookingsDiv.innerHTML = `<p style='color:red;'>${data.error}</p>`;
  } else {
    bookingsDiv.innerHTML = '<h3>All Bookings</h3><p>No bookings found.</p>';
  }
}
