import { useRef, type ReactNode } from 'react';

const chapters = [
  [
    'Study',
    'Data Science',
    'MSc, City, University of London',
    'I studied commerce at the University of Melbourne before moving into data science in London. Today I work across Python, TypeScript, C# and SQL.',
    '2017 – 2024',
  ],
  [
    'EY',
    'EY',
    'Technology Consultant, AI Engineering',
    'I led three production AI apps on a platform serving over 30,000 users. I also taught engineers to use coding agents and built a reusable framework for retrieval and automation.',
    'Aug 2024 – Mar 2026',
  ],
  [
    'RTM',
    'On national TV',
    'Independent AI Consultant',
    'I produced generative sequences for episode three of DIA on Malaysian national television. I used Seedance, Kling and ChatGPT to go from storyboard to footage in hours.',
    'Mar 2026 – present',
  ],
  [
    'NV5',
    'NV5 APAC',
    'AI Solutions Engineer',
    'I prototyped a workflow in two hours that had been scoped at eight weeks. It turned SharePoint comments and photos into editable inspection reports.',
    'Mar – Jun 2026',
  ],
  [
    'CitaGlobal',
    'CitaGlobal Telco',
    'System Architect',
    'I migrated 880 telecom projects into Odoo in three days, wrote the group AI policy and helped design an HR platform approved for 500+ staff.',
    'Aug – Oct 2026',
  ],
  [
    'AirAsia',
    'AirAsia',
    'Senior AI Engineer',
    'I joined as the first AI engineer in the revenue department, 27 months after starting at EY. I now build forecasting models and AI tools across seven airlines.',
    'Nov 2026 – present',
  ],
];

type Selection = { selected: number; select: (index: number) => void; paused: boolean };

function Choices({
  selected,
  select,
  paused,
  label,
  items,
}: Selection & { label: string; items: { name: string; content: ReactNode }[] }) {
  const results = useRef<HTMLDivElement>(null);
  return (
    <>
      <div className="choices" role="group" aria-label={label}>
        {items.map(({ name }, i) => (
          <button
            key={name}
            aria-pressed={selected === i}
            onClick={() => {
              select(i);
              if (!paused)
                results.current?.animate(
                  [
                    { opacity: 0.2, translate: '0 10px' },
                    { opacity: 1, translate: '0 0' },
                  ],
                  { duration: 280, easing: 'ease-out' },
                );
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div ref={results} className="outcome" aria-live="polite">
        {items.map(({ name, content }, i) => (
          <article key={name} hidden={selected !== i}>
            {content}
          </article>
        ))}
      </div>
    </>
  );
}
const deckItems = [
  {
    name: 'Forecast',
    content: (
      <>
        <h3>
          18.5%{' '}
          <span>
            <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2 12h19m-8-8 8 8-8 8" />
            </svg>
          </span>{' '}
          9.3%
        </h3>
        <p>
          I nearly halved three-month route revenue forecast error. I replayed 1,450+ past route-months using
          only the data available on each forecast date.
        </p>
        <small>Python / BigQuery / Backtesting</small>
      </>
    ),
  },
  {
    name: 'Assistant',
    content: (
      <>
        <h3>99% lower query costs</h3>
        <p>
          I built an assistant that writes, fixes and runs SQL across more than 60 reports. Queries cost
          pennies per run compared with the legacy reports.
        </p>
        <small>Gemini / BigQuery / SQL</small>
      </>
    ),
  },
  {
    name: 'Pricing',
    content: (
      <>
        <h3>15,000+ flights</h3>
        <p>
          I built a morning dashboard that flags flights for review and records each recommendation before
          departure. A person approves every change.
        </p>
        <small>Decision support / Human review</small>
      </>
    ),
  },
];
export function FlightDeck(selection: Selection) {
  return (
    <>
      <div className="backdrop">
        <img src="/hangar/deck.webp" alt="" />
      </div>
      <div className="model jet" role="img" aria-label="A red and white airliner banking above the clouds">
        <div className="fallback"></div>
      </div>
      <div className="copy">
        <h2>
          AirAsia<span>.</span>
        </h2>
        <p className="role">Revenue AI across seven airlines</p>

        <Choices {...selection} label="AirAsia systems" items={deckItems} />
      </div>
    </>
  );
}
const engineItems = [
  {
    name: 'CitaGlobal',
    content: (
      <>
        <h3>880 projects in 3 days</h3>
        <p>
          I built an agent to move a telecom portfolio from Excel to Odoo. I cleaned the records and rolled
          them out in logged stages so I could reverse each step.
        </p>
        <small>Odoo ERP / Agents / Data migration</small>
      </>
    ),
  },
  {
    name: 'EY',
    content: (
      <>
        <h3>Six weeks early</h3>
        <p>
          I led three AI applications on a platform serving 30,000+ users. We shipped a talent evaluation
          system six weeks ahead of schedule, scoring over 2,000 candidates across five competency frameworks.
        </p>
        <small>React / Python / .NET / PostgreSQL</small>
      </>
    ),
  },
  {
    name: 'NV5',
    content: (
      <>
        <h3>
          69.6%{' '}
          <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 12h19m-8-8 8 8-8 8" />
          </svg>{' '}
          84.3%
        </h3>
        <p>
          I combined optical character recognition with machine learning to improve classification accuracy
          for building equipment tags. Engineers reviewed the 1,640 candidate records.
        </p>
        <small>OCR / Classification / Evaluation</small>
      </>
    ),
  },
  {
    name: 'Health Canvas',
    content: (
      <>
        <h3>Top five in 48 hours</h3>
        <p>
          I built a clinical canvas that extracted information from 15-page medical histories with over 90%
          accuracy. I was the only solo developer among more than 150 hackathon participants.
        </p>
        <a href="https://github.com/faiqhilman13/HospitalCanvas">
          View on GitHub{' '}
          <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 20 20 4M5 4h15v15" />
          </svg>
        </a>
      </>
    ),
  },
];
export function EngineBay({
  separation,
  setSeparation,
  ...selection
}: Selection & { separation: number; setSeparation: (value: number) => void }) {
  return (
    <>
      <div className="assembly">
        <svg className="dial" viewBox="0 0 600 600" aria-hidden="true">
          <circle cx="300" cy="300" r="280" stroke-dasharray="1 6.33" strokeWidth="13" />
          <circle cx="300" cy="300" r="294" />
          <path d="M0 300h100m400 0h100M300 0v100m0 400v100" />
        </svg>
        <div
          className="model fan"
          role="img"
          aria-label="An interactive cutaway of the mecha’s shoulder turbine"
        >
          <div className="fallback"></div>
        </div>
        <label className="explode">
          Assembled{' '}
          <input
            aria-label="Turbine separation"
            type="range"
            min="0"
            max="100"
            value={separation}
            onChange={(e) => setSeparation(e.currentTarget.valueAsNumber)}
          />{' '}
          Exploded
        </label>
      </div>
      <div className="copy">
        <h2>
          Engine bay<span>.</span>
        </h2>

        <Choices {...selection} label="Engineering projects" items={engineItems} />
      </div>
    </>
  );
}
const labItems = [
  {
    name: 'Index',
    content: (
      <>
        <h3>40,000+ sources</h3>
        <p>
          I indexed over 250,000 passages from the Quran, hadith and fiqh. Each passage keeps a link to its
          original source.
        </p>
        <small>Embeddings / PostgreSQL</small>
      </>
    ),
  },
  {
    name: 'Retrieve',
    content: (
      <>
        <h3>Words and meaning</h3>
        <p>
          One search finds the exact terms in a question. Another finds related meanings, even when the
          wording differs. I combine both sets of results.
        </p>
        <small>BM25 / pgvector</small>
      </>
    ),
  },
  {
    name: 'Rank',
    content: (
      <>
        <h3>A second reading</h3>
        <p>
          A cross-encoder reads each passage alongside the question and scores how well they match. Only the
          highest-ranked passages go to the language model.
        </p>
        <small>Cross-encoder / Reranking</small>
      </>
    ),
  },
  {
    name: 'Cite',
    content: (
      <>
        <h3>Check the answer</h3>
        <p>
          The interface streams the response with citations that let readers inspect the sources. I used a
          separate language model to evaluate the answers.
        </p>
        <small>React / LLM evaluation / Docker</small>
      </>
    ),
  },
];
export function SignalLab(selection: Selection) {
  return (
    <>
      <div className="hologram">
        <img className="source" src="/hangar/helm.webp" alt="" />
        <div
          className="model scan"
          role="img"
          aria-label="An amber point cloud of the flight helmet breaking apart into data"
        >
          <div className="fallback"></div>
        </div>
        <div className="brackets" aria-hidden="true"></div>
      </div>
      <div className="copy">
        <h2>IlmuAI</h2>
        <p className="role">Bilingual search with citations</p>

        <Choices {...selection} label="How IlmuAI works" items={labItems} />
      </div>
    </>
  );
}
export function Logbook({ selected, select, paused }: Selection) {
  const pilot = useRef<HTMLImageElement>(null);
  return (
    <>
      <div className="backdrop">
        <img ref={pilot} src="/hangar/pilot.webp" alt="" />
      </div>
      <div className="copy">
        <h2>
          Logbook<span>.</span>
        </h2>
        <div className="outcome" aria-live="polite">
          {chapters.map(([stop, title, role, body, dates], i) => (
            <article key={stop} hidden={selected !== i}>
              <h3>{title}</h3>
              <p className="role">{role}</p>
              <p>{body}</p>
              <small>{dates}</small>
            </article>
          ))}
        </div>
        <div className="itinerary" role="group" aria-label="Career stops">
          {chapters.map(([stop], i) => (
            <button
              key={stop}
              aria-pressed={selected === i}
              onClick={() => {
                select(i);
                if (!paused)
                  pilot.current?.animate(
                    [
                      { scale: '1.09', filter: 'brightness(.7)' },
                      { scale: '1', filter: 'brightness(1)' },
                    ],
                    { duration: 670, easing: 'ease-out' },
                  );
              }}
            >
              {stop}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
export const lastStop = chapters.length - 1;
