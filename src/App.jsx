import { useState } from 'react'
import WaiterPage from './pages/WaiterPage.jsx'
import KitchenPage from './pages/KitchenPage.jsx'
import AdminPage from './pages/AdminPage.jsx'

const PAGES = [
  { id: 'waiter',  label: 'Garçom',  icon: '🧾' },
  { id: 'kitchen', label: 'Cozinha', icon: '👨‍🍳' },
  { id: 'admin',   label: 'Admin',   icon: '⚙️' },
]

export default function App() {
  const [page, setPage] = useState('waiter')

  return (
    <>
      <nav className="navbar">
        <div className="navbar-brand">WAITER<em>APP</em></div>
        <div className="navbar-nav">
          {PAGES.map(p => (
            <button
              key={p.id}
              className={`nav-btn${page === p.id ? ' active' : ''}`}
              onClick={() => setPage(p.id)}
            >
              {p.icon} {p.label}
            </button>
          ))}
        </div>
      </nav>

      {page === 'waiter'  && <WaiterPage />}
      {page === 'kitchen' && <KitchenPage />}
      {page === 'admin'   && <AdminPage />}
    </>
  )
}
