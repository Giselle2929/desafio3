import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import '../App.css';

export default function Profesores() {
  const [profesores, setProfesores] = useState([]);
  const [form, setForm] = useState({ nombre: '' });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const cargar = async () => {
    try {
      const res = await api.get('/api/profesores');
      setProfesores(res.data);
    } catch { setError('Error al cargar profesores'); }
  };

  useEffect(() => { cargar(); }, []);

  const guardar = async () => {
    if (!form.nombre) return setError('Ingresa el nombre');
    try {
      if (editId) {
        await api.put(`/api/profesores/${editId}`, form);
      } else {
        await api.post('/api/profesores', form);
      }
      setForm({ nombre: '' });
      setEditId(null);
      setError('');
      cargar();
    } catch { setError('Error al guardar'); }
  };

  const eliminar = async (id) => {
    if (!confirm('¿Eliminar profesor?')) return;
    await api.delete(`/api/profesores/${id}`);
    cargar();
  };

  const editar = (p) => {
    setForm({ nombre: p.nombre });
    setEditId(p.id);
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
          <h2>Gestión de Profesores</h2>
          {error && <div className="error">{error}</div>}
          <div className="form-group">
            <input placeholder="Nombre del profesor" value={form.nombre}
              onChange={e => setForm({...form, nombre: e.target.value})} />
            <button className="btn btn-primary" onClick={guardar}>
              {editId ? 'Actualizar' : 'Agregar'}
            </button>
            {editId && (
              <button className="btn btn-warning" onClick={() => { setEditId(null); setForm({ nombre: '' }); }}>
                Cancelar
              </button>
            )}
          </div>
          <table>
            <thead>
              <tr><th>ID</th><th>Nombre</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {profesores.map(p => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.nombre}</td>
                  <td className="gap">
                    <button className="btn btn-warning" onClick={() => editar(p)}>Editar</button>
                    <button className="btn btn-danger" onClick={() => eliminar(p.id)}>Eliminar</button>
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