import { useState, useRef } from 'react';
import { Header, Navigation } from './hangar/Controls';
import { Hangar } from './hangar/Hangar';
import { FlightDeck, EngineBay, SignalLab } from './hangar/Rooms';
import { Logbook, lastStop } from './hangar/Logbook';
import { rooms, useNavigation } from './hangar/useNavigation';
import { useStage } from './hangar/useStage';
import { useControls } from './hangar/useControls';

const separationByProject = [18, 76, 48, 96, 18, 48, 96];

export default function App() {
  const root = useRef<HTMLDivElement>(null);
  const controls = useControls();
  const { paused, cue } = controls;
  const room = useNavigation(root, paused, cue);
  const [flight, setFlight] = useState(0);
  const [project, setProject] = useState(0);
  const [step, setStep] = useState(0);
  const [job, setJob] = useState(lastStop);
  const [separation, setSeparation] = useState(separationByProject[0]);
  useStage(root, { room, paused, flight, step, separation: separation / 100 });

  const selection = (selected: number, change: (index: number) => void) => ({
    selected,
    paused,
    select: (index: number) => {
      change(index);
      cue();
    },
  });
  const views = [
    <Hangar key="hangar" cue={cue} />,
    <FlightDeck key="deck" {...selection(flight, setFlight)} />,
    <EngineBay
      key="engine"
      {...selection(project, (index) => {
        setProject(index);
        setSeparation(separationByProject[index]);
      })}
      separation={separation}
      setSeparation={setSeparation}
    />,
    <SignalLab key="lab" {...selection(step, setStep)} />,
    <Logbook key="log" active={rooms[room].id === 'log'} {...selection(job, setJob)} />,
  ];

  return (
    <div ref={root} className={paused ? 'portfolio still' : 'portfolio'} data-view={rooms[room].id}>
      <Header {...controls} />
      <main>
        {rooms.map(({ id, label, detail }, i) => (
          <section key={id} id={id} data-room={id} aria-label={label + ', ' + detail} hidden={room !== i}>
            {views[i]}
          </section>
        ))}
      </main>
      <Navigation room={room} />
      <div className="doors" aria-hidden="true" hidden>
        <div />
        <div />
        <b />
      </div>
    </div>
  );
}
