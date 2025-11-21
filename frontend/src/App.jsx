import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { MapContainer, TileLayer, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Dog, Plus, MapPin, Phone, Trash2, Edit, X, Save, Camera, Filter } from 'lucide-react';
import useTheme from './hooks/useTheme';
import './App.css';

// --- Configuración de Iconos para Leaflet (Fix estándar) ---
import L from 'leaflet';
import iconMarker from 'leaflet/dist/images/marker-icon.png';
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
    iconUrl: iconMarker,
    iconRetinaUrl: iconRetina,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// --- Componente: Capturar Clic en Mapa ---
function LocationSelector({ setZona }) {
    useMapEvents({
        click(e) {
            const { lat, lng } = e.latlng;
            // Guardamos las coordenadas como texto
            setZona(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
            Swal.fire({
                toast: true, position: 'top-end', icon: 'success', 
                title: 'Ubicación capturada', showConfirmButton: false, timer: 1500
            });
        },
    });
    return null;
}

function App() {
  // Configuración
  const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
  const API_URL = `${BASE_URL}/reportes`; 
  const [theme, setTheme] = useTheme();

  // Estados de Datos
  const [reportes, setReportes] = useState([]);
  const [filtro, setFiltro] = useState('');
  
  // Estados de UI
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(false);
  const [idEditar, setIdEditar] = useState(null);
  const [preview, setPreview] = useState(null);

  // Estado del Formulario
  const initialForm = { titulo: '', tipo: 'Perro', estado: 'Perdido', zona: '', descripcion: '', contacto: '' };
  const [form, setForm] = useState(initialForm);
  const [archivo, setArchivo] = useState(null);

  // 1. Cargar Reportes
  const fetchReportes = async () => {
    try {
        const url = filtro ? `${API_URL}?estado=${filtro}` : API_URL;
        const res = await fetch(url);
        if(!res.ok) throw new Error('Error al cargar');
        setReportes(await res.json());
    } catch (error) {
        console.error(error);
    }
  };

  useEffect(() => { fetchReportes(); }, [filtro]);

  // 2. Manejo de Archivos (Previsualización)
  const handleFileChange = (e) => {
      const file = e.target.files[0];
      if (file) {
          setArchivo(file);
          setPreview(URL.createObjectURL(file));
      }
  };

  // 3. Abrir Modal para Editar
  const abrirEditar = (reporte) => {
      setForm({
          titulo: reporte.titulo,
          tipo: reporte.tipo,
          estado: reporte.estado,
          zona: reporte.zona,
          descripcion: reporte.descripcion,
          contacto: reporte.contacto
      });
      setPreview(reporte.imagen ? `${BASE_URL}/uploads/${reporte.imagen}` : null);
      setEditando(true);
      setIdEditar(reporte.id);
      setModalAbierto(true);
  };

  // 4. Cerrar y Limpiar
  const cerrarModal = () => {
      setModalAbierto(false);
      setEditando(false);
      setForm(initialForm);
      setArchivo(null);
      setPreview(null);
  };

  // 5. Enviar Formulario (Crear o Editar)
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validaciones
    if (!form.titulo.trim() || !form.zona.trim()) return Swal.fire('Faltan datos', 'El título y la ubicación son obligatorios', 'warning');
    if (form.contacto.length < 7) return Swal.fire('Contacto inválido', 'Ingresa un número de teléfono real', 'warning');

    const formData = new FormData();
    Object.keys(form).forEach(key => formData.append(key, form[key]));
    if (archivo) formData.append('imagen', archivo);

    try {
        const url = editando ? `${API_URL}/${idEditar}` : API_URL;
        const method = editando ? 'PUT' : 'POST';

        const res = await fetch(url, { method, body: formData });
        
        if (res.ok) {
            Swal.fire({ icon: 'success', title: editando ? 'Actualizado' : 'Publicado', showConfirmButton: false, timer: 1500 });
            cerrarModal();
            fetchReportes();
        } else {
            Swal.fire('Error', 'No se pudo guardar el reporte', 'error');
        }
    } catch (error) {
        Swal.fire('Error de red', 'No se pudo conectar con el servidor', 'error');
    }
  };

  // 6. Borrar Reporte
  const borrar = async (id) => {
      const result = await Swal.fire({
          title: '¿Estás seguro?', text: "No podrás revertir esto", icon: 'warning',
          showCancelButton: true, confirmButtonColor: '#ef4444', confirmButtonText: 'Sí, eliminar'
      });

      if (result.isConfirmed) {
          await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
          fetchReportes();
          Swal.fire('Eliminado', 'El reporte ha sido borrado.', 'success');
      }
  };

  return (
    <div className="container">
      {/* --- HEADER --- */}
      <header className="header">
        <div className="header-title" style={{display:'flex', alignItems:'center', gap:'15px'}}>
            <div style={{background: 'var(--primary)', padding:'10px', borderRadius:'12px', color:'white'}}>
                <Dog size={32} />
            </div>
            <div>
                <h1>PetFinder</h1>
                <span style={{fontSize:'0.9rem', opacity:0.7}}>Red de rescate animal</span>
            </div>
        </div>
        <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
            <select className="theme-select" value={theme} onChange={e=>setTheme(e.target.value)}>
                <option value="light">🌞 Día</option>
                <option value="dark">🌙 Noche</option>
            </select>
            <button className="btn btn-primary" onClick={() => setModalAbierto(true)}>
                <Plus size={20} /> Publicar
            </button>
        </div>
      </header>

      {/* --- FILTROS --- */}
      <div style={{marginBottom:'25px', display:'flex', gap:'10px', overflowX:'auto', paddingBottom:'5px'}}>
          <button className={`btn ${filtro==='' ? 'btn-primary' : ''}`} onClick={()=>setFiltro('')} style={{background: filtro===''?'':'var(--card-bg)'}}>
            <Filter size={16}/> Todos
          </button>
          <button className={`btn ${filtro==='Perdido' ? 'btn-primary' : ''}`} onClick={()=>setFiltro('Perdido')} style={{background: filtro==='Perdido'?'':'var(--card-bg)'}}>
            🔴 Perdidos
          </button>
          <button className={`btn ${filtro==='Encontrado' ? 'btn-primary' : ''}`} onClick={()=>setFiltro('Encontrado')} style={{background: filtro==='Encontrado'?'':'var(--card-bg)'}}>
            🟢 Encontrados
          </button>
      </div>

      {/* --- GRID DE REPORTES --- */}
      <div className="grid-reportes">
        {reportes.map((r) => (
            <div key={r.id} className="card">
                <span className={`badge ${r.estado}`}>{r.estado}</span>
                {r.imagen ? (
                    <img src={`${BASE_URL}/uploads/${r.imagen}`} className="card-img-top" alt="Mascota" />
                ) : (
                    <div className="card-img-top" style={{display:'flex', alignItems:'center', justifyContent:'center', background:'#e5e7eb', color:'#9ca3af'}}>
                        <Camera size={48} />
                    </div>
                )}
                <div className="card-body">
                    <h3 style={{margin:'0 0 5px 0'}}>{r.titulo}</h3>
                    <p style={{display:'flex', alignItems:'center', gap:'5px', color:'var(--primary)', fontSize:'0.9rem', fontWeight:'bold'}}>
                        <MapPin size={14} /> {r.zona}
                    </p>
                    <p style={{fontSize:'0.9rem', color:'var(--text-color)', opacity:0.8, minHeight:'40px'}}>
                        {r.descripcion}
                    </p>
                    <div style={{marginTop:'15px', paddingTop:'15px', borderTop:'1px solid var(--border-color)', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                        <span style={{display:'flex', alignItems:'center', gap:'5px', fontWeight:'bold'}}>
                            <Phone size={16} /> {r.contacto}
                        </span>
                        <div style={{display:'flex', gap:'5px'}}>
                            <button className="btn-icon" onClick={() => abrirEditar(r)} title="Editar"><Edit size={18}/></button>
                            <button className="btn-icon" onClick={() => borrar(r.id)} title="Eliminar" style={{color:'#ef4444'}}><Trash2 size={18}/></button>
                        </div>
                    </div>
                </div>
            </div>
        ))}
      </div>

      {/* --- MODAL FORMULARIO --- */}
      {modalAbierto && (
        <div className="modal-overlay">
            <div className="modal-content">
                <div style={{display:'flex', justifyContent:'space-between', marginBottom:'20px'}}>
                    <h2 style={{margin:0}}>{editando ? 'Editar Reporte' : 'Nuevo Reporte'}</h2>
                    <button onClick={cerrarModal} style={{background:'none', border:'none', cursor:'pointer', color:'var(--text-color)'}}><X size={24}/></button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'15px'}}>
                        <div className="form-group">
                            <label>Título de la Mascota</label>
                            <input className="form-control" required value={form.titulo} onChange={e=>setForm({...form, titulo:e.target.value})} placeholder="Ej: Busco a Max" />
                        </div>
                        <div className="form-group">
                            <label>Estado</label>
                            <select className="form-control" value={form.estado} onChange={e=>setForm({...form, estado:e.target.value})}>
                                <option>Perdido</option>
                                <option>Encontrado</option>
                                <option>Resuelto</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Ubicación (Haz clic en el mapa)</label>
                        <input className="form-control" required value={form.zona} readOnly placeholder="Selecciona un punto en el mapa..." />
                        
                        {/* MAPA DE LEAFLET CORREGIDO */}
                        <div className="map-preview">
                            <MapContainer 
                                center={[-2.900, -79.005]} 
                                zoom={13} 
                                style={{ height: '100%', width: '100%' }}
                            >
                                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                <LocationSelector setZona={(coords) => setForm({...form, zona: coords})} />
                            </MapContainer>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Foto</label>
                        <input type="file" className="form-control" onChange={handleFileChange} accept="image/*" />
                        {preview && <img src={preview} alt="Previsualización" style={{width:'100%', height:'150px', objectFit:'cover', borderRadius:'10px', marginTop:'10px'}} />}
                    </div>

                    <div className="form-group">
                        <label>Descripción</label>
                        <textarea className="form-control" rows="3" value={form.descripcion} onChange={e=>setForm({...form, descripcion:e.target.value})} placeholder="Detalles como color, raza, collar..."></textarea>
                    </div>

                    <div className="form-group">
                        <label>Teléfono de Contacto</label>
                        <input type="tel" className="form-control" required value={form.contacto} onChange={e=>setForm({...form, contacto:e.target.value})} placeholder="Ej: 0991234567" />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{width:'100%', justifyContent:'center', fontSize:'1.1rem'}}>
                        <Save size={20}/> {editando ? 'Guardar Cambios' : 'Publicar Reporte'}
                    </button>
                </form>
            </div>
        </div>
      )}
    </div>
  );
}

export default App;