import { Link } from 'react-router-dom'
import './Button.css'

export function Button({
  children,
  variant = 'primary',
  fullWidth = false,
  to,
  type = 'button',
  className = '',
  ...props
}) {
  const classes = `btn btn-${variant} ${fullWidth ? 'btn-full' : ''} ${className}`.trim()

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    )
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  )
}
