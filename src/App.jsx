import React, { useMemo, useState, useEffect } from 'react'
import { PieChart, Pie, Tooltip as RTooltip, ResponsiveContainer, Legend, BarChart, Bar, XAxis, YAxis } from 'recharts'

const uid = () => Math.random().toString(36).slice(2, 10)
const todayISO = () => new Date().toISOString().slice(0, 10)

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : initialValue
    } catch {
      return initialValue
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {}
  }, [key, value])
  return [value, setValue]
}

// --- CATEGORÍAS Y SUBCATEGORÍAS ---
const PRESET = [
  { tipo: 'gasto', nombre: 'Vivienda y hogar', subs: ['Alquiler o hipoteca', 'Electricidad', 'Agua', 'Gas', 'Internet / teléfono', 'Comunidad / mantenimiento', 'Reparaciones', 'Muebles y decoración', 'Limpieza / productos del hogar', 'Electrodomésticos'] },
  { tipo: 'gasto', nombre: 'Alimentación', subs: ['Supermercado', 'Fruta y verdura', 'Panadería', 'Carne y pescado', 'Comida rápida', 'Restaurantes', 'Cafeterías / bares', 'Comida a domicilio', 'Bebidas / alcohol'] },
  { tipo: 'gasto', nombre: 'Transporte', subs: ['Combustible', 'Transporte público', 'Taxi / VTC', 'Aparcamiento', 'Peajes', 'Mantenimiento vehículo', 'Seguro vehículo', 'Compra de vehículo', 'Bicicleta / patinete'] },
  { tipo: 'gasto', nombre: 'Salud y bienestar', subs: ['Farmacia', 'Médico', 'Dentista', 'Psicología', 'Óptica', 'Fisioterapia', 'Gimnasio / deporte', 'Seguro médico', 'Suplementos / vitaminas'] },
  { tipo: 'gasto', nombre: 'Ocio y tiempo libre', subs: ['Cine / teatro', 'Conciertos / eventos', 'Viajes', 'Hoteles / alojamiento', 'Hobbies', 'Videojuegos', 'Libros / revistas', 'Streaming (Netflix, Spotify)', 'Eventos deportivos'] },
  { tipo: 'gasto', nombre: 'Educación y formación', subs: ['Libros de texto', 'Cursos / formación online', 'Universidad', 'Material escolar', 'Guardería / colegio', 'Clases particulares', 'Idiomas'] },
  { tipo: 'gasto', nombre: 'Tecnología', subs: ['Móvil / tablet', 'Ordenador / periféricos', 'Suscripciones digitales', 'Software / apps', 'Reparaciones', 'Accesorios'] },
  { tipo: 'gasto', nombre: 'Ropa y cuidado personal', subs: ['Ropa', 'Calzado', 'Accesorios / joyas', 'Peluquería', 'Cosmética', 'Perfumería', 'Ropa deportiva'] },
  { tipo: 'gasto', nombre: 'Mascotas', subs: ['Comida', 'Veterinario', 'Accesorios', 'Aseo / peluquería', 'Seguro mascota'] },
  { tipo: 'gasto', nombre: 'Impuestos y finanzas', subs: ['Impuestos locales', 'IVA / IRPF', 'Comisiones bancarias', 'Tarjetas de crédito', 'Seguros (hogar, coche, vida)', 'Gestoría / asesoría'] },
  { tipo: 'gasto', nombre: 'Otros', subs: ['Donaciones', 'Regalos', 'Multas', 'Pérdidas / errores', 'Cuotas / membresías', 'Imprevistos'] },
  { tipo: 'ingreso', nombre: 'Trabajo y empleo', subs: ['Salario mensual', 'Horas extra', 'Bonos / incentivos', 'Propinas'] },
  { tipo: 'ingreso', nombre: 'Negocios y autónomos', subs: ['Ventas', 'Servicios profesionales', 'Comisiones', 'Reembolsos', 'Alquileres recibidos'] },
  { tipo: 'ingreso', nombre: 'Inversiones', subs: ['Dividendos', 'Intereses bancarios', 'Criptomonedas', 'Bolsa / fondos', 'Alquileres de inmuebles'] },
  { tipo: 'ingreso', nombre: 'Gobierno y ayudas', subs: ['Prestaciones', 'Subsidios', 'Devolución de impuestos'] },
  { tipo: 'ingreso', nombre: 'Otros ingresos', subs: ['Regalos', 'Venta de segunda mano', 'Lotería / premios', 'Devoluciones', 'Otros'] },
]

export default function App() {
  const [categorias, setCategorias] = useLocalStorage('gf_categorias', [])
  const [subcats, setSubcats] = useLocalStorage('gf_subcats', [])
  const [movs, setMovs] = useLocalStorage('gf_movs', [])
  const [tab, setTab] = useState('inicio')
  const [periodo, setPeriodo] = useState('mes')
  const [editId, setEditId] = useState(null)

  useEffect(() => {
    if (categorias.length === 0 && subcats.length === 0) {
      const newCats = []
      const newSubs = []
      PRESET.forEach(cat => {
        const catId = uid()
        newCats.push({ id: catId, tipo: cat.tipo, nombre: cat.nombre })
        cat.subs.forEach(s => newSubs.push({ id: uid(), categoria_id: catId, nombre: s }))
      })
      setCategorias(newCats)
      setSubcats(newSubs)
    }
  }, [])

  const catsIngreso = categorias.filter(c => c.tipo === 'ingreso')
  const catsGasto = categorias.filter(c => c.tipo === 'gasto')

  const movsPeriodo = useMemo(() => {
    if (periodo === 'todo') return movs
    const now = new Date()
    const yy = now.getFullYear()
    const mm = now.getMonth() + 1
    if (periodo === 'anio') return movs.filter(m => new Date(m.fecha).getFullYear() === yy)
    return movs.filter(m => {
      const d = new Date(m.fecha)
      return d.getFullYear() === yy && d.getMonth() + 1 === mm
    })
  }, [movs, periodo])

  const resumen = useMemo(() => {
    const gastos = movsPeriodo.filter(m => m.tipo === 'gasto').reduce((a, b) => a + Number(b.monto || 0), 0)
    const ingresos = movsPeriodo.filter(m => m.tipo === 'ingreso').reduce((a, b) => a + Number(b.monto || 0), 0)
    return { gastos, ingresos, balance: ingresos - gastos }
  }, [movsPeriodo])

  const porCategoria = useMemo(() => {
    const map = new Map()
    movsPeriodo.forEach(m => {
      if (m.tipo !== 'gasto') return
      const cat = categorias.find(c => c.id === m.categoria_id)
      if (!cat) return
      map.set(cat.nombre, (map.get(cat.nombre) || 0) + Number(m.monto || 0))
    })
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }))
  }, [movsPeriodo, categorias])

  const dataBarras = useMemo(() => {
    const map = new Map()
    movsPeriodo.filter(m => m.tipo === 'gasto').forEach(m => {
      const d = new Date(m.fecha)
      const key = periodo === 'mes' ? String(d.getDate()).padStart(2, '0') : `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getFullYear()).slice(2)}`
      map.set(key, (map.get(key) || 0) + Number(m.monto))
    })
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0])).map(([label, value]) => ({ label, value }))
  }, [movsPeriodo, periodo])

  function addMovimiento(payload) {
    setMovs([{ id: uid(), ...payload }, ...movs])
    setTab('inicio')
  }

  function updateMovimiento(id, payload) {
    setMovs(movs.map(m => (m.id === id ? { ...m, ...payload } : m)))
    setEditId(null)
    setTab('inicio')
  }

  function deleteMovimiento(id) {
    setMovs(movs.filter(m => m.id !== id))
  }

  function addCategoria(tipo) {
    const nombre = prompt('Nombre de la categoría:')
    if (!nombre) return null
    const c = { id: uid(), tipo, nombre }
    setCategorias([c, ...categorias])
    return c.id
  }

  function addSubcatInline(categoria_id) {
    const nombre = prompt('Nombre de la subcategoría:')
    if (!nombre) return null
    const s = { id: uid(), categoria_id, nombre }
    setSubcats([s, ...subcats])
    return s.id
  }

  function exportCSV() {
    const header = ['id', 'fecha', 'tipo', 'categoria', 'subcategoria', 'monto', 'nota']
    const rows = movs.map(m => {
      const cat = categorias.find(c => c.id === m.categoria_id)?.nombre || ''
      const sub = subcats.find(s => s.id === m.subcategoria_id)?.nombre || ''
      return [m.id, m.fecha, m.tipo, cat, sub, String(m.monto).replace('.', ','), (m.nota || '').replace(/\n/g, ' ')]
    })
    const csv = [header, ...rows].map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'gastos-export.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify({ categorias, subcats, movs })], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'backup-gastos.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  // --- COMPONENTES UI ---

  const MovimientoForm = ({ tipo, editId }) => {
    const editing = Boolean(editId)
    const base = movs.find(m => m.id === editId) || { fecha: todayISO(), tipo, categoria_id: '', subcategoria_id: '', monto: '', nota: '' }
    const [fecha, setFecha] = useState(base.fecha)
    const [categoriaId, setCategoriaId] = useState(base.categoria_id || '')
    const [subcatId, setSubcatId] = useState(base.subcategoria_id || '')
    const [monto, setMonto] = useState(String(base.monto || ''))
    const [nota, setNota] = useState(base.nota || '')

    const cats = tipo === 'gasto' ? catsGasto : catsIngreso
    const subs = subcats.filter(s => String(s.categoria_id) === String(categoriaId))
    const canSave = fecha && categoriaId && monto && Number(monto) > 0
    const payload = { fecha, tipo, categoria_id: categoriaId, subcategoria_id: subcatId || null, monto: Number(monto), nota }

    return (
      <div className="card">
        <h3>{editing ? 'Editar' : 'Nuevo'} {tipo === 'gasto' ? 'Gasto' : 'Ingreso'}</h3>
        <div className="row">
          <div className="grow">
            <label className="label">Fecha</label>
            <input type="date" value={fecha} onChange={e => setFecha(e.target.value)} />
          </div>
        </div>
        <div className="row">
          <div className="grow">
            <label className="label">Categoría</label>
            <select value={categoriaId} onChange={e => setCategoriaId(e.target.value)}>
              <option value="">— Elige categoría —</option>
              {cats.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
            <button className="btn small" onClick={() => { const id = addCategoria(tipo); if (id) setCategoriaId(id) }}>+ Nueva categoría</button>
          </div>
          <div className="grow">
            <label className="label">Subcategoría (opcional)</label>
            <select value={subcatId} onChange={e => setSubcatId(e.target.value)}>
              <option value="">— Elige subcategoría —</option>
              {subs.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
            </select>
            <button className="btn small" onClick={() => { if (!categoriaId) { alert('Primero elige categoría'); return } const id = addSubcatInline(categoriaId); if (id) setSubcatId(id) }}>+ Nueva subcategoría</button>
          </div>
        </div>
        <div className="row">
          <div className="grow">
            <label className="label">Importe</label>
            <input type="text" inputMode="decimal" placeholder="0,00" value={monto} onChange={e => setMonto(e.target.value.replace(',', '.'))} />
          </div>
          <div className="grow">
            <label className="label">Nota</label>
            <input placeholder="Opcional" value={nota} onChange={e => setNota(e.target.value)} />
          </div>
        </div>
        {!editing
          ? <button className="btn primary" onClick={() => canSave && addMovimiento(payload)}>Guardar</button>
          : (
            <div className="row">
              <button className="btn primary" onClick={() => canSave && updateMovimiento(editId, payload)}>Actualizar</button>
              <button className="btn" onClick={() => { setEditId(null); setTab('inicio') }}>Cancelar</button>
            </div>
          )}
      </div>
    )
  }

  const ListaMovs = () => (
    <div className="list">
      {movsPeriodo.map(m => {
        const cat = categorias.find(c => c.id === m.categoria_id)
        const sub = subcats.find(s => s.id === m.subcategoria_id)
        return (
          <div className="item" key={m.id}>
            <div onClick={() => { setEditId(m.id); setTab(m.tipo) }} style={{ cursor: 'pointer' }}>
              <div><strong className={m.tipo === 'gasto' ? 'money-neg' : 'money-pos'}>{m.tipo === 'gasto' ? '-' : '+'}{Number(m.monto).toFixed(2)} €</strong></div>
              <div className="muted">{m.fecha} · {(cat?.nombre || 'Sin categoría')}{sub ? (' · ' + sub.nombre) : ''}{m.nota ? (' · ' + m.nota) : ''}</div>
            </div>
            <button className="btn small" onClick={() => deleteMovimiento(m.id)}>Borrar</button>
          </div>
        )
      })}
    </div>
  )

  const PeriodoSelector = () => (
    <div className="card">
      <h3>Periodo</h3>
      <div className="period-grid">
        <button className={`btn${periodo === 'mes' ? ' primary' : ''}`} onClick={() => setPeriodo('mes')}>Mes</button>
        <button className={`btn${periodo === 'anio' ? ' primary' : ''}`} onClick={() => setPeriodo('anio')}>Año</button>
        <button className={`btn${periodo === 'todo' ? ' primary' : ''}`} onClick={() => setPeriodo('todo')}>Todo</button>
      </div>
    </div>
  )

  const Exportar = () => (
    <div className="card">
      <h3>Exportar / Importar</h3>
      <div className="row">
        <button className="btn grow primary" onClick={exportCSV}>Descargar CSV</button>
        <button className="btn grow" onClick={exportJSON}>Exportar JSON</button>
      </div>
      <div style={{ marginTop: 10 }}>
        <a href="https://www.buymeacoffee.com/" target="_blank" rel="noreferrer">
          <button className="btn primary">Invítame un café ☕</button>
        </a>
      </div>
    </div>
  )

  const ManageCategorias = () => (
    <div className="card">
      <h3>Categorías y subcategorías</h3>
      <div className="row">
        <button className="btn primary" onClick={() => addCategoria('gasto')}>+ Cat. gasto</button>
        <button className="btn primary" onClick={() => addCategoria('ingreso')}>+ Cat. ingreso</button>
      </div>
      <ul>
        {categorias.map(c => (
          <li key={c.id} style={{ marginTop: 8 }}>
            <strong>{c.nombre}</strong> <span className="muted">({c.tipo})</span>
            <div style={{ marginTop: 4 }}>
              {subcats.filter(s => s.categoria_id === c.id).map(s => <span key={s.id} className="chip" style={{ marginRight: 6 }}>{s.nombre}</span>)}
              <button className="btn small" onClick={() => addSubcatInline(c.id)}>+ Subcat</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )

  return (
    <div className="container">
      <h1>GASTOS FÁCIL</h1>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab ${tab === 'inicio' ? 'active' : ''}`} onClick={() => setTab('inicio')}>Inicio</button>
        <button className={`tab ${tab === 'resumen' ? 'active' : ''}`} onClick={() => setTab('resumen')}>Resumen</button>
        <button className={`tab ${tab === 'categorias' ? 'active' : ''}`} onClick={() => setTab('categorias')}>Categorías</button>
        <button className={`tab ${tab === 'exportar' ? 'active' : ''}`} onClick={() => setTab('exportar')}>Exportar</button>
      </div>

      <div className="block-gap"></div>

      {tab === 'inicio' && (
        <>
          <div className="row">
            <button className="btn primary grow" onClick={() => setTab('gasto')}>+ Gasto</button>
            <button className="btn primary grow" onClick={() => setTab('ingreso')}>+ Ingreso</button>
          </div>
          <div className="card">
            <h3>Balance actual</h3>
            <p><strong>Ingresos:</strong> {resumen.ingresos.toFixed(2)} €</p>
            <p><strong>Gastos:</strong> {resumen.gastos.toFixed(2)} €</p>
            <p><strong>Balance:</strong> {resumen.balance.toFixed(2)} €</p>
          </div>
          <ListaMovs />
        </>
      )}

      {tab === 'gasto' && <MovimientoForm tipo="gasto" editId={editId} />}
      {tab === 'ingreso' && <MovimientoForm tipo="ingreso" editId={editId} />}

      {tab === 'resumen' && (
        <>
          <PeriodoSelector />
          <div className="card">
            <h3>Gráfico por categoría</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={porCategoria} dataKey="value" nameKey="name" fill="#00C6E0" label />
                <Legend />
                <RTooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="card">
            <h3>Gastos por día / mes</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dataBarras}>
                <XAxis dataKey="label" />
                <YAxis />
                <Bar dataKey="value" fill="#00C6E0" />
                <RTooltip />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      {tab === 'categorias' && <ManageCategorias />}
      {tab === 'exportar' && <Exportar />}

      <footer>
        <p>© {new Date().getFullYear()} Gastos Fácil</p>
      </footer>
    </div>
  )
}
