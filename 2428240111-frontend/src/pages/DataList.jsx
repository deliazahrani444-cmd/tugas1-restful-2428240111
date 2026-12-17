import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '@/services/api'
import { useAuth } from '@/context/useAuth'

const RESOURCES = [
  { key: 'vaccinations', label: 'Data Vaksinasi', eyebrow: 'Vaksinasi', description: 'Pantau penerima, jenis vaksin, dosis, dan jadwal pelaksanaannya.' },
  { key: 'puskesmas', label: 'Puskesmas', eyebrow: 'Fasilitas', description: 'Lihat informasi fasilitas puskesmas yang terhubung dengan layanan vaksinasi.' },
]

export default function DataList() {
  const [resource, setResource] = useState('vaccinations')
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { user } = useAuth()

  useEffect(() => {
    api.get(`/api/${resource}`)
      .then((res) => {
        const body = res.data
        const list = Array.isArray(body) ? body : body.data || []
        setData(list)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [resource])

  const changeResource = (nextResource) => {
    setLoading(true)
    setError(null)
    setResource(nextResource)
  }

  const deleteRow = async (id) => {
    if (!window.confirm('Hapus data ini secara permanen? Tindakan ini tidak dapat dibatalkan.')) return
    try {
      await api.delete(`/api/${resource}/${id}`)
      setData((current) => current.filter((row) => (row._id || row.id) !== id))
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message)
    }
  }

  const columns = data.length
    ? Object.keys(data[0]).filter((k) => k !== '__v')
    : []
  const activeResource = RESOURCES.find((item) => item.key === resource) || RESOURCES[0]

  return (
    <div className="page-shell data-dashboard">
      <header className="dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">{activeResource.eyebrow} • SiVaksin</span>
          <h1>{activeResource.label}</h1>
          <p>{activeResource.description}</p>
        </div>
        {resource === 'vaccinations' && (
          <Link className="primary-button" to="/data/tambah">+ Tambah vaksinasi</Link>
        )}
        {resource === 'puskesmas' && (
          <Link className="primary-button" to="/puskesmas/tambah">+ Tambah puskesmas</Link>
        )}
      </header>

      <div className="resource-tabs" role="tablist" aria-label="Pilih jenis data">
        {RESOURCES.map((r) => (
          <button
            key={r.key}
            className={resource === r.key ? 'active' : ''}
            onClick={() => changeResource(r.key)}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="data-summary">
        <div><strong>{loading ? '—' : data.length}</strong><span>{resource === 'vaccinations' ? 'Catatan vaksinasi' : 'Puskesmas terdaftar'}</span></div>
        <div><strong>{resource === 'vaccinations' ? 'Terjadwal' : 'Terhubung'}</strong><span>Status sumber data</span></div>
      </div>

      {loading && <div className="data-state">Menyiapkan data…</div>}
      {error && <div className="data-state error-state">Data belum dapat ditampilkan. {error}</div>}
      {!loading && !error && data.length === 0 && (
        <div className="data-state">
          <strong>Belum ada data {resource === 'vaccinations' ? 'vaksinasi' : 'puskesmas'}.</strong>
          <span>{resource === 'vaccinations' ? 'Mulai dengan menambahkan catatan penerima vaksin.' : 'Data fasilitas akan muncul setelah ditambahkan.'}</span>
        </div>
      )}

      {!loading && !error && data.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c} scope="col">{labelColumn(c)}</th>
                ))}
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={row._id || row.id || i}>
                  {columns.map((c) => (
                    <td key={c}>{formatCell(c, row[c])}</td>
                  ))}
                  {resource === 'vaccinations' && (
                    <td>
                      <Link className="table-action" to={`/data/edit/${row._id || row.id}`}>Ubah</Link>
                      {user?.role === 'admin' && (
                        <button className="table-action danger" type="button" onClick={() => deleteRow(row._id || row.id)}>
                          Hapus
                        </button>
                      )}
                    </td>
                  )}
                  {resource === 'puskesmas' && user?.role === 'admin' && (
                    <td>
                      <Link className="table-action" to={`/puskesmas/edit/${row._id || row.id}`}>Ubah</Link>
                      <button className="table-action danger" type="button" onClick={() => deleteRow(row._id || row.id)}>Hapus</button>
                    </td>
                  )}
                  {resource === 'puskesmas' && user?.role !== 'admin' && (
                    <td>
                      <Link className="table-action" to={`/puskesmas/edit/${row._id || row.id}`}>Lihat/Ubah</Link>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function labelColumn(column) {
  const labels = {
    namaPasien: 'Nama penerima',
    nik: 'NIK',
    jenisVaksin: 'Jenis vaksin',
    dosisKe: 'Dosis',
    tanggal: 'Tanggal',
    puskesmas: 'Puskesmas',
    nama: 'Nama fasilitas',
    alamat: 'Alamat',
    kecamatan: 'Kecamatan',
    _id: 'ID',
    createdAt: 'Created At',
    updatedAt: 'Updated At',
  }
  return labels[column] || column
}

function formatCell(column, value) {
  if (value === null || value === undefined || value === '') return '—'

  if (column === '_id' || column === 'id') {
    const id = String(value)
    return id.length > 8 ? `${id.slice(0, 4)}…${id.slice(-4)}` : id
  }

  if (column === 'createdAt' || column === 'updatedAt') {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return String(value)
    return date.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (typeof value === 'object') {
    if (Array.isArray(value)) {
      if (value.length === 0) return '—'
      return value
        .map((item) => typeof item === 'object'
          ? item.gejala || item.nama || item._id || ''
          : String(item))
        .filter(Boolean)
        .join(', ')
    }

    if (column === 'alamat') {
      const parts = [value.jalan, value.kota].filter((part) => part && String(part).trim())
      return parts.length > 0 ? parts.join(', ') : '—'
    }

    if (column === 'puskesmas') {
      return value.nama || value.alamat || value._id || '—'
    }

    return Object.entries(value)
      .filter(([key]) => key !== '_id' && key !== '__v')
      .map(([, item]) => typeof item === 'object' ? formatObjectValue(item) : item)
      .filter((item) => item !== null && item !== undefined && String(item).trim())
      .join(', ') || '—'
  }

  return String(value)
}

function formatObjectValue(value) {
  if (value === null || value === undefined) return ''
  if (typeof value !== 'object') return String(value)
  return Object.values(value).filter(Boolean).join(', ')
}