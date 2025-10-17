
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
	user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
	date: { type: Date, required: true },
	designType: { type: String, required: true },
	notes: String
});

module.exports = mongoose.model('Booking', bookingSchema);
