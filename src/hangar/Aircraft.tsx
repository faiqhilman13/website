import { useRef } from 'react';

export function Aircraft() {
  const inspection = useRef<HTMLDialogElement>(null);
  return (
    <>
      <div
        className="model jet"
        role="img"
        aria-label="Twin-engine airliner in red and white AirAsia colours banking above the clouds"
      >
        <div className="fallback" />
      </div>
      <button className="inspect-jet" onClick={() => inspection.current?.showModal()}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M16 4h5v5M21 4l-7 7m-6 9H3v-5m0 5 7-7" />
        </svg>
        Inspect jet
      </button>
      <dialog ref={inspection} className="inspection" aria-label="Aircraft inspection">
        <div className="view-title">
          Flight deck <span>/</span> AirAsia
        </div>
        <button
          className="exit-view"
          onClick={() => inspection.current?.close()}
          aria-label="Close aircraft inspection"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5l14 14M19 5 5 19" />
          </svg>
        </button>
        <div
          className="orbit"
          tabIndex={0}
          role="group"
          aria-label="Rotate aircraft by dragging or using the arrow keys"
        />
        <div className="view-tools">
          <span>Drag to rotate</span>
          <label>
            Zoom <input type="range" aria-label="Aircraft zoom" min="75" max="185" defaultValue="100" />
          </label>
          <button className="reset-view">Reset view</button>
        </div>
      </dialog>
    </>
  );
}
