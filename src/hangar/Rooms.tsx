import { useRef, type ReactNode } from 'react';

import { Aircraft } from './Aircraft';

type Selection = { selected: number; select: (index: number) => void; paused: boolean };

function Choices({
  selected,
  select,
  paused,
  label,
  items,
  switchGroup,
}: Selection & { label: string; items: { name: string; content: ReactNode }[]; switchGroup?: ReactNode }) {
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
        {switchGroup}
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
          My model nearly halved the error in three-month route forecasts covering{' '}
          <strong>US$1B+ in quarterly revenue</strong>.
        </p>
        <p>
          I replayed 1,450+ route-months using only what we knew on each forecast date. Then I compared each
          prediction with the revenue the route actually brought in.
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
          I built a Gemini assistant that lets analysts ask questions in plain English across{' '}
          <strong>60+ reports</strong>. It writes the SQL, runs it in BigQuery and fixes failed queries.
        </p>
        <p>
          I kept queries within the team’s data access rules. Each run now costs pennies, a 99% drop from the
          legacy reports.
        </p>
        <small>Gemini / BigQuery / SQL</small>
      </>
    ),
  },
  {
    name: 'Pricing',
    content: (
      <>
        <h3>15,000+ flights, one shortlist</h3>
        <p>
          I evaluated <strong>15,000+ past flights</strong> to find missed revenue. I built a pilot dashboard
          that flags flights for review each morning.
        </p>
        <p>
          Analysts approve changes. I log each recommendation before takeoff so we can compare it with actual
          flight revenue.
        </p>
        <small>Flight pricing / Analyst review</small>
      </>
    ),
  },
  {
    name: 'Sales',
    content: (
      <>
        <h3>32 pages to one app</h3>
        <p>
          Sales teams had to wait for a 32-page Looker dashboard to load. I rebuilt it as a web app that shows
          the numbers immediately.
        </p>
        <p>
          To verify the new app, I reconciled
          <strong> billions of dollars in sales</strong> against the original reports, down to the cent.
        </p>
        <small>Looker / Sales reporting</small>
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
      <Aircraft />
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
const eyItems = [
  {
    name: 'Talent',
    content: (
      <>
        <h3>Six weeks early</h3>
        <p>
          I took a talent evaluation system from 60% complete to production in three days. It scored 2,000+
          candidates across five competency frameworks.
        </p>
        <small>Language models / Machine learning</small>
      </>
    ),
  },
  {
    name: 'Agents',
    content: (
      <>
        <h3>Weeks to days</h3>
        <p>
          I built a framework that cut the time to deploy a new AI agent from weeks to days. It powered a
          chatbot that searched 40+ sources and compared documents.
        </p>
        <small>Retrieval / OCR / Multi-agent systems</small>
      </>
    ),
  },
  {
    name: 'Demo',
    content: (
      <>
        <h3>Two hours to fix a demo</h3>
        <p>
          When a live executive demo was at risk, I redesigned the data model and evaluated 50+ candidates
          against two job descriptions in time for the presentation.
        </p>
        <small>Data modelling / Candidate evaluation</small>
      </>
    ),
  },
  {
    name: 'Training',
    content: (
      <>
        <h3>10+ engineers trained</h3>
        <p>
          I taught engineers to use coding agents in their day-to-day work, with hands-on training in Claude
          Code, Codex and Cursor.
        </p>
        <small>Engineering training / AI-assisted coding</small>
      </>
    ),
  },
];
const otherItems = [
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
    name: 'Health',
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
  selected,
  select,
  paused,
}: Selection & { separation: number; setSeparation: (value: number) => void }) {
  const more = selected >= eyItems.length;
  const offset = more ? eyItems.length : 0;
  return (
    <>
      <div className="assembly">
        <svg className="dial" viewBox="0 0 600 600" aria-hidden="true">
          <circle cx="300" cy="300" r="280" strokeDasharray="1 6.33" strokeWidth="13" />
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
          {more ? 'Projects' : 'EY'}
          <span>.</span>
        </h2>
        <p className="role">
          {more ? 'More engineering work' : 'Three AI apps on a platform for 30,000+ users'}
        </p>
        <Choices
          selected={selected - offset}
          select={(i) => select(i + offset)}
          paused={paused}
          label={more ? 'Other engineering projects' : 'AI engineering at EY'}
          items={more ? otherItems : eyItems}
          switchGroup={
            <button
              className="switch-projects"
              onClick={() => select(more ? 0 : eyItems.length)}
              aria-label={more ? 'Back to EY' : 'More engineering projects'}
            >
              {more ? '← EY' : 'More →'}
            </button>
          }
        />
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
