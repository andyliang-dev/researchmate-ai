
import './ambient-background.css'

type AmbientBackgroundProps = {
  variant?: 'welcome' | 'workspace'
}

function AmbientBackground({
  variant = 'workspace',
}: AmbientBackgroundProps) {
  return (
    <div
      className="ambient-background"
      data-variant={variant}
      aria-hidden="true"
    >
      <div className="ambient-background__glow ambient-background__glow--violet" />

      <div className="ambient-background__glow ambient-background__glow--blue" />
    </div>
  )
}

export default AmbientBackground
