import { useEffect, useState } from 'react'
import './App.css'

const resources = [
  {
    key: 'usuario',
    title: 'Usuario',
    url: 'https://fp0h7rlwh1.execute-api.us-east-1.amazonaws.com/dev/usuarios/user001',
  },
  {
    key: 'curso',
    title: 'Curso',
    url: 'https://fp0h7rlwh1.execute-api.us-east-1.amazonaws.com/dev/cursos/curso001',
  },
  {
    key: 'inscripcion',
    title: 'Inscripción',
    url: 'https://fp0h7rlwh1.execute-api.us-east-1.amazonaws.com/dev/inscripciones/ins001',
  },
]

const initialState = resources.reduce((state, resource) => {
  state[resource.key] = {
    data: null,
    error: '',
    loading: true,
  }

  return state
}, {})

function formatLabel(label) {
  return label
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^./, (firstLetter) => firstLetter.toUpperCase())
}

function formatValue(value) {
  if (value === null) return 'null'
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  if (typeof value === 'object') return JSON.stringify(value)

  return String(value)
}

function DataCard({ resource, result }) {
  return (
    <article className="data-card">
      <div className="card-header">
        <p className="card-label">Tarjeta</p>
        <h2>{resource.title}</h2>
      </div>

      {result.loading && <p className="status-message">Cargando datos...</p>}

      {!result.loading && result.error && (
        <p className="error-message">{result.error}</p>
      )}

      {!result.loading && !result.error && result.data && (
        <dl className="data-list">
          {Object.entries(result.data).map(([key, value]) => (
            <div className="data-row" key={key}>
              <dt>{formatLabel(key)}</dt>
              <dd>{formatValue(value)}</dd>
            </div>
          ))}
        </dl>
      )}
    </article>
  )
}

function App() {
  const [results, setResults] = useState(initialState)

  useEffect(() => {
    const controller = new AbortController()

    async function loadResource(resource) {
      try {
        const response = await fetch(resource.url, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Error ${response.status}: no se pudo cargar la información.`)
        }

        const data = await response.json()

        setResults((currentResults) => ({
          ...currentResults,
          [resource.key]: {
            data,
            error: '',
            loading: false,
          },
        }))
      } catch (error) {
        if (error.name === 'AbortError') return

        setResults((currentResults) => ({
          ...currentResults,
          [resource.key]: {
            data: null,
            error: error.message || 'No se pudo cargar la información.',
            loading: false,
          },
        }))
      }
    }

    resources.forEach(loadResource)

    return () => controller.abort()
  }, [])

  return (
    <main className="app-shell">
      <section className="page-header">
        <p>Laboratorio #11</p>
        <h1>Microservicios con AWS</h1>
      </section>

      <section className="cards-grid" aria-label="Información consultada">
        {resources.map((resource) => (
          <DataCard
            key={resource.key}
            resource={resource}
            result={results[resource.key]}
          />
        ))}
      </section>
    </main>
  )
}

export default App
