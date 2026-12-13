import { useState } from 'react';
type Props = { src: string; alt: string; className?: string; testId?: string };
export default function Photo({ src, alt, className = '', testId }: Props) {
  const [loaded, setLoaded] = useState(false);
  return <div className={`photo-frame ${loaded ? 'photo-loaded' : 'photo-loading'} ${className}`}>
    <img src={src} alt={alt} loading="lazy" onLoad={() => setLoaded(true)} data-testid={testId} />
  </div>;
}
