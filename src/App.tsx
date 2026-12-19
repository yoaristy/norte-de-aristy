import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { Layout } from './components/Layout'
import { Login } from './pages/Login'
import { Hoy } from './pages/Hoy'
import { Dinero } from './pages/Dinero'
import { Deudas } from './pages/Deudas'
import { San } from './pages/San'
import { Prestamos } from './pages/Prestamos'
import { Documentos } from './pages/Documentos'
import { Salud } from './pages/Salud'
import { Mas } from './pages/Mas'
import { Ajustes } from './pages/Ajustes'

function Privado({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth()
  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-(--color-azul-noche) text-white/60">
        Cargando…
      </div>
    )
  }
  if (!session) return <Navigate to="/login" replace />
  return <>{children}</>
}

function Rutas() {
  const { session } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={session ? <Navigate to="/hoy" replace /> : <Login />} />
      <Route
        element={
          <Privado>
            <Layout />
          </Privado>
        }
      >
        <Route path="/hoy" element={<Hoy />} />
        <Route path="/dinero" element={<Dinero />} />
        <Route path="/deudas" element={<Deudas />} />
        <Route path="/san" element={<San />} />
        <Route path="/prestamos" element={<Prestamos />} />
        <Route path="/documentos" element={<Documentos />} />
        <Route path="/salud" element={<Salud />} />
        <Route path="/mas" element={<Mas />} />
        <Route path="/ajustes" element={<Ajustes />} />
      </Route>
      <Route path="*" element={<Navigate to="/hoy" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <Rutas />
    </AuthProvider>
  )
}

export default App
