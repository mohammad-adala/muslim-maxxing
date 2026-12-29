import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { hasEntered } from './lib/storage'
import { Adhkar } from './pages/Adhkar'
import { AdhkarCategory } from './pages/AdhkarCategory'
import { CollectionPage } from './pages/CollectionPage'
import { HadithPage } from './pages/HadithPage'
import { Home } from './pages/Home'
import { Landing } from './pages/Landing'
import { Library } from './pages/Library'
import { Prayer } from './pages/Prayer'
import { QuranReader } from './pages/QuranReader'
import { Quiz } from './pages/Quiz'
import { Radio } from './pages/Radio'
import { SectionPage } from './pages/SectionPage'

function Guard({ children }: { children: ReactNode }) {
  if (!hasEntered()) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route
        element={
          <Guard>
            <Layout />
          </Guard>
        }
      >
        <Route path="/home" element={<Home />} />
        <Route path="/prayer" element={<Prayer />} />
        <Route path="/library" element={<Library />} />
        <Route path="/radio" element={<Radio />} />
        <Route path="/quran/:number" element={<QuranReader />} />
        <Route path="/hadith/:id" element={<CollectionPage />} />
        <Route path="/hadith/:id/section/:section" element={<SectionPage />} />
        <Route path="/hadith/:id/:number" element={<HadithPage />} />
        <Route path="/adhkar" element={<Adhkar />} />
        <Route path="/adhkar/:id" element={<AdhkarCategory />} />
        <Route path="/quiz" element={<Quiz />} />
      </Route>
    </Routes>
  )
}
