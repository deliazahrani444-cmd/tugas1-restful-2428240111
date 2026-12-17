import { Routes, Route } from 'react-router-dom'
import Navbar from './components/navbar'
import Home from './pages/Home'
import DataList from './pages/DataList'
import Register from './pages/Register'
import DataForm from './pages/DataForm'
import Login from './pages/Login'
import PuskesmasForm from './pages/PuskesmasForm'
import ProtectedRoute from './components/ProtectedRoute'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <>
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/data" element={<DataList />} />
            <Route path="/data/tambah" element={<DataForm />} />
            <Route path="/data/edit/:id" element={<DataForm />} />
            <Route path="/puskesmas/tambah" element={<PuskesmasForm />} />
            <Route path="/puskesmas/edit/:id" element={<PuskesmasForm />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  )
}