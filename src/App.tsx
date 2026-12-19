import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { Layout } from './components/Layout'
import { LockScreen } from './components/LockScreen'

const Login = lazy(() => import('./pages/Login').then((m) => ({ default: m.Login })))
const Hoy = lazy(() => import('./pages/Hoy').then((m) => ({ default: m.Hoy })))
const Dinero = lazy(() => import('./pages/Dinero').then((m) => ({ default: m.Dinero })))
const Deudas = lazy(() => import('./pages/Deudas').then((m) => ({ default: m.Deudas })))
const San = lazy(() => import('./pages/San').then((m) => ({ default: m.San })))
const Prestamos = lazy(() => import('./pages/Prestamos').then((m) => ({ default: m.Prestamos })))
const Documentos = lazy(() => import('./pages/Documentos').then((m) => ({ default: m.Documentos })))
const Salud = lazy(() => import('./pages/Salud').then((m) => ({ default: m.Salud })))
const Mas = lazy(() => import('./pages/Mas').then((m) => ({ default: m.Mas })))
const Ajustes = lazy(() => import('./pages/Ajustes').then((m) => ({ default: m.Ajustes })))

function Cargando() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-(--color-azul-noche) text-white/60">
      Cargando…
    </div>
  )
}

function Privado({ children }: { children: React.ReactNode }) {
  const { session, loading, locked } = useAuth()
  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-(--color-azul-noche) text-white/60">
        Cargando…
      </div>
    )
  }
  if (!session) return <Navigate to="/login" replace />
  if (locked) return <LockScreen />
  return <>{children}</>
}

function Rutas() {
  const { session } = useAuth()
  return (
    <Suspense fallback={<Cargando />}>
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
    </Suspense>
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
