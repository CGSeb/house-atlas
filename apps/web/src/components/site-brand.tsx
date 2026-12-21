import Image from 'next/image';

export function SiteBrand() {
  return (
    <span className="flex items-center gap-2 text-lg whitespace-nowrap">
      <Image src="/icon.svg" alt="" width={28} height={28} loading="eager" />
      House Atlas
    </span>
  );
}
