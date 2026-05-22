// Importa hooks de React para estado y efectos
import { useState, useEffect } from 'react';
// Importa Link para navegación y useNavigate para redirigir
import { Link, useNavigate } from 'react-router-dom';
// Importa la instancia de axios configurada con el token
import api from '../api/axios';
// Importa los estilos globales
import '../App.css';

export default function Alumnos() {
  // Estado para la lista de alumnos
  const [alumnos, setAlumnos] = useState([]);
  // Estado para el formulario de agregar/editar
  const [form, setForm] = useState({ nombre: '', apellido: '' });
  // Estado para saber si estamos editando (guarda el id)
  const [editId, setEditId] = useState(null);
  // Estado para mostrar mensajes de error
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Carga todos los alumnos desde el backend
  const cargar = async () => {
    try {
      const res = await api.get('/api/alumnos');
      setAlumnos(res.data);
    } catch { setError('Error al cargar alumnos'); }
  };

  // Ejecuta cargar() al montar el componente
  useEffect(() => { cargar(); }, []);

  // Guarda o actualiza un alumno según si hay editId
  const guardar = async () => {
    // Valida que los campos no estén vacíos
    if (!form.nombre || !form.apellido) return setError('Completa todos los campos');
    try {
      if (editId) {
        // Si hay editId, actualiza el alumno existente
        await api.put(`/api/alumnos/${editId}`, form);
      } else {
        // Si no hay editId, crea un nuevo alumno
        await api.post('/api/alumnos', form);
      }
      // Limpia el formulario y recarga la lista
      setForm({ nombre: '', apellido: '' });
      setEditId(null);
      setError('');
      cargar();
    } catch { setError('Error al guardar'); }
  };

  // Elimina un alumno por su id
  const eliminar = async (id) => {
    // Pide confirmación antes de eliminar
    if (!confirm('¿Eliminar alumno?')) return;
    await api.delete(`/api/alumnos/${id}`);
    cargar();
  };

  // Carga los datos del alumno en el formulario para editar
  const editar = (a) => {
    setForm({ nombre: a.nombre, apellido: a.apellido });
    setEditId(a.id);
  };

  // Cierra sesión eliminando el token y redirige al login
  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <>
      {/* Barra de navegación principal */}
      <nav className="navbar">
        <Link to="/alumnos">Alumnos</Link>
        <Link to="/profesores">Profesores</Link>
        <Link to="/materias">Materias</Link>
        <Link to="/notas">Notas</Link>
        <button onClick={logout}>Cerrar Sesión</button>
      </nav>
      <div className="container">
        <div className="card">
          <h2>Gestión de Alumnos</h2>
          {/* Muestra error si existe */}
          {error && <div className="error">{error}</div>}
          {/* Formulario para agregar o editar alumno */}
          <div className="form-group">
            <input placeholder="Nombre" value={form.nombre}
              onChange={e => setForm({...form, nombre: e.target.value})} />
            <input placeholder="Apellido" value={form.apellido}
              onChange={e => setForm({...form, apellido: e.target.value})} />
            <button className="btn btn-primary" onClick={guardar}>
              {/* Cambia el texto según si es edición o nuevo */}
              {editId ? 'Actualizar' : 'Agregar'}
            </button>
            {/* Botón cancelar solo visible al editar */}
            {editId && (
              <button className="btn btn-warning" onClick={() => { setEditId(null); setForm({ nombre: '', apellido: '' }); }}>
                Cancelar
              </button>
            )}
          </div>
          {/* Tabla con la lista de alumnos */}
          <table>
            <thead>
              <tr><th>ID</th><th>Nombre</th><th>Apellido</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {/* Renderiza una fila por cada alumno */}
              {alumnos.map(a => (
                <tr key={a.id}>
                  <td>{a.id}</td>
                  <td>{a.nombre}</td>
                  <td>{a.apellido}</td>
                  <td className="gap">
                    {/* Botón para editar el alumno */}
                    <button className="btn btn-warning" onClick={() => editar(a)}>Editar</button>
                    {/* Botón para eliminar el alumno */}
                    <button className="btn btn-danger" onClick={() => eliminar(a.id)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}