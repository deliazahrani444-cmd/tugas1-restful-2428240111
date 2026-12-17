import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '@/services/api'

const emptyForm = { nama: '', alamat: '', kecamatan: '' }

export default function PuskesmasForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!id) return
    api.get(`/api/puskesmas/${id}`)
      .then((response) => setForm({
        nama: response.data.nama || '',
        alamat: response.data.alamat || '',
        kecamatan: response.data.kecamatan || '',
      }))
      .catch((error) => setSubmitError(error.response?.data?.message || error.message))
  }, [id])

  const setField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.nama.trim()) nextErrors.nama = 'Nama puskesmas wajib diisi.'
    if (!form.alamat.trim()) nextErrors.alamat = 'Alamat puskesmas wajib diisi.'
    if (!form.kecamatan.trim()) nextErrors.kecamatan = 'Kecamatan wajib diisi.'
    setErrors(nextErrors)
    setSubmitError('')
    if (Object.keys(nextErrors).length) return

    setSubmitting(true)
    try {
      if (id) await api.put(`/api/puskesmas/${id}`, form)
      else await api.post('/api/puskesmas', form)
      navigate('/data')
    } catch (error) {
      setSubmitError(error.response?.data?.message || error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="puskesmas-form-layout">
      <aside className="puskesmas-form-story">
        <span className="dashboard-eyebrow">Direktori fasilitas</span>
        <div className="clinic-icon" aria-hidden="true">+</div>
        <h1>{id ? 'Perbarui puskesmas' : 'Tambahkan puskesmas'}</h1>
        <p>Lengkapi identitas fasilitas agar mudah ditemukan dan terhubung dengan catatan vaksinasi.</p>
        <div className="facility-tip"><strong>Tips pencatatan</strong><span>Gunakan nama resmi fasilitas dan alamat yang mudah dikenali masyarakat.</span></div>
      </aside>

      <section className="page-shell puskesmas-form-card">
        <div className="form-section-heading">
          <span className="dashboard-eyebrow">Informasi fasilitas</span>
          <h2>{id ? 'Ubah data puskesmas' : 'Puskesmas baru'}</h2>
        </div>
        <form onSubmit={submit} noValidate>
          <label className="puskesmas-field">
            Nama puskesmas
            <input name="nama" value={form.nama} onChange={setField} placeholder="Contoh: Puskesmas Sehat Sentosa" />
            {errors.nama && <small>{errors.nama}</small>}
          </label>
          <label className="puskesmas-field">
            Alamat
            <textarea name="alamat" value={form.alamat} onChange={setField} placeholder="Nama jalan dan nomor fasilitas" rows="4" />
            {errors.alamat && <small>{errors.alamat}</small>}
          </label>
          <label className="puskesmas-field">
            Kecamatan
            <input name="kecamatan" value={form.kecamatan} onChange={setField} placeholder="Contoh: Cicendo" />
            {errors.kecamatan && <small>{errors.kecamatan}</small>}
          </label>
          {submitError && <div className="form-error" role="alert">Data belum tersimpan. {submitError}</div>}
          <div className="form-actions">
            <button type="button" className="secondary-button" onClick={() => navigate('/data')}>Batal</button>
            <button type="submit" className="primary-button save-button" disabled={submitting}>
              <span aria-hidden="true">✓</span>
              {submitting ? 'Menyimpan…' : (id ? 'Simpan perubahan' : 'Tambahkan puskesmas')}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
