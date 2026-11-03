import { Link } from '@tanstack/react-router'
import { buttonClass } from './buttonClass.js'

export function Button({ variant, size, block, className, type = 'button', ...props }) {
  return <button type={type} className={buttonClass({ variant, size, block, className })} {...props} />
}

export function ButtonLink({ variant, size, block, className, ...props }) {
  return <Link className={buttonClass({ variant, size, block, className })} {...props} />
}
