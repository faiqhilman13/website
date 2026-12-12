import { useEffect, useRef, useState } from 'react';
import './logbook.css';

const chapters = [
  {
    stop: 'Study',
    title: 'Data Science',
    role: 'MSc, City, University of London',
    body: 'I started in commerce at the University of Melbourne. In London, I changed course and earned a master’s in data science.',
    dates: '2017 – 2024',
    frame: 'study',
    caption: 'The first sketch',
    alt: 'A model of the future airframe on a desk in London.',
  },
  {
    stop: 'EY',
    title: 'EY',
    role: 'Technology Consultant, AI Engineering',
    body: 'EY was where I took off. I led three AI apps into production, wrote 70–90% of the code for each and shipped a talent evaluation system six weeks early.',
    dates: 'Aug 2024 – Mar 2026',
    frame: 'ey',
    caption: 'First flight',
    alt: 'The mecha breaks through the clouds on its first ascent.',
  },
  {
    stop: 'RTM',
    title: 'On national TV',
    role: 'Independent AI Consultant',
    body: 'I produced generative sequences for episode three of DIA on Malaysian national television. I used Seedance, Kling and ChatGPT to go from storyboard to footage in hours.',
    dates: 'Mar 2026 – present',
    frame: 'rtm',
    caption: 'On air',
    alt: 'The pilot reviews footage of the flight in a broadcast studio.',
  },
  {
    stop: 'NV5',
    title: 'NV5 APAC',
    role: 'AI Solutions Engineer',
    body: 'I prototyped a workflow in two hours that had been scoped at eight weeks. It turned SharePoint comments and photos into editable inspection reports.',
    dates: 'Mar – Jun 2026',
    frame: 'pilot',
    caption: 'Field work',
    alt: 'The pilot surveys the valley from the wing of the mecha.',
  },
  {
    stop: 'CitaGlobal',
    title: 'CitaGlobal Telco',
    role: 'System Architect',
    body: 'I migrated 880 telecom projects into Odoo in three days, wrote the group AI policy and helped design an HR platform approved for 500+ staff.',
    dates: 'Aug – Oct 2026',
    frame: 'cita',
    caption: 'Fleet assembly',
    alt: 'The pilot oversees an assembly hall full of airframes.',
  },
  {
    stop: 'AirAsia',
    title: 'AirAsia',
    role: 'Senior AI Engineer',
    body: 'I joined AirAsia as the revenue team’s first AI engineer, 27 months after starting at EY. I lead projects from the first meeting through deployment across seven airlines.',
    dates: 'Nov 2026 – present',
    frame: 'airasia',
    caption: 'Taking command',
    alt: 'The veteran pilot arrives on the apron, helmet in hand.',
  },
];
export const lastStop = chapters.length - 1;

interface LogbookProps {
  active: boolean;
  paused: boolean;
  selected: number;
  select: (index: number) => void;
}

export function Logbook({ active, paused, selected, select }: LogbookProps) {
  const frames = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [scene, setScene] = useState({ current: selected, previous: -1 });
  const chapter = chapters[selected];
  const next = useRef(select);
  useEffect(() => {
    next.current = select;
  }, [select]);

  // Keep the old frame visible until the next one is decoded, even on a slow connection.
  useEffect(() => {
    if (!active || scene.current === selected) return;
    const frame = frames.current!.querySelectorAll('img')[selected];
    let cancelled = false;
    frame
      .decode()
      .then(() => {
        if (!cancelled) setScene({ previous: scene.current, current: selected });
      })
      .catch(() => {
        if (!cancelled) setPlaying(false);
      });
    return () => {
      cancelled = true;
    };
  }, [active, selected, scene]);

  useEffect(() => {
    if (!active || paused || selected === lastStop) {
      setPlaying(false);
      return;
    }
    if (!playing || selected !== scene.current) return;
    const timer = window.setTimeout(() => next.current(selected + 1), 6200);
    return () => window.clearTimeout(timer);
  }, [active, paused, playing, selected, scene]);

  // Measure the real stop positions so the lit line meets each dot at any font size.
  useEffect(() => {
    if (!active) return;
    const rail = track.current!;
    const stops = rail.querySelectorAll('button');
    const center = (i: number) => stops[i].offsetLeft + stops[i].offsetWidth / 2;
    function measure() {
      rail.style.setProperty('--travelled', center(selected) - center(0) + 'px');
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    stops.forEach((stop) => observer.observe(stop));
    return () => observer.disconnect();
  }, [selected, active]);

  function toggleStory() {
    if (!playing && selected === lastStop) select(0);
    setPlaying(!playing);
  }
  return (
    <>
      <div
        className="backdrop story"
        ref={frames}
        data-direction={scene.current < scene.previous ? 'back' : 'forward'}
      >
        {chapters.map(({ frame, alt }, i) => (
          <img
            key={frame}
            src={'/hangar/' + frame + '.webp'}
            alt={alt}
            loading={active ? 'eager' : 'lazy'}
            data-scene={frame}
            aria-hidden={scene.current !== i}
            className={scene.current === i ? 'current' : scene.previous === i ? 'outgoing' : ''}
          />
        ))}
        {scene.previous !== -1 && !paused && (
          <div key={scene.current} className="light-leak" aria-hidden="true" />
        )}
        <div className="scene-caption" aria-hidden="true" key={chapter.frame}>
          <span>
            {String(selected + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')}
          </span>{' '}
          {chapter.caption}
        </div>
      </div>
      <div className="copy">
        <div className="story-head">
          <h2>
            Logbook<span>.</span>
          </h2>
          {!paused && (
            <button className="play-story" onClick={toggleStory}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                {playing ? <path d="M5 3h3v14H5zm7 0h3v14h-3z" /> : <path d="M5 3v14l12-7z" />}
              </svg>
              {playing ? 'Pause story' : 'Play story'}
            </button>
          )}
        </div>
        <div className="outcome" aria-live="polite">
          {chapters.map(({ stop, title, role, body, dates }, i) => (
            <article key={stop} aria-hidden={selected !== i}>
              <h3>{title}</h3>
              <p className="role">{role}</p>
              <p>{body}</p>
              <small>{dates}</small>
            </article>
          ))}
        </div>
        <div className="itinerary" role="group" aria-label="Career stops" ref={track}>
          {chapters.map(({ stop }, i) => (
            <button
              key={stop}
              aria-pressed={selected === i}
              onClick={() => {
                setPlaying(false);
                select(i);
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
