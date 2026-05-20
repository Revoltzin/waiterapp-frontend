import { useState, useEffect, useCallback } from 'react'
import { getOrders, changeOrderStatus, cancelOrder } from '../api.js'

const STATUS = {
  WAITING: {
    label: 'Aguardando',
    icon: '⏳',
    badge: 'badge-waiting',
    colClass: 'waiting',
    next: 'IN_PRODUCTION',
    nextLabel: '▶ Iniciar Preparo',
  },
  IN_PRODUCTION: {
    label: 'Em Preparo',
    icon: '👨‍🍳',
    badge: 'badge-production',
    colClass: 'production',
    next: 'DONE',
    nextLabel: '✅ Marcar Pronto',
  },
  DONE: {
    label: 'Pronto',
    icon: '✅',
    badge: 'badge-done',
    colClass: 'done',
    next: null,
    nextLabel: null,
  },
}

function formatTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

export default function KitchenPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatedAt, setUpdatedAt] = useState(null)

  const fetchOrders = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    try {
      const data = await getOrders()
      setOrders(Array.isArray(data) ? data : [])
      setUpdatedAt(new Date())
    } catch {
      // do nothing on background refresh errors
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders()
    const interval = setInterval(() => fetchOrders(true), 10_000)
    return () => clearInterval(interval)
  }, [fetchOrders])

  const handleAdvance = async (orderId, nextStatus) => {
    await changeOrderStatus(orderId, nextStatus)
    fetchOrders(true)
  }

  const handleCancel = async (orderId) => {
    if (!window.confirm('Cancelar este pedido?')) return
    await cancelOrder(orderId)
    fetchOrders(true)
  }

  const columns = {
    WAITING:       orders.filter(o => o.status === 'WAITING'),
    IN_PRODUCTION: orders.filter(o => o.status === 'IN_PRODUCTION'),
    DONE:          orders.filter(o => o.status === 'DONE'),
  }

  return (
    <div className="page">

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h1 className="page-title" style={{ marginBottom: 0 }}>Painel da Cozinha</h1>
          {updatedAt && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              Atualizado às {updatedAt.toLocaleTimeString('pt-BR')} · Refresca a cada 10s
            </p>
          )}
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => fetchOrders(true)}>
          🔄 Atualizar
        </button>
      </div>

      {loading ? (
        <div className="loading-text">Carregando pedidos...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem', alignItems: 'start' }}>
          {Object.entries(columns).map(([statusKey, statusOrders]) => {
            const cfg = STATUS[statusKey]
            return (
              <div key={statusKey}>
                {/* Column header */}
                <div className={`col-header ${cfg.colClass}`}>
                  <span className="col-header-icon">{cfg.icon}</span>
                  <div>
                    <div className="col-header-title">{cfg.label}</div>
                    <div className="col-header-count">
                      {statusOrders.length} pedido{statusOrders.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                </div>

                {/* Orders */}
                {statusOrders.length === 0 ? (
                  <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', padding: '1.75rem 1rem' }}>
                    Nenhum pedido aqui
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {statusOrders.map(order => (
                      <div key={order._id} className="card order-card">

                        <div className="order-card-head">
                          <span className="order-table">Mesa #{order.table}</span>
                          <span className={`badge ${cfg.badge}`}>{cfg.label}</span>
                        </div>

                        <div className="order-items">
                          {order.products.map((item, idx) => (
                            <div key={idx} className="order-item-row">
                              <div className="order-item-left">
                                {item.product?.imagePath && (
                                  <img
                                    src={`/uploads/${item.product.imagePath}`}
                                    alt={item.product?.name}
                                    className="order-item-thumb"
                                    onError={e => { e.target.style.display = 'none' }}
                                  />
                                )}
                                <span>{item.product?.name ?? 'Produto'}</span>
                              </div>
                              <span className="order-item-qty">×{item.quantity}</span>
                            </div>
                          ))}
                        </div>

                        <div className="order-time">{formatTime(order.createdAt)}</div>

                        <div className="order-actions">
                          {cfg.next && (
                            <button
                              className="btn btn-success btn-sm"
                              style={{ flex: 1 }}
                              onClick={() => handleAdvance(order._id, cfg.next)}
                            >
                              {cfg.nextLabel}
                            </button>
                          )}
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleCancel(order._id)}
                          >
                            Cancelar
                          </button>
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
