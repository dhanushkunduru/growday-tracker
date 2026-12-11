import './Card.css'

export function Card({ children, highlight = false, className = '', ...props }) {
  return (
    <section
      className={`card ${highlight ? 'card-highlight' : ''} ${className}`.trim()}
      {...props}
    >
      {children}
    </section>
  )
}
