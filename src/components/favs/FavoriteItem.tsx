import Image from "next/image";

interface FavoriteItemProps {
  alt: string;
  src: string;
}

export default function FavoriteItem({ alt, src }: FavoriteItemProps) {
  return (
    <div className="group relative overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-800 break-inside-avoid mb-4 w-full inline-block">
      <Image
        src={src}
        alt={alt}
        width={400}
        height={300}
        className="w-full h-auto object-cover block"
      />
    </div>
  );
}
