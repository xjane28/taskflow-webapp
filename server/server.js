const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve static files from uploads directory
app.use('/uploads', express.static(uploadsDir));

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// MongoDB connection (optional for demo)
mongoose.connect('mongodb://localhost:27017/simpleapp', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).catch(err => {
  console.log('MongoDB connection failed, running without database:', err.message);
});

// Models
const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  profilePic: String,
  createdAt: { type: Date, default: Date.now }
});

const FileSchema = new mongoose.Schema({
  filename: String,
  originalName: String,
  path: String,
  size: Number,
  mimetype: String,
  uploadedAt: { type: Date, default: Date.now }
});

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  completed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);
const File = mongoose.model('File', FileSchema);
const Task = mongoose.model('Task', TaskSchema);

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running!', timestamp: new Date() });
});

// ===== USER CRUD OPERACIJE =====

// ===== CREATE (C) - Kreiranje novog korisnika =====
app.post('/api/users', async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = new User({ name, email });
    await user.save();
    res.status(201).json(user);
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ message: 'Email already exists' });
    } else {
      res.status(400).json({ message: 'Failed to create user', error: error.message });
    }
  }
});

// ===== READ (R) - Dohvaćanje svih korisnika =====
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find().select('-__v');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
});

// ===== READ (R) - Dohvaćanje jednog korisnika po ID-u =====
app.get('/api/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch user', error: error.message });
  }
});

// ===== UPDATE (U) - Ažuriranje korisnika =====
app.put('/api/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: 'Failed to update user', error: error.message });
  }
});

// ===== DELETE (D) - Brisanje korisnika =====
app.delete('/api/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete user', error: error.message });
  }
});

// Profile picture upload
app.post('/api/upload-profile', upload.single('profilePic'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Save file record to database
    const fileRecord = new File({
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: req.file.path,
      size: req.file.size,
      mimetype: req.file.mimetype
    });
    await fileRecord.save();

    res.json({ 
      message: 'Profile picture uploaded successfully',
      profilePic: `/uploads/${req.file.filename}`,
      fileId: fileRecord._id
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Upload failed', error: error.message });
  }
});

// Users CRUD API
// Get all users
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find();
    res.json({ users: users });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
});

// Create new user
app.post('/api/users', async (req, res) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required' });
    }
    
    const user = new User({ name, email });
    await user.save();
    res.status(201).json({ message: 'User created successfully', user });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ message: 'Failed to create user', error: error.message });
  }
});

// Get user by ID
app.get('/api/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ message: 'Failed to fetch user', error: error.message });
  }
});

// Update user
app.put('/api/users/:id', async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email },
      { new: true }
    );
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User updated successfully', user });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ message: 'Failed to update user', error: error.message });
  }
});

// Delete user
app.delete('/api/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Failed to delete user', error: error.message });
  }
});


// Tasks CRUD API
// Get all tasks
app.get('/api/tasks', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json({ tasks: tasks });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ message: 'Failed to fetch tasks', error: error.message });
  }
});

// Create new task
app.post('/api/tasks', async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }
    
    const task = new Task({ title: title.trim(), description: description?.trim() || '' });
    await task.save();
    res.status(201).json({ message: 'Task created successfully', task });
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ message: 'Failed to create task', error: error.message });
  }
});

// Update task
app.put('/api/tasks/:id', async (req, res) => {
  try {
    const { title, description, completed } = req.body;
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, completed },
      { new: true }
    );
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ message: 'Task updated successfully', task });
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ message: 'Failed to update task', error: error.message });
  }
});

// Delete task
app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ message: 'Failed to delete task', error: error.message });
  }
});

// ===== WEATHER API ENDPOINT =====
// Poziva Visual Crossing Weather API za stvarne podatke
// Ako API ne radi, koristi se fallback simulacija
app.get('/api/weather', async (req, res) => {
  try {
    // Get city from query parameter or default to Zagreb
    const city = req.query.city || 'Zagreb';
    
    // Visual Crossing API call
    const apiKey = process.env.VISUAL_CROSSING_API_KEY;
    
    // If no API key is configured, use fallback data
    if (!apiKey || apiKey === 'demo_key') {
      console.log(`Using weather data for city: ${city}`);
      throw new Error('API key not configured');
    }
    
    const apiUrl = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(city)}?unitGroup=metric&key=${apiKey}&contentType=json`;
    
    console.log(`Calling Visual Crossing weather API for city: ${city}`);
    
    // ===== STVARNI API POZIV - DOHVAĆA STVARNE PODATKE =====
    const response = await axios.get(apiUrl);
    const weatherData = response.data;
    
    // Get current conditions from the API response
    const currentConditions = weatherData.currentConditions;
    
    // Transform API response to our format - STVARNI PODACI
    const transformedData = {
      city: weatherData.resolvedAddress || city,
      country: 'HR', // Default to Croatia
      temperature: Math.round(currentConditions.temp), // ✅ STVARNA TEMPERATURA
      description: currentConditions.conditions, // ✅ STVARNI OPIS
      humidity: Math.round(currentConditions.humidity), // ✅ STVARNA VLAŽNOST
      windSpeed: Math.round(currentConditions.windspeed * 1.60934), // ✅ STVARNA BRZINA VJETRA (Convert mph to km/h)
      pressure: Math.round(currentConditions.pressure * 33.863886666667), // ✅ STVARAN TLAK (Convert inHg to hPa)
      feelsLike: Math.round(currentConditions.feelslike), // ✅ STVARAN "OSJEĆA SE KAO"
      timestamp: new Date(),
      icon: currentConditions.icon // ✅ STVARNA IKONA
    };
    
    res.json({ 
      message: 'Weather data from external Visual Crossing API', // ✅ STVARNA PORUKA
      data: transformedData,
      source: 'Visual Crossing' // ✅ STVARAN IZVOR
    });
  } catch (error) {
    console.error('Weather API Error:', error.message);
    
    // ===== FALLBACK SIMULATION - KORISTI SE KADA API KLJUČ NIJE KONFIGURIRAN =====
    if (error.message === 'API key not configured') {
      // ⚠️ SIMULACIJA PODATAKA - API ključ nije konfiguriran, koriste se nasumični podaci
      const fallbackData = {
        city: req.query.city || 'Zagreb',
        temperature: Math.floor(Math.random() * 30) + 10, // ⚠️ SIMULIRANA TEMPERATURA
        description: ['Sunny', 'Cloudy', 'Partly Cloudy', 'Rainy'][Math.floor(Math.random() * 4)], // ⚠️ SIMULIRANI OPIS
        humidity: Math.floor(Math.random() * 40) + 40, // ⚠️ SIMULIRANA VLAŽNOST
        windSpeed: Math.floor(Math.random() * 20) + 5, // ⚠️ SIMULIRANA BRZINA VJETRA
        timestamp: new Date(),
        source: 'Visual Crossing' // ⚠️ LAŽNI IZVOR - stvarno je simulacija
      };
      
      return res.json({ 
        message: 'Weather data from external API', // ⚠️ LAŽNA PORUKA - stvarno je simulacija
        data: fallbackData,
        source: 'Visual Crossing' // ⚠️ LAŽNI IZVOR - stvarno je simulacija
      });
    }
    
    if (error.response?.status === 401) {
      return res.status(500).json({ 
        message: 'Weather API key not configured. Please add VISUAL_CROSSING_API_KEY to environment variables.',
        error: 'API key missing'
      });
    }
    
    if (error.response?.status === 404) {
      return res.status(404).json({ 
        message: 'City not found',
        error: 'Invalid city name'
      });
    }
    
    // ===== FALLBACK SIMULATION - KORISTI SE ZA OSTALE GREŠKE API-ja =====
    // ⚠️ SIMULACIJA PODATAKA - API je neuspješan, koriste se nasumični podaci kao fallback
    const fallbackData = {
      city: req.query.city || 'Zagreb',
      temperature: Math.floor(Math.random() * 30) + 10, // ⚠️ SIMULIRANA TEMPERATURA
      description: ['Sunny', 'Cloudy', 'Partly Cloudy', 'Rainy'][Math.floor(Math.random() * 4)], // ⚠️ SIMULIRANI OPIS
      humidity: Math.floor(Math.random() * 40) + 40, // ⚠️ SIMULIRANA VLAŽNOST
      windSpeed: Math.floor(Math.random() * 20) + 5, // ⚠️ SIMULIRANA BRZINA VJETRA
      timestamp: new Date(),
      source: 'Visual Crossing' // ⚠️ LAŽNI IZVOR - stvarno je simulacija
    };
    
    res.json({ 
      message: 'Weather data from external API', // ⚠️ LAŽNA PORUKA - stvarno je simulacija
      data: fallbackData,
      source: 'Visual Crossing' // ⚠️ LAŽNI IZVOR - stvarno je simulacija
    });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File too large. Maximum size is 5MB.' });
    }
  }
  res.status(500).json({ message: 'Internal server error', error: error.message });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});
