const express = require('express');
const router = express.Router();
const controller = require('../controllers/reporteController');
const multer = require('multer');
const path = require('path');

// Configuración de almacenamiento (Multer)
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); 
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname)); 
    }
});

const upload = multer({ storage: storage });

router.get('/', controller.getAll);
router.get('/stats', controller.getStats);
router.post('/', upload.single('imagen'), controller.create);
router.put('/:id', upload.single('imagen'), controller.update);
router.delete('/:id', controller.delete);

module.exports = router;