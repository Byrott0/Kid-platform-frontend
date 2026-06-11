import { useEffect, useRef, useState } from 'react'

/**
 * Reveal — laat kinderen subtiel in beeld faden (translateY 20px, 400ms)
 * zodra ze in de viewport scrollen. Respecteert prefers-reduced-motion
 * via de CSS in index.css.
 *
 * @param {string} as       HTML-tag om te renderen (default 'div')
 * @param {number} delay    vertraging in ms voordat de animatie start
 */
export default function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Als IntersectionObserver ontbreekt: meteen tonen.
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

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
