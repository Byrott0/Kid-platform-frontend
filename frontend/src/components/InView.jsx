import { useRef } from 'react'
import { useInView } from '../hooks/useMotion.js'

/**
 * InView — voegt `is-visible` toe zodra het element in beeld komt.
 * Anders dan <Reveal> animeert het element zélf niet; combineer met de
 * `.stagger` / `.staggerFast`-klassen om de directe kinderen na elkaar
 * te laten verschijnen.
 */
export default function InView({ as: Tag = 'div', className = '', children, ...rest }) {
  const ref = useRef(null)
  const inView = useInView(ref)

  return (
    <Tag ref={ref} className={`${className}${inView ? ' is-visible' : ''}`} {...rest}>
      {children}
    </Tag>
  )
}
