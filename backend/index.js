const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// IMPORTANTE: Esta ruta debe coincidir con tu foto (src -> routes -> reporteRoutes.js)
const rutas = require('./src/routes/reporteRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Servir imágenes estáticas
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Usar las rutas
app.use('/reportes', rutas);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Servidor listo en puerto ${PORT}`));