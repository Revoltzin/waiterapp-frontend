import { useState, useEffect } from 'react'
import {
  getCategories, createCategory,
  getProducts, createProduct,
} from '../api.js'

export default function AdminPage() {
  const [tab, setTab] = useState('categories')

  return (
    <div className="page">
      <h1 className="page-title" style={{ marginBottom: '1.25rem' }}>Administração</h1>

      <div className="tab-nav">
        <button className={`tab-btn${tab === 'categories' ? ' active' : ''}`} onClick={() => setTab('categories')}>
          📁 Categorias
        </button>
        <button className={`tab-btn${tab === 'products' ? ' active' : ''}`} onClick={() => setTab('products')}>
          🍽️ Produtos
        </button>
      </div>

      {tab === 'categories' ? <CategoriesTab /> : <ProductsTab />}
    </div>
  )
}

/* ──────────────────────────────────────────────
   Categories Tab
────────────────────────────────────────────── */
function CategoriesTab() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('')
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null) // { type: 'success'|'error', msg }

  const load = () => getCategories().then(c => { setCategories(c); setLoading(false) })
  useEffect(() => { load() }, [])

  const handleCreate = async e => {
    e.preventDefault()
    if (!name.trim()) return
    setSaving(true)
    setFeedback(null)
    try {
      await createCategory(name.trim(), icon.trim())
      setName(''); setIcon('')
      setFeedback({ type: 'success', msg: 'Categoria criada com sucesso!' })
      load()
    } catch {
      setFeedback({ type: 'error', msg: 'Erro ao criar categoria. Tente novamente.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '1.5rem', alignItems: 'start' }}>

      {/* List */}
      <div className="card">
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', letterSpacing: '1px', marginBottom: '1rem' }}>
          Categorias Cadastradas
        </h3>
        {loading ? (
          <div className="loading-text">Carregando...</div>
        ) : categories.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📁</div>
            <div className="empty-text">Nenhuma categoria cadastrada</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {categories.map(cat => (
              <div key={cat._id} style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '11px 14px', background: 'var(--gray)',
                borderRadius: 'var(--radius-sm)',
              }}>
                <span style={{ fontSize: '1.4rem', width: '28px', textAlign: 'center' }}>{cat.icon || '📁'}</span>
                <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{cat.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create form */}
      <div className="card">
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', letterSpacing: '1px', marginBottom: '1.5rem' }}>
          Nova Categoria
        </h3>
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label className="form-label">Nome *</label>
            <input
              className="form-input"
              placeholder="Ex: Bebidas"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Ícone (emoji)</label>
            <input
              className="form-input"
              placeholder="Ex: 🍺"
              value={icon}
              onChange={e => setIcon(e.target.value)}
              style={{ fontSize: '1.25rem', textAlign: 'center' }}
            />
          </div>

          {feedback && (
            <div className={feedback.type === 'success' ? 'alert-success' : 'alert-error'}>
              {feedback.type === 'success' ? '✅' : '⚠️'} {feedback.msg}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={saving || !name.trim()}
          >
            {saving ? 'Salvando...' : '+ Criar Categoria'}
          </button>
        </form>
      </div>
    </div>
  )
}

/* ──────────────────────────────────────────────
   Products Tab
────────────────────────────────────────────── */
function ProductsTab() {
  const [products, setProducts]   = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading]     = useState(true)

  const [form, setForm] = useState({
    name: '', description: '', price: '', category: '',
  })
  const [imageFile, setImageFile]     = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [saving, setSaving]           = useState(false)
  const [feedback, setFeedback]       = useState(null)

  const load = () => {
    Promise.all([getProducts(), getCategories()]).then(([p, c]) => {
      setProducts(p)
      setCategories(c)
      setLoading(false)
      setForm(f => ({ ...f, category: f.category || c[0]?._id || '' }))
    })
  }
  useEffect(() => { load() }, [])

  const setField = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const handleImageChange = e => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    const reader = new FileReader()
    reader.onload = ev => setImagePreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  const handleCreate = async e => {
    e.preventDefault()
    if (!form.name || !form.price || !form.category) return
    setSaving(true)
    setFeedback(null)
    try {
      const fd = new FormData()
      fd.append('name', form.name)
      fd.append('description', form.description)
      fd.append('price', form.price)
      fd.append('category', form.category)
      if (imageFile) fd.append('image', imageFile)
      await createProduct(fd)
      setForm({ name: '', description: '', price: '', category: categories[0]?._id || '' })
      setImageFile(null)
      setImagePreview(null)
      setFeedback({ type: 'success', msg: 'Produto criado com sucesso!' })
      load()
    } catch {
      setFeedback({ type: 'error', msg: 'Erro ao criar produto. Tente novamente.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 420px', gap: '1.5rem', alignItems: 'start' }}>

      {/* List */}
      <div className="card">
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', letterSpacing: '1px', marginBottom: '1rem' }}>
          Produtos Cadastrados
        </h3>
        {loading ? (
          <div className="loading-text">Carregando...</div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🍽️</div>
            <div className="empty-text">Nenhum produto cadastrado</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {products.map(p => (
              <div key={p._id} style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '10px 12px', background: 'var(--gray)', borderRadius: 'var(--radius-sm)',
              }}>
                {p.imagePath
                  ? <img src={`/uploads/${p.imagePath}`} alt={p.name}
                      style={{ width: '46px', height: '46px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }}
                      onError={e => { e.target.style.display = 'none' }}
                    />
                  : <div style={{ width: '46px', height: '46px', background: 'var(--gray-2)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>🍽️</div>
                }
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: '600', fontSize: '0.875rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {p.name}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {p.category?.icon} {p.category?.name}
                  </div>
                </div>
                <span style={{ color: 'var(--red)', fontWeight: '700', fontSize: '0.9rem', flexShrink: 0 }}>
                  R$ {Number(p.price).toFixed(2).replace('.', ',')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create form */}
      <div className="card">
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', letterSpacing: '1px', marginBottom: '1.5rem' }}>
          Novo Produto
        </h3>
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label className="form-label">Nome *</label>
            <input
              className="form-input"
              placeholder="Ex: Hambúrguer Artesanal"
              value={form.name}
              onChange={e => setField('name', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Descrição</label>
            <input
              className="form-input"
              placeholder="Breve descrição do produto"
              value={form.description}
              onChange={e => setField('description', e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
            <div className="form-group">
              <label className="form-label">Preço (R$) *</label>
              <input
                className="form-input"
                type="number"
                step="0.01"
                min="0"
                placeholder="0,00"
                value={form.price}
                onChange={e => setField('price', e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Categoria *</label>
              <select
                className="form-input"
                value={form.category}
                onChange={e => setField('category', e.target.value)}
                required
              >
                <option value="">Selecione</option>
                {categories.map(c => (
                  <option key={c._id} value={c._id}>{c.icon} {c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Imagem</label>
            <div
              className="img-upload-area"
              onClick={() => document.getElementById('img-input').click()}
            >
              {imagePreview
                ? <img src={imagePreview} alt="preview" style={{ maxHeight: '130px', borderRadius: '8px', objectFit: 'cover' }} />
                : (
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    <div style={{ fontSize: '1.75rem', marginBottom: '6px' }}>📷</div>
                    Clique para selecionar uma imagem
                  </div>
                )
              }
            </div>
            <input
              id="img-input"
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleImageChange}
            />
          </div>

          {feedback && (
            <div className={feedback.type === 'success' ? 'alert-success' : 'alert-error'}>
              {feedback.type === 'success' ? '✅' : '⚠️'} {feedback.msg}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={saving || !form.name.trim() || !form.price || !form.category}
          >
            {saving ? 'Salvando...' : '+ Criar Produto'}
          </button>
        </form>
      </div>
    </div>
  )
}
