import { Link } from 'react-router-dom'
import { useAuth } from '@/context/useAuth'

export default function Home() {
  const { isAuthenticated } = useAuth()

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">Puskesmas • Jadwal Vaksinasi</div>
          <h1>Imunisasi lebih <em>teratur.</em></h1>
          <p className="hero-description">
            Kelola jadwal, dosis, dan data penerima vaksin dalam satu ruang yang cepat, aman, dan mudah dipahami.
          </p>
          <div className="hero-actions">
            <Link className="primary-button" to={isAuthenticated ? '/data' : '/login'}>
              {isAuthenticated ? 'Buka dashboard' : 'Masuk ke aplikasi'}
            </Link>
            <Link className="secondary-button" to="/register">Buat akun</Link>
          </div>
        </div>
        <div className="hero-art">
          <img src="/vaccine-clinic.svg" alt="Ilustrasi klinik puskesmas untuk layanan vaksinasi" />
          <div className="hero-note">
            <strong>Layanan terjadwal</strong>
            <span>Pantau informasi vaksinasi secara terpusat.</span>
          </div>
        </div>
      </section>
      <footer className="home-identity">Delia Zahrani • NIM 2428240111</footer>
    </>
  )
}