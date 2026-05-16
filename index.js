const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const services = [
  { id: 1, name: 'Swedish Massage', description: 'A relaxing full body massage', price: 95, duration: 60, isActive: true },
  { id: 2, name: 'Deep Tissue Massage', description: 'Targets deep muscle layers', price: 120, duration: 75, isActive: true },
  { id: 3, name: 'Hot Stone Massage', description: 'Warm stones for deep relaxation', price: 145, duration: 90, isActive: true },
  { id: 4, name: 'Prenatal Massage', description: 'Safe for expecting mothers', price: 110, duration: 60, isActive: true },
  { id: 5, name: 'Aromatherapy Massage', description: 'Essential oils for mind and body', price: 130, duration: 75, isActive: true }
];

app.get('/api/services', (req, res) => res.json(services));
app.get('/api/testimonials', (req, res) => res.json([]));
app.get('/api/gallery', (req, res) => res.json([]));
const bookings = [];

app.post('/api/bookings', (req, res) => {
  const booking = { id: bookings.length + 1, ...req.body, createdAt: new Date() };
  bookings.push(booking);
  console.log('New booking:', booking);
  res.json({ success: true, booking });
});

app.get('/api/bookings', (req, res) => {
  res.json(bookings);
});
app.listen(3001, () => console.log('Server running on port 3001'));