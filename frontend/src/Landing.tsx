import type { ReactNode } from 'react'

type Example = { kind: string; question: string; tile: string; icon: ReactNode }

const EXAMPLES: Example[] = [
  {
    kind: 'Company policy',
    question: 'How many days of paid leave do I get?',
    tile: 'bg-[#d9f3e4] text-[#12703f]',
    icon: <path d="M3.5 8h17v11.5h-17zM9 8V4.5h6V8M3.5 13h17M12 12v2.2" />,
  },
  {
    kind: 'Rental agreement',
    question: 'How much notice do I give before moving out?',
    tile: 'bg-[#ffe5d6] text-[#a8430d]',
    icon: <path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5.5h4V20" />,
  },
  {
    kind: 'Product manual',
    question: 'How do I reset it to factory settings?',
    tile: 'bg-[#dbe7ff] text-[#1348ab]',
    icon: <path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 9.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4ZM9 19.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z" />,
  },
  {
    kind: 'College rules',
    question: 'What is the minimum attendance required to appear in the exam?',
    tile: 'bg-[#fff0b8] text-[#7a5600]',
    icon: <path d="M2.5 9.5 12 5l9.5 4.5L12 14zM6.5 11.6V17c3 2.4 8 2.4 11 0v-5.4M21.5 9.5V15" />,
  },
]

type Props = { composer: ReactNode; sheet: ReactNode; onPick: (question: string) => void }

export function Landing({ composer, sheet, onPick }: Props) {
  return (
    <main>
      <section className="overflow-hidden bg-brand text-white">
        <div className="mx-auto grid max-w-5xl gap-x-14 gap-y-8 px-4 pt-6 pb-10 sm:px-6 md:grid-cols-[1fr_21rem] md:grid-rows-[auto_1fr] md:pt-10 md:pb-14">
          <div className="md:pt-4">
            <h1 className="text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl">
              Ask any document a question
            </h1>
            <p className="mt-4 max-w-md text-lg text-pretty text-on-brand">
              Upload a PDF and RuleWise saves it. Then ask in your own words and get a short answer from it.
            </p>
          </div>
          <div className="md:col-start-2 md:row-span-2 md:row-start-1">{sheet}</div>
          <div>{composer}</div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 md:py-10">
        <h2 className="text-lg font-bold">Works for all kinds of documents</h2>
        <p className="mt-1 text-muted">Pick one to put it in the box, then change it to fit your document.</p>
        <ul className="mt-4 grid gap-3 md:grid-cols-2 md:gap-4">
          {EXAMPLES.map(({ kind, question, tile, icon }) => (
            <li key={kind}>
              <button
                type="button"
                onClick={() => onPick(question)}
                className="flex h-full w-full items-center gap-4 rounded-2xl bg-panel p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-lift motion-reduce:transition-none"
              >
                <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${tile}`}>
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="size-6 fill-none stroke-current"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {icon}
                  </svg>
                </span>
                <span>
                  <span className="block text-sm text-muted">{kind}</span>
                  <span className="mt-0.5 block leading-snug font-semibold text-balance">{question}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
