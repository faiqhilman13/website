import { useRef, useState } from 'react';

function paintScan(image: HTMLImageElement, canvas: HTMLCanvasElement) {
  const sample = document.createElement('canvas');
  const cell = sample.getContext('2d');
  const context = canvas.getContext('2d');
  if (!cell || !context) return false;
  const glyphs = '   .,:;=+1aXK8#%@';
  const cols = 312,
    rows = 117;
  sample.width = cols;
  sample.height = rows;
  cell.drawImage(image, 0, 0, cols, rows);
  const values = cell.getImageData(0, 0, cols, rows).data;
  canvas.width = cols * 8;
  canvas.height = rows * 12;
  context.fillStyle = '#0d0e0f';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.font = 'bold 13px monospace';
  context.textBaseline = 'top';
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const k = (y * cols + x) * 4;
      const l = Math.sqrt((values[k] * 0.3 + values[k + 1] * 0.6 + values[k + 2] * 0.1) / 255);
      const opacity = Math.min(1, 1.6 * l);
      context.fillStyle =
        'rgba(255,' + Math.floor(54 + l * 153) + ',' + Math.floor(l * 93) + ',' + opacity + ')';
      context.fillText(glyphs[Math.min(16, Math.floor(l * 17))], x * 8, y * 12, 8);
    }
  }

  return true;
}

export function Hangar({ cue }: { cue: () => void }) {
  const wall = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [inspect, setInspect] = useState(false);
  const ready = useRef(false);
  function prepare() {
    if (!ready.current && canvas.current && image.current?.naturalWidth) {
      ready.current = paintScan(image.current, canvas.current);
    }
    return ready.current;
  }
  function show(pin: HTMLAnchorElement) {
    if (!prepare() || !wall.current || enabled) return;
    const box = pin.querySelector('i')!.getBoundingClientRect();
    const rect = wall.current.getBoundingClientRect();
    wall.current.style.setProperty('--scan-x', (100 * (box.x + box.width / 2 - rect.x)) / rect.width + '%');
    wall.current.style.setProperty('--scan-y', (100 * (box.y + box.height / 2 - rect.y)) / rect.height + '%');
    setInspect(true);
  }

  return (
    <>
      <div className="backdrop">
        <div ref={wall} className={'wall' + (enabled ? ' scanning' : inspect ? ' inspect' : '')}>
          <img
            ref={image}
            src="/hangar/bay.webp"
            alt="Al-Itqan stands in the hangar with a fluted steel helmet, chain mail, a red shoulder turbine and الإتقان in gold on its breastplate."
          />
          <canvas ref={canvas} className="thermal" aria-hidden="true"></canvas>
          <canvas className="motes" aria-hidden="true"></canvas>
          <div className="exits">
            {[
              ['visor', 'lab', 'Signal lab'],
              ['chest', 'deck', 'Flight deck'],
              ['turbine', 'engine', 'Engine bay'],
            ].map(([part, room, label]) => (
              <a
                key={room}
                className={'pin ' + part}
                href={'#' + room}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') show(e.currentTarget);
                }}
                onPointerLeave={() => setInspect(false)}
                onFocus={(e) => show(e.currentTarget)}
                onBlur={() => setInspect(false)}
              >
                <i />
                <span>
                  {label}{' '}
                  <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 20 20 4M5 4h15v15" />
                  </svg>
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="copy">
        <h1>
          Faiq <br />
          Hilman<span>.</span>
        </h1>
        <p className="role">
          Senior AI Engineer <span>/</span> AirAsia
        </p>
        <p>
          I’m the only AI engineer in AirAsia Commercial. I take forecasting and pricing tools from the first
          conversation with the CCO to production for <strong>50+ analysts</strong>.
        </p>
        <p>
          Their decisions cover <strong>500,000+ flights</strong> and{' '}
          <strong>US$5B+ in annual passenger revenue</strong> across seven airlines. My model cut route
          forecast error from 18.5% to 9.3%.
        </p>
        <div className="actions">
          <a className="launch" href="#deck">
            Enter flight deck{' '}
            <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2 12h19m-8-8 8 8-8 8" />
            </svg>
          </a>
          <button
            className="scanner"
            aria-pressed={enabled}
            onClick={() => {
              if (prepare()) {
                setEnabled(!enabled);
                setInspect(false);
                cue();
              }
            }}
            aria-label="Scan mecha"
            title="Toggle ASCII scan"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6M1 12h22M8 7v2m4-2v2m4-2v2m-8 6v2m4-2v2m4-2v2" />
            </svg>
            <span>{enabled ? 'Exit' : 'Scan'}</span>
          </button>
        </div>
      </div>
      <div className="swipe-tip" aria-hidden="true">
        <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 12h19m-8-8 8 8-8 8" />
        </svg>{' '}
        Swipe between rooms{' '}
        <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 12h19m-8-8 8 8-8 8" />
        </svg>
      </div>
    </>
  );
}
