import { useState, useEffect, useRef } from 'react';
import { advance, rooms } from './useNavigation';

const icons = [
  <>
    <path d="M2 28V10L16 3l14 7v18M6 28V13h20v15M1 28h30M7 17h18M7 21h18" />
  </>,
  <>
    <path d="M16 2q2 0 2 4v6l12 7v3l-12-4v7l4 3v2l-6-1-6 1v-2l4-3v-7L2 22v-3l12-7V6q0-4 2-4Z" />
  </>,
  <>
    <circle cx="16" cy="16" r="14" />
    <circle cx="16" cy="16" r="3" />
    {Array.from({ length: 9 }, (_, i) => (
      <path key={i} transform={'rotate(' + i * 40 + ' 16 16)'} d="M16 13Q12 8 16 2" />
    ))}
  </>,
  <>
    <path d="M2 13V6h7m14 0h7v7m0 6v7h-7M9 26H2v-7m4-3h4l3-5 4 10 3-5h6" />
  </>,
  <>
    <path d="M5 4h22v24H5zm6 0v24m4-17h8m-8 5h8m-8 5h5M2 9h6M2 16h6M2 23h6" />
  </>,
];
export function Navigation({ room }: { room: number }) {
  return (
    <nav aria-label="Rooms">
      <div className="route">
        {rooms.map(({ id, label, detail }, i) => (
          <a
            key={id}
            href={'#' + id}
            aria-label={label + ' — ' + detail}
            aria-current={room === i ? 'page' : undefined}
          >
            <svg viewBox="0 0 32 32" aria-hidden="true">
              {icons[i]}
            </svg>
            <span>
              {label}
              <small>{detail}</small>
            </span>
          </a>
        ))}
      </div>
      <div className="travel">
        <button aria-label="Previous room" onClick={() => advance(-1)}>
          <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 12h19m-8-8 8 8-8 8" />
          </svg>
        </button>
        <span>Drag to move</span>
        <button aria-label="Next room" onClick={() => advance(1)}>
          <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 12h19m-8-8 8 8-8 8" />
          </svg>
        </button>
      </div>
    </nav>
  );
}

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kuala_Lumpur',
  hour: '2-digit',
  minute: '2-digit',
});
const email = 'faiqhilman97@gmail.com';
interface Controls {
  sound: boolean;
  unavailable: boolean;
  toggleSound: () => void;
  paused: boolean;
  togglePause: () => void;
  cue: () => void;
}
export function Header({ sound, unavailable, toggleSound, paused, togglePause, cue }: Controls) {
  const [time, setTime] = useState('');
  const [feedback, setFeedback] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const tick = () => setTime(clock.format(new Date()));
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);
  function open() {
    cue();
    setFeedback('');
    dialog.current!.showModal();
    if (!paused)
      dialog.current!.animate([{ translate: '100% 0' }, { translate: '0 0' }], {
        duration: 410,
        easing: 'cubic-bezier(.16,.9,.23,1)',
      });
  }
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setFeedback('Email copied');
    } catch {
      getSelection()?.selectAllChildren(dialog.current!.querySelector('.email')!);
      setFeedback('Address selected. Use Copy to save it.');
    }
  }
  return (
    <>
      <header>
        <a className="brand" href="#hangar" aria-label="Faiq Hilman, hangar">
          <svg viewBox="0 0 94 44" aria-hidden="true">
            <path d="M0 42 17 2h38l-5 11H26l-2 5h22l-5 11H20l-6 13zM41 42 58 2h13l-6 15h9l6-15h14L77 42H63l6-14h-9l-6 14z" />
          </svg>
        </a>
        <div className="base">
          <span>Malaysia</span> <time id="clock">{time}</time>
        </div>
        <div className="switches">
          <button
            className="sound"
            aria-label="Sound effects"
            aria-pressed={sound}
            disabled={unavailable}
            onClick={toggleSound}
            title="Toggle sound effects"
          >
            <svg viewBox="0 0 28 24" aria-hidden="true">
              <path d="M2 10v4m5-9v14M12 2v20m5-15v10m5-13v16m5-10v4" />
            </svg>
            <span>{unavailable ? 'Unavailable' : sound ? 'Sound on' : 'Sound off'}</span>
          </button>
          <button
            className={paused ? 'motion still' : 'motion'}
            onClick={togglePause}
            aria-label={paused ? 'Play motion' : 'Pause motion'}
          >
            <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeWidth="4" d="M8 4v16M16 4v16" />
            </svg>
            <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="m6 4 13 8-13 8z" />
            </svg>
          </button>
        </div>
        <button className="contact" onClick={open}>
          Contact{' '}
          <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 20 20 4M5 4h15v15" />
          </svg>
        </button>
      </header>
      <dialog
        ref={dialog}
        onClick={(e) => {
          if (e.target === e.currentTarget && e.clientX < e.currentTarget.getBoundingClientRect().left)
            e.currentTarget.close();
        }}
        aria-label="Contact Faiq Hilman"
      >
        <button className="dismiss" onClick={() => dialog.current?.close()} aria-label="Close contact">
          <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 12h20M12 2v20" />
          </svg>
        </button>
        <h2>
          Contact<span>.</span>
        </h2>
        <p>Faiq Hilman &nbsp; / &nbsp; Malaysia</p>
        <a className="email" href={'mailto:' + email}>
          {email}{' '}
          <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 20 20 4M5 4h15v15" />
          </svg>
        </a>
        <div className="channels">
          <button className="copy-email" onClick={copyEmail}>
            Copy email
          </button>
          <a href="https://www.linkedin.com/in/faiqhilman">
            LinkedIn{' '}
            <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 20 20 4M5 4h15v15" />
            </svg>
          </a>
          <a href="https://github.com/faiqhilman13">
            GitHub{' '}
            <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 20 20 4M5 4h15v15" />
            </svg>
          </a>
        </div>
        <div className="feedback" role="status">
          {feedback}
        </div>
      </dialog>
    </>
  );
}
