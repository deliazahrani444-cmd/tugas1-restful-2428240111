import { Link } from 'react-router-dom'
import { useAuth } from '@/context/useAuth'

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  return (
    <nav className="topbar">
      <Link className="brand" to="/">
        <span className="brand-mark">+</span>
        <span>SiVaksin</span>
      </Link>
      <div className="nav-links">
        <Link to="/">Beranda</Link>
      {isAuthenticated ? (
        <>
          <Link to="/data">Data</Link>
          <span className="nav-user">{user?.nama}</span>
          <button className="nav-action" type="button" onClick={logout}>Keluar</button>
        </>
      ) : (
        <>
          <Link to="/login">Masuk</Link>
          <Link className="nav-register" to="/register">Daftar</Link>
        </>
      )}
      </div>
    </nav>
  )
}