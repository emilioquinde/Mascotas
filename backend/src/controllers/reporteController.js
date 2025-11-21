const Model = require('../models/reporteModel');

const Controller = {
    getAll: async (req, res) => {
        try { res.json(await Model.getAll(req.query.estado)); } catch (e) { res.status(500).json({error:e.message}); }
    },
    
    getStats: async (req, res) => {
        try { res.json(await Model.getStats()); } catch (e) { res.status(500).json({error:e.message}); }
    },
    
    create: async (req, res) => {
        try { 
            // req.file viene de Multer. Si existe, guardamos el nombre.
            const data = {
                ...req.body,
                imagen: req.file ? req.file.filename : null
            };
            const id = await Model.create(data); 
            res.json({ id, message: 'Reporte creado' }); 
        } catch (e) { res.status(500).json({error:e.message}); }
    },

    update: async (req, res) => {
        try {
            const data = { ...req.body };
            // Si el usuario subió foto nueva, la usamos. Si no, Multer no llena req.file
            if (req.file) {
                data.imagen = req.file.filename;
            }
            const r = await Model.update(req.params.id, data);
            r === 0 ? res.status(404).json({message:'No encontrado'}) : res.json({message:'Actualizado correctamente'});
        } catch (e) { res.status(500).json({error:e.message}); }
    },

    delete: async (req, res) => {
        try { 
            const r = await Model.delete(req.params.id); 
            r === 0 ? res.status(404).json({message:'No encontrado'}) : res.json({message:'Eliminado'});
        } catch (e) { res.status(500).json({error:e.message}); }
    }
};

module.exports = Controller;