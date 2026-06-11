import { useRef } from 'react'
import { useInView } from '../hooks/useMotion.js'

/**
 * Reveal — laat het element subtiel in beeld faden (fade-in-up 24px, 600ms,
 * gedeelde easing) zodra het in de viewport scrollt. Respecteert
 * prefers-reduced-motion via de CSS in index.css.
 *
 * @param {string} as     HTML-tag om te renderen (default 'div')
 * @param {number} delay  vertraging in ms voordat de animatie start
 */
export default function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const ref = useRef(null)
  const visible = useInView(ref)

  return (
    <Tag
      ref={ref}
      className={`reveal${visible ? ' is-visible' : ''}${className ? ` ${className}` : ''}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      {...rest}
    >
      {children}
    </Tag>
  )
}
