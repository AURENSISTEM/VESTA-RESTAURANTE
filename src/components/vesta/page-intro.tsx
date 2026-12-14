import { Leaf } from "lucide-react";

interface PageIntroProps {
  eyebrow: string;
  title: string;
  description: string;
}

export function PageIntro({ eyebrow, title, description }: PageIntroProps) {
  return (
    <section className="bg-night px-5 pb-14 pt-14 text-ivory sm:px-8 sm:pb-20 sm:pt-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-5 flex items-center gap-3 text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-champagne">
          <Leaf className="size-4" aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>
        <h1 className="max-w-4xl font-display text-5xl font-medium leading-[0.95] sm:text-6xl lg:text-7xl">
          {title}
        </h1>
        <p className="mt-6 max-w-2xl text-sm leading-7 text-ivory/75 sm:text-base">{description}</p>
      </div>
    </section>
  );
}
