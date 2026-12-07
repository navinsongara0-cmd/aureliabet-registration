const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'registrations.json');

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

function readRegistrations() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]', 'utf8');
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(raw || '[]');
}

app.post('/api/register', (req, res) => {
  const { username, currency, email, dob, promoCode } = req.body;

  if (!username || !email || !dob) {
    return res.status(400).json({
      ok: false,
      message: 'Username, email, and date of birth are required.'
    });
  }

  const records = readRegistrations();
  const newEntry = {
    id: Date.now(),
    username,
    currency,
    email,
    dob,
    promoCode: promoCode || null,
    submittedAt: new Date().toISOString()
  };

  records.push(newEntry);
  fs.writeFileSync(DATA_FILE, JSON.stringify(records, null, 2), 'utf8');

  console.log('New Registration Saved:', newEntry);
  res.status(201).json({
    ok: true,
    message: 'Registration saved successfully.',
    data: newEntry
  });
});

app.get('/api/registrations', (req, res) => {
  const records = readRegistrations();
  res.json({
    total: records.length,
    registrations: records
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});