import { useState } from 'react'
import api from '@/services/api'

const initialValues = {
  nama: '',
  email: '',
  password: '',
  konfirmasiPassword: '',
  alamat: {
    jalan: '',
    kota: '',
  },
}

const fieldStyle = { display: 'grid', gap: 6, marginBottom: 12 }

export default function Register() {
  const [form, setForm] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState('')

  const setField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const setNestedField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({
      ...current,
      alamat: { ...current.alamat, [name]: value },
    }))
  }

  const validate = () => {
    const nextErrors = {}
    if (!form.nama.trim()) nextErrors.nama = 'Nama wajib diisi.'
    if (!form.email.trim()) nextErrors.email = 'Email wajib diisi.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Format email tidak valid.'
    if (form.password.length < 6) nextErrors.password = 'Password minimal 6 karakter.'
    if (form.konfirmasiPassword !== form.password) nextErrors.konfirmasiPassword = 'Konfirmasi password tidak sama.'
    if (!form.alamat.kota.trim()) nextErrors.kota = 'Kota wajib diisi.'
    return nextErrors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSuccess('')
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    try {
      await api.post('/api/auth/register', {
        nama: form.nama.trim(),
        email: form.email.trim(),
        password: form.password,
        alamat: {
          jalan: form.alamat.jalan.trim(),
          kota: form.alamat.kota.trim(),
        },
      })
      setForm(initialValues)
      setSuccess('Registrasi berhasil disimpan.')
    } catch (requestError) {
      setErrors({ email: requestError.response?.data?.message || requestError.message })
    }
  }

  return (
    <div className="page-shell" style={{ maxWidth: 660, margin: '30px auto' }}>
      <h1>Register</h1>
      <form onSubmit={handleSubmit} noValidate>
        <label style={fieldStyle}>
          Nama
          <input name="nama" value={form.nama} onChange={setField} />
          {errors.nama && <small style={{ color: 'red' }}>{errors.nama}</small>}
        </label>
        <label style={fieldStyle}>
          Email
          <input name="email" type="email" value={form.email} onChange={setField} />
          {errors.email && <small style={{ color: 'red' }}>{errors.email}</small>}
        </label>
        <label style={fieldStyle}>
          Password
          <input name="password" type="password" value={form.password} onChange={setField} />
          {errors.password && <small style={{ color: 'red' }}>{errors.password}</small>}
        </label>
        <label style={fieldStyle}>
          Konfirmasi Password
          <input name="konfirmasiPassword" type="password" value={form.konfirmasiPassword} onChange={setField} />
          {errors.konfirmasiPassword && <small style={{ color: 'red' }}>{errors.konfirmasiPassword}</small>}
        </label>
        <fieldset>
          <legend>Alamat</legend>
          <label style={fieldStyle}>
            Jalan
            <input name="jalan" value={form.alamat.jalan} onChange={setNestedField} />
          </label>
          <label style={fieldStyle}>
            Kota
            <input name="kota" value={form.alamat.kota} onChange={setNestedField} />
            {errors.kota && <small style={{ color: 'red' }}>{errors.kota}</small>}
          </label>
        </fieldset>
        <button type="submit" style={{ marginTop: 12 }}>Register</button>
      </form>
      {success && <p style={{ color: 'green' }}>{success}</p>}
    </div>
  )
}
