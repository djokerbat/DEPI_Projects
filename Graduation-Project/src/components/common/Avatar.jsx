import { useEffect, useState } from 'react';
import styles from './Avatar.module.css';

const initials = (name) => name.replace(/^Dr\.\s*/, '').split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();

// Photo with an initials fallback when there is no image or it fails to load.
export default function Avatar({ name, src, size = 44, className = '' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const style = size === 'fill' ? undefined : { width: size, height: size, fontSize: size * 0.36 };

  return src && !failed ? (
    <img src={src} alt={name} style={style} className={`${styles.avatar} ${className}`} onError={() => setFailed(true)} />
  ) : (
    <span style={style} className={`${styles.avatar} ${styles.fallback} ${className}`} role="img" aria-label={name}>
      {initials(name)}
    </span>
  );
}
