import { useFx, toggleLowFx, toggleSound } from '../lib/fx';
import { sfx } from '../lib/sfx';
import { Volume, VolumeOff, Zap } from './icons';

/** FX: FULL / LOW switch and the opt-in sound toggle. */
export default function FxToggle({ className = '' }) {
  const { lowFx, sound } = useFx();
  return (
    <div className={`fx ${className}`} role="group" aria-label="Display settings">
      <button
        type="button"
        className={`fx__btn ${lowFx ? '' : 'is-on'}`}
        onClick={() => {
          toggleLowFx();
          sfx('tick');
        }}
        aria-pressed={!lowFx}
        title={lowFx ? 'Turn visual effects on' : 'Turn visual effects off (static mode)'}
      >
        <Zap width={14} height={14} />
        <span aria-hidden="true">FX:{lowFx ? 'LOW' : 'FULL'}</span>
        <span className="sr-only">Visual effects</span>
      </button>
      <button
        type="button"
        className={`fx__btn ${sound ? 'is-on' : ''}`}
        onClick={() => {
          toggleSound();
          if (!sound) setTimeout(() => sfx('confirm'), 0);
        }}
        aria-pressed={sound}
        data-sound-toggle
        title={sound ? 'Mute music and sounds' : 'Play music and sounds'}
      >
        {sound ? <Volume width={14} height={14} /> : <VolumeOff width={14} height={14} />}
        <span className="sr-only">Music and sounds</span>
      </button>
    </div>
  );
}
