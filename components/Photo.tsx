import Image from 'next/image';
import { photoUrl } from '@/lib/utils';

export default function Photo({
  path,
  alt,
  className = '',
  sizes = '(max-width: 768px) 50vw, 25vw',
  priority = false,
}: {
  path: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const src = photoUrl(path);
  if (!src) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-100">
        <svg className="h-10 w-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="m3 16.5 5-5 4 4 3-3 6 6M5 5h14v14H5V5Z" />
        </svg>
      </div>
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />;
}
