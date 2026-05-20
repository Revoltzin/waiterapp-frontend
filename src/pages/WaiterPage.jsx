import { useState, useEffect } from 'react'
import {
  getCategories, getProducts,
  getProductsByCategory, createOrder,
} from '../api.js'

export default function WaiterPage() {
  const [step, setStep] = useState('table') // table | menu | success
  const [tableInput, setTableInput] = useState('')
  const [table, setTable] = useState(null)

  const [categories, setCategories] = useState([])
  const [activeCategory, setActiveCategory] = useState(null) // null = todos
  const [products, setProducts] = useState([])
  const [prodLoading, setProdLoading] = useState(false)

  const [cart, setCart] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  /* Load categories once menu opens */
  useEffect(() => {
    if (step !== 'menu') return
    getCategories().then(setCategories)
  }, [step])

  /* Load products when category changes */
  useEffect(() => {
    if (step !== 'menu') return
    setProdLoading(true)
    const req = activeCategory
      ? getProductsByCategory(activeCategory)
      : getProducts()
    req.then(p => { setProducts(p); setProdLoading(false) })
  }, [activeCategory, step])

  /* Cart helpers */
  const cartQty   = id => cart.find(i => i.product._id === id)?.quantity ?? 0
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0)
  const cartTotal = cart.reduce((s, i) => s + i.product.price * i.quantity, 0)

  const addItem = product => setCart(prev => {
    const found = prev.find(i => i.product._id === product._id)
    if (found) return prev.map(i => i.product._id === product._id ? { ...i, quantity: i.quantity + 1 } : i)
    return [...prev, { product, quantity: 1 }]
  })

  const removeItem = id => setCart(prev => {
    const found = prev.find(i => i.product._id === id)
    if (!found) return prev
    if (found.quantity === 1) return prev.filter(i => i.product._id !== id)
    return prev.map(i => i.product._id === id ? { ...i, quantity: i.quantity - 1 } : i)
  })

  /* Submit order */
  const handleSubmit = async () => {
    if (cart.length === 0) return
    setSubmitting(true)
    setError('')
    try {
      await createOrder(Number(table), cart.map(i => ({
        product: i.product._id,
        quantity: i.quantity,
      })))
      setStep('success')
    } catch {
      setError('Não foi possível enviar o pedido. Verifique se o servidor está rodando.')
    } finally {
      setSubmitting(false)
    }
  }

  const reset = () => {
    setStep('table')
    setTable(null)
    setTableInput('')
    setCart([])
    setProducts([])
    setCategories([])
    setActiveCategory(null)
    setError('')
  }

  /* ── Step: table selection ── */
  if (step === 'table') return (
    <div className="page" style={{ display: 'flex', justifyContent: 'center', paddingTop: '4rem' }}>
      <div className="card" style={{ width: '100%', maxWidth: '400px', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🍽️</div>
        <h1 className="page-title" style={{ marginBottom: '0.4rem' }}>Novo Pedido</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>
          Informe o número da mesa para começar
        </p>
        <div className="form-group">
          <label className="form-label">Número da Mesa</label>
          <input
            className="form-input"
            type="number"
            min="1"
            placeholder="Ex: 5"
            value={tableInput}
            onChange={e => setTableInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && tableInput.trim()) {
                setTable(tableInput.trim())
                setStep('menu')
              }
            }}
            style={{ textAlign: 'center', fontSize: '1.4rem', padding: '13px' }}
            autoFocus
          />
        </div>
        <button
          className="btn btn-primary btn-full btn-lg"
          disabled={!tableInput.trim()}
          onClick={() => { setTable(tableInput.trim()); setStep('menu') }}
        >
          Abrir Mesa {tableInput ? `#${tableInput}` : ''}
        </button>
      </div>
    </div>
  )

  /* ── Step: success ── */
  if (step === 'success') return (
    <div className="page" style={{ display: 'flex', justifyContent: 'center', paddingTop: '4rem' }}>
      <div className="card" style={{ width: '100%', maxWidth: '400px', textAlign: 'center' }}>
        <div style={{ fontSize: '3.5rem', marginBottom: '0.75rem' }}>✅</div>
        <h1 className="page-title" style={{ marginBottom: '0.4rem', color: '#15803D' }}>Pedido Enviado!</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>
          O pedido da mesa <strong>#{table}</strong> foi enviado para a cozinha.
        </p>
        <button className="btn btn-primary btn-full btn-lg" onClick={reset}>
          + Novo Pedido
        </button>
      </div>
    </div>
  )

  /* ── Step: menu ── */
  return (
    <div className="page">

      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h1 className="page-title" style={{ marginBottom: 0 }}>Mesa #{table}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Selecione os itens do pedido</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={reset}>← Trocar mesa</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 330px', gap: '1.5rem', alignItems: 'start' }}>

        {/* Left column: categories + products */}
        <div>
          {/* Category pills */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
            <button
              className={`btn btn-sm ${activeCategory === null ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setActiveCategory(null)}
            >
              Todos
            </button>
            {categories.map(cat => (
              <button
                key={cat._id}
                className={`btn btn-sm ${activeCategory === cat._id ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setActiveCategory(cat._id)}
              >
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>

          {/* Products grid */}
          {prodLoading ? (
            <div className="loading-text">Carregando produtos...</div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🍽️</div>
              <div className="empty-text">Nenhum produto encontrado</div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '1rem' }}>
              {products.map(product => {
                const qty = cartQty(product._id)
                return (
                  <div key={product._id} className="card product-card">
                    {product.imagePath
                      ? <img src={`/uploads/${product.imagePath}`} alt={product.name} className="product-img" onError={e => { e.target.style.display='none' }} />
                      : <div className="product-img-placeholder">🍽️</div>
                    }
                    <div className="product-body">
                      <div className="product-name">{product.name}</div>
                      {product.description && (
                        <div className="product-desc">{product.description}</div>
                      )}
                      <div className="product-footer">
                        <span className="product-price">
                          R$ {Number(product.price).toFixed(2).replace('.', ',')}
                        </span>
                        <div className="qty-wrap">
                          {qty > 0 && (
                            <>
                              <button className="qty-btn" onClick={() => removeItem(product._id)}>−</button>
                              <span className="qty-num">{qty}</span>
                            </>
                          )}
                          <button className="qty-btn plus" onClick={() => addItem(product)}>+</button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Right column: cart */}
        <div className="card" style={{ position: 'sticky', top: '78px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', letterSpacing: '1px' }}>
              Pedido
            </h3>
            {cartCount > 0 && (
              <span style={{
                background: 'var(--red)', color: 'white', borderRadius: '99px',
                padding: '2px 10px', fontSize: '0.75rem', fontWeight: '700',
              }}>
                {cartCount} {cartCount === 1 ? 'item' : 'itens'}
              </span>
            )}
          </div>

          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🛒</div>
              <div style={{ fontSize: '0.85rem' }}>Nenhum item selecionado</div>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '380px', overflowY: 'auto', marginBottom: '1rem' }}>
                {cart.map(item => (
                  <div key={item.product._id} className="cart-item">
                    <div className="cart-item-info">
                      <div className="cart-item-name">{item.product.name}</div>
                      <div className="cart-item-sub">
                        R$ {Number(item.product.price).toFixed(2).replace('.', ',')} × {item.quantity}
                      </div>
                    </div>
                    <div className="qty-wrap">
                      <button className="qty-btn" onClick={() => removeItem(item.product._id)}>−</button>
                      <span className="qty-num">{item.quantity}</span>
                      <button className="qty-btn plus" onClick={() => addItem(item.product)}>+</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="divider" />

              <div className="cart-total-row" style={{ marginBottom: '1rem' }}>
                <span className="cart-total-label">Total</span>
                <span className="cart-total-value">
                  R$ {cartTotal.toFixed(2).replace('.', ',')}
                </span>
              </div>

              {error && <div className="alert-error">⚠️ {error}</div>}

              <button
                className="btn btn-primary btn-full btn-lg"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? 'Enviando...' : '📨 Confirmar Pedido'}
              </button>
              <button
                className="btn btn-ghost btn-full btn-sm"
                style={{ marginTop: '8px' }}
                onClick={() => setCart([])}
              >
                Limpar carrinho
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
