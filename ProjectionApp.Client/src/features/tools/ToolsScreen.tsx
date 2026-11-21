import { Link } from 'react-router-dom'
import { PageHeader } from '@/shared/ui/PageHeader'
import { OTHER_TOOLS } from './tools'

export function ToolsScreen() {
  return (
    <div className="tools">
      <PageHeader
        phase="Tools"
        title="Other tools"
        subtitle="Standalone calculators that sit alongside the main savings projection."
      />

      <section className="tools-grid" aria-label="Available tools">
        {OTHER_TOOLS.map((tool) => (
          <Link key={tool.id} to={tool.path} className="tool-card">
            <span className="tool-card__label">Calculator</span>
            <h2 className="tool-card__title">{tool.title}</h2>
            <p className="tool-card__text">{tool.description}</p>
            <span className="tool-card__action">Open tool →</span>
          </Link>
        ))}
      </section>
    </div>
  )
}
