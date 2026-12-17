import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '@/services/api'

const initialValues = {
  namaPasien: '',
  nik: '',
  jenisVaksin: '',
  dosisKe: '',
  tanggal: '',
  puskesmas: '',
  alamat: {
    jalan: '',
    kota: '',
  },
  efekSamping: [],
}

const fieldStyle = { display: 'grid', gap: 6, marginBottom: 12 }

export default function DataForm() {
  const [form, setForm] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [puskesmasOptions, setPuskesmasOptions] = useState([])
  const navigate = useNavigate()
  const { id } = useParams()

  useEffect(() => {
    api.get('/api/puskesmas')
      .then((response) => {
        const body = response.data
        setPuskesmasOptions(Array.isArray(body) ? body : body.data || [])
      })
      .catch((requestError) => setSubmitError(requestError.response?.data?.message || requestError.message))
  }, [])

  useEffect(() => {
    if (!id) return
    api.get(`/api/vaccinations/${id}`)
      .then((response) => {
        const data = response.data
        setForm({
          namaPasien: data.namaPasien || '',
          nik: data.nik || '',
          jenisVaksin: data.jenisVaksin || '',
          dosisKe: String(data.dosisKe || ''),
          tanggal: data.tanggal || '',
          puskesmas: data.puskesmas?._id || data.puskesmas || '',
          alamat: {
            jalan: data.alamat?.jalan || '',
            kota: data.alamat?.kota || '',
          },
          efekSamping: Array.isArray(data.efekSamping)
            ? data.efekSamping.map((item) => ({
                gejala: item.gejala || '',
                tingkat: item.tingkat || 'ringan',
                tanggal: item.tanggal ? String(item.tanggal).slice(0, 10) : '',
              }))
            : [],
        })
      })
      .catch((requestError) => setSubmitError(requestError.response?.data?.message || requestError.message))
  }, [id])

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

  const setEfekSamping = (index, field, value) => {
    setForm((current) => ({
      ...current,
      efekSamping: current.efekSamping.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    }))
  }

  const addEfekSamping = () => {
    setForm((current) => ({
      ...current,
      efekSamping: [
        ...current.efekSamping,
        { gejala: '', tingkat: 'ringan', tanggal: '' },
      ],
    }))
  }

  const removeEfekSamping = (index) => {
    setForm((current) => ({
      ...current,
      efekSamping: current.efekSamping.filter((_, itemIndex) => itemIndex !== index),
    }))
  }

  const validate = () => {
    const nextErrors = {}
    if (!form.namaPasien.trim()) nextErrors.namaPasien = 'Nama pasien wajib diisi.'
    if (!/^\d{16}$/.test(form.nik.trim())) nextErrors.nik = 'NIK harus 16 digit.'
    if (!form.jenisVaksin.trim()) nextErrors.jenisVaksin = 'Jenis vaksin wajib diisi.'
    if (!Number.isFinite(Number(form.dosisKe)) || Number(form.dosisKe) < 1) nextErrors.dosisKe = 'Dosis harus lebih dari 0.'
    if (!form.tanggal) nextErrors.tanggal = 'Tanggal wajib diisi.'
    if (!form.alamat.kota.trim()) nextErrors.kota = 'Kota wajib diisi.'
    const efekKosong = form.efekSamping.some((item) => !item.gejala.trim())
    if (efekKosong) nextErrors.efekSamping = 'Gejala efek samping wajib diisi atau hapus baris yang kosong.'
    return nextErrors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitError('')
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const payload = {
        ...form,
        dosisKe: Number(form.dosisKe),
        puskesmas: form.puskesmas || undefined,
        alamat: {
          jalan: form.alamat.jalan.trim(),
          kota: form.alamat.kota.trim(),
        },
        efekSamping: form.efekSamping.map((item) => ({
          gejala: item.gejala.trim(),
          tingkat: item.tingkat,
          ...(item.tanggal ? { tanggal: item.tanggal } : {}),
        })),
      }
      if (id) await api.put(`/api/vaccinations/${id}`, payload)
      else await api.post('/api/vaccinations', payload)
      navigate('/data')
    } catch (error) {
      setSubmitError(error.response?.data?.message || error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page-shell" style={{ maxWidth: 660, margin: '30px auto' }}>
      <span className="dashboard-eyebrow">Catatan vaksinasi</span>
      <h1>{id ? 'Perbarui informasi penerima' : 'Catat penerima vaksin baru'}</h1>
      <p className="form-intro">
        {id
          ? 'Pastikan informasi penerima dan jadwal vaksin masih sesuai sebelum menyimpan perubahan.'
          : 'Lengkapi identitas, jenis vaksin, dan alamat penerima agar catatan mudah ditelusuri.'}
      </p>
      <form onSubmit={handleSubmit} noValidate>
        <label style={fieldStyle}>
          Nama lengkap penerima
          <input name="namaPasien" placeholder="Contoh: Aulia Rahma" value={form.namaPasien} onChange={setField} />
          {errors.namaPasien && <small style={{ color: 'red' }}>{errors.namaPasien}</small>}
        </label>
        <label style={fieldStyle}>
          Nomor Induk Kependudukan (NIK)
          <input name="nik" inputMode="numeric" placeholder="16 digit nomor KTP" value={form.nik} onChange={setField} />
          {errors.nik && <small style={{ color: 'red' }}>{errors.nik}</small>}
        </label>
        <label style={fieldStyle}>
          Jenis vaksin
          <input name="jenisVaksin" placeholder="Contoh: Hepatitis B" value={form.jenisVaksin} onChange={setField} />
          {errors.jenisVaksin && <small style={{ color: 'red' }}>{errors.jenisVaksin}</small>}
        </label>
        <label style={fieldStyle}>
          Urutan dosis
          <input name="dosisKe" type="number" min="1" placeholder="Contoh: 2" value={form.dosisKe} onChange={setField} />
          {errors.dosisKe && <small style={{ color: 'red' }}>{errors.dosisKe}</small>}
        </label>
        <label style={fieldStyle}>
          Tanggal pelayanan
          <input name="tanggal" type="date" value={form.tanggal} onChange={setField} />
          {errors.tanggal && <small style={{ color: 'red' }}>{errors.tanggal}</small>}
        </label>
        <label style={fieldStyle}>
          Puskesmas (opsional)
          <select name="puskesmas" value={form.puskesmas} onChange={setField}>
            <option value="">Tanpa puskesmas</option>
            {puskesmasOptions.map((item) => (
              <option key={item._id || item.id} value={item._id || item.id}>
                {item.nama}{item.kecamatan ? ` — ${item.kecamatan}` : ''}
              </option>
            ))}
          </select>
        </label>
        <fieldset>
          <legend>Domisili penerima</legend>
          <label style={fieldStyle}>
            Jalan atau nomor rumah
            <input name="jalan" placeholder="Nama jalan, RT/RW, atau nomor rumah" value={form.alamat.jalan} onChange={setNestedField} />
          </label>
          <label style={fieldStyle}>
            Kota/kabupaten
            <input name="kota" placeholder="Contoh: Bandung" value={form.alamat.kota} onChange={setNestedField} />
            {errors.kota && <small style={{ color: 'red' }}>{errors.kota}</small>}
          </label>
        </fieldset>
        <fieldset>
          <legend>Efek samping</legend>
          <p className="form-intro">Tambahkan satu atau beberapa catatan gejala setelah vaksinasi.</p>
          {form.efekSamping.map((item, index) => (
            <div className="side-effect-row" key={index}>
              <label style={fieldStyle}>
                Gejala
                <input
                  value={item.gejala}
                  placeholder="Contoh: Nyeri ringan di area suntikan"
                  onChange={(event) => setEfekSamping(index, 'gejala', event.target.value)}
                />
              </label>
              <label style={fieldStyle}>
                Tingkat
                <select value={item.tingkat} onChange={(event) => setEfekSamping(index, 'tingkat', event.target.value)}>
                  <option value="ringan">Ringan</option>
                  <option value="sedang">Sedang</option>
                  <option value="berat">Berat</option>
                </select>
              </label>
              <label style={fieldStyle}>
                Tanggal
                <input type="date" value={item.tanggal} onChange={(event) => setEfekSamping(index, 'tanggal', event.target.value)} />
              </label>
              <button type="button" className="table-action danger" onClick={() => removeEfekSamping(index)}>Hapus baris</button>
            </div>
          ))}
          {errors.efekSamping && <small style={{ color: 'red' }}>{errors.efekSamping}</small>}
          <button type="button" className="secondary-button" onClick={addEfekSamping}>+ Tambah efek samping</button>
        </fieldset>
        {submitError && <div className="form-error" role="alert">Catatan belum tersimpan. {submitError}</div>}
        <div className="form-actions">
          <button type="button" className="secondary-button" onClick={() => navigate('/data')}>Batal</button>
          <button className="primary-button save-button" type="submit" disabled={submitting}>
            <span aria-hidden="true">{submitting ? '•' : '✓'}</span>
            {submitting ? 'Menyimpan catatan…' : (id ? 'Simpan perubahan' : 'Simpan catatan vaksinasi')}
          </button>
        </div>
      </form>
    </div>
  )
}
