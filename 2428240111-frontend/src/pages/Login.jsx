import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api from '@/services/api'
import { useAuth } from '@/context/useAuth'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const response = await api.post('/api/auth/login', form)
      login(response.data.data.token, response.data.data.user)
      navigate(location.state?.from || '/data', { replace: true })
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-layout">
      <section className="auth-story">
        <span className="dashboard-eyebrow">SiVaksin • Akses aman</span>
        <h1>Kelola vaksinasi dengan lebih teratur.</h1>
        <p>Masuk untuk mengelola jadwal, identitas penerima, puskesmas, dan catatan efek samping.</p>
        <div className="auth-feature">
          <span>01</span>
          <div><strong>Data terpusat</strong><small>Informasi layanan tersaji dalam satu dashboard.</small></div>
        </div>
        <div className="auth-feature">
          <span>02</span>
          <div><strong>Akses terlindungi</strong><small>Sesi dilindungi dengan autentikasi token.</small></div>
        </div>
      </section>
      <section className="page-shell auth-card">
        <div className="auth-heading">
          <span className="brand-mark">+</span>
          <div>
            <h2>Selamat datang kembali</h2>
            <p>Masukkan akun Anda untuk melanjutkan.</p>
          </div>
        </div>
        <form onSubmit={submit}>
          <label className="auth-label">
            Alamat email
            <input type="email" autoComplete="email" placeholder="nama@email.com" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </label>
          <label className="auth-label">
            Kata sandi
            <input type="password" autoComplete="current-password" placeholder="Masukkan kata sandi" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          </label>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="primary-button auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Memverifikasi akun…' : 'Masuk ke dashboard'}
          </button>
        </form>
        <p className="auth-switch">Belum memiliki akun? <Link to="/register">Daftar sekarang</Link></p>
      </section>
    </div>
  )
}
