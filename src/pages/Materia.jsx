import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import '../App.css';

export default function Materias() {
  const [materias, setMaterias] = useState([]);
  const [profesores, setProfesores] = useState([]);
  const [form, setForm] = useState({ nombre: '', profesor: { id: '' } });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const cargar = async () => {
    try {
      const [m, p] = await Promise.all([
        api.get('/api/materias'),
        api.get('/api/profesores')
      ]);
      setMaterias(m.data);
      setProfesores(p.data);
    } catch { setError('Error al cargar datos'); }
  };

  useEffect(() => { cargar(); }, []);

  const guardar = async () => {
    if (!form.nombre || !form.profesor.id) return setError('Completa todos los campos');
    try {
      const payload = {
        nombre: form.nombre,
        profesor: { id: Number(form.profesor.id) }
      };
      if (editId) {
        await api.put(`/api/materias/${editId}`, payload);
      } else {
        await api.post('/api/materias', payload);
      }
      setForm({ nombre: '', profesor: { id: '' } });
      setEditId(null);
      setError('');
      cargar();
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Error al guardar');
    }
  };

  const eliminar = async (id) => {
    if (!confirm('¿Eliminar materia?')) return;
    try {
      await api.delete(`/api/materias/${id}`);
      cargar();
    } catch { setError('Error al eliminar'); }
  };

  const editar = (m) => {
    setForm({ nombre: m.nombre, profesor: { id: m.profesor?.id || '' } });
    setEditId(m.id);
  };

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <>
      <nav className="navbar">
        <Link to="/alumnos">Alumnos</Link>
        <Link to="/profesores">Profesores</Link>
        <Link to="/materias">Materias</Link>
        <Link to="/notas">Notas</Link>
        <button onClick={logout}>Cerrar Sesión</button>
      </nav>
      <div className="container">
        <div className="card">
          <h2>Gestión de Materias</h2>
          {error && <div className="error">{error}</div>}
          <div className="form-group">
            <input placeholder="Nombre de la materia" value={form.nombre}
              onChange={e => setForm({...form, nombre: e.target.value})} />
            <select value={form.profesor.id}
              onChange={e => setForm({...form, profesor: { id: e.target.value }})}>
              <option value="">Seleccionar profesor</option>
              {profesores.map(p => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
            <button className="btn btn-primary" onClick={guardar}>
              {editId ? 'Actualizar' : 'Agregar'}
            </button>
            {editId && (
              <button className="btn btn-warning" onClick={() => {
                setEditId(null);
                setForm({ nombre: '', profesor: { id: '' } });
              }}>
                Cancelar
              </button>
            )}
          </div>
          <table>
            <thead>
              <tr><th>ID</th><th>Nombre</th><th>Profesor</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {materias.map(m => (
                <tr key={m.id}>
                  <td>{m.id}</td>
                  <td>{m.nombre}</td>
                  <td>{m.profesor?.nombre || '-'}</td>
                  <td className="gap">
                    <button className="btn btn-warning" onClick={() => editar(m)}>Editar</button>
                    <button className="btn btn-danger" onClick={() => eliminar(m.id)}>Eliminar</button>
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