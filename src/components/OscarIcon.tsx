import oscarSrc from '../assets/oscar-statue.svg'

export default function OscarIcon({ size = 20, className = '' }: { size?: number; className?: string }) {
  return (
    <img
      src={oscarSrc}
      alt="Oscar"
      width={size}
      height={size}
      className={`inline-block object-contain ${className}`}
    />
  )
}
