import { PROCESS_STAGES } from "@/data/site";
import { Reveal } from "@/components/Reveal";

export function ProcessSection() {
  return (
    <section
      className="border-t border-[#E5E5E3] bg-[#F1F1EF] py-20 md:py-32 lg:py-40"
      aria-labelledby="process-heading"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 items-end gap-6 pb-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow mb-4 flex items-center gap-2.5 text-[#777777]">
              <span
                className="inline-block h-1.5 w-1.5 bg-[#111111]"
                aria-hidden="true"
              />
              <span>Design Process</span>
            </p>
            <h2
              id="process-heading"
              className="font-editorial text-4xl leading-[1.04] font-normal tracking-[-0.02em] text-[#111111] sm:text-5xl lg:text-6xl"
            >
              A clear sequence from{" "}
              <span className="italic">brief to delivery.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5">
            <p className="max-w-md text-[0.9375rem] leading-[1.8] text-[#777777] lg:ml-auto">
              Every commission moves through four structured stages so decisions
              remain clear, deliberate, and well-coordinated.
            </p>
          </Reveal>
        </div>

        {/* 4 Pure White Architectural Cards on Light Grey Ground */}
        <ol className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STAGES.map((stage, idx) => (
            <li key={stage.number} className="flex">
              <Reveal
                delay={idx * 0.06}
                className="flex w-full flex-col justify-between border border-[#E5E5E3] bg-white p-8 lg:min-h-[340px]"
              >
                <span className="font-editorial text-4xl font-normal text-[#777777]">
                  {stage.number}
                </span>

                <div className="mt-14 lg:mt-20">
                  <h3 className="text-sm font-semibold tracking-[0.16em] uppercase text-[#111111]">
                    {stage.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.8] text-[#777777]">
                    {stage.description}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
