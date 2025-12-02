const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// Create upload folder
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

let incidents = [];

// Fetch all incidents
app.get('/incidents', (req, res) => res.json(incidents));

// Add new incident
app.post('/incidents', upload.single('media'), (req, res) => {
  const { lat, lng, type, severity, description } = req.body;
  const media = req.file ? `/uploads/${req.file.filename}` : null;
  const newIncident = { lat, lng, type, severity, description, media, timestamp: Date.now() };
  incidents.push(newIncident);
  io.emit('new-incident', newIncident);
  res.json({ status: 'ok', incident: newIncident });
});

io.on('connection', socket => console.log('New client connected'));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
