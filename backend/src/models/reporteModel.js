const db = require('../../db');

const ReporteModel = {
    // Obtener todos (con filtro opcional por estado)
    getAll: async (estado) => {
        let query = 'SELECT * FROM reportes';
        let params = [];
        if (estado) {
            query += ' WHERE estado = ?';
            params.push(estado);
        }
        query += ' ORDER BY fecha_creacion DESC';
        const [rows] = await db.query(query, params);
        return rows;
    },

    // Estadísticas para el admin
    getStats: async () => {
        const [rows] = await db.query('SELECT zona, COUNT(*) as total FROM reportes GROUP BY zona');
        return rows;
    },

    // Crear nuevo reporte
    create: async (d) => {
        const [res] = await db.query(
            'INSERT INTO reportes (titulo, tipo, estado, zona, descripcion, contacto, imagen) VALUES (?,?,?,?,?,?,?)', 
            [d.titulo, d.tipo, d.estado, d.zona, d.descripcion, d.contacto, d.imagen]
        );
        return res.insertId;
    },

    // Actualizar reporte (Edición completa)
    update: async (id, d) => {
        let query = 'UPDATE reportes SET titulo=?, tipo=?, estado=?, zona=?, descripcion=?, contacto=?';
        let params = [d.titulo, d.tipo, d.estado, d.zona, d.descripcion, d.contacto];
        
        // Si viene una imagen nueva, la actualizamos. Si es null, no tocamos ese campo en la BD.
        if (d.imagen) {
            query += ', imagen=?';
            params.push(d.imagen);
        }
        
        query += ' WHERE id=?';
        params.push(id);
        
        const [res] = await db.query(query, params);
        return res.affectedRows;
    },

    // Eliminar reporte
    delete: async (id) => {
        const [res] = await db.query('DELETE FROM reportes WHERE id=?', [id]);
        return res.affectedRows;
    }
};

module.exports = ReporteModel;