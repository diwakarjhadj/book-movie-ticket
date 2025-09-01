
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { prisma } = require('./db');

const movies = require('./routes/movies');
const theaters = require('./routes/theaters');
const halls = require('./routes/halls');
const shows = require('./routes/shows');
const bookings = require('./routes/bookings');
const analytics = require('./routes/analytics');

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.get('/', (req, res) => res.json({ ok: true, name: 'movie-booking-api' }));

app.use('/movies', movies);
app.use('/theaters', theaters);
app.use('/halls', halls);
app.use('/shows', shows);
app.use('/bookings', bookings);
app.use('/analytics', analytics);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error', detail: err.message });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
