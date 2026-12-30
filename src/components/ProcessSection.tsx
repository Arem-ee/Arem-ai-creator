import { CRAFT_DISCIPLINES } from '../data/films';

export function ProcessSection() {
  return (
    <section id="craft" className="scroll-mt-16 border-t border-[#1D1D25] bg-[#070709] py-16 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
          {/* Editorial Direction Statement + Portrait Still */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.04em] text-[#8E8B99]">
              03. Craft
            </p>
            <h2
              className="mt-2 font-display font-bold leading-[1.0] tracking-[-0.03em] text-[#F4F2EE]"
              style={{ fontSize: 'clamp(2rem, 3.2vw, 2.85rem)', textWrap: 'balance' }}
            >
              Human direction behind every frame.
            </h2>

            <p className="mt-5 font-serif text-xl italic leading-relaxed text-[#CFCDD6]">
              Visual taste, shot rhythm, and character consistency are what make a sequence memorable.
            </p>

            <div className="mt-8 overflow-hidden rounded-sm bg-[#0D0D13]">
              <img
                src="/assets/frames/frame_06_portrait.jpg"
                alt="AREM stylized animated director portrait"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="aspect-[16/9] w-full object-cover object-top"
              />
            </div>
          </div>

          {/* Clean hairline-divided 4-step craft list with balanced index-to-title rhythm */}
          <div className="lg:col-span-7 lg:pl-8 divide-y divide-[#23232C] border-y border-[#23232C]">
            {CRAFT_DISCIPLINES.map((item) => (
              <div
                key={item.index}
                className="grid grid-cols-1 gap-3 py-8 sm:grid-cols-12 sm:gap-6 sm:items-baseline"
              >
                <div className="flex items-baseline gap-4 sm:col-span-6">
                  <span className="font-mono text-xs text-[#F5A524] tabular-nums shrink-0">
                    {item.index}.
                  </span>
                  <h3 className="font-display text-xl font-bold leading-[1.15] tracking-[-0.015em] text-[#F4F2EE]">
                    {item.title}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-[#A6A4B0] sm:col-span-6">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
