import { useEffect, useRef, useState } from 'react';
import { buildTextureLibrary, disposeTextureLibrary, type TextureLibrary } from '../../lib/procedural';
import { Preloader } from './Preloader';
import { ExportStage } from './ExportStage';

/**
 * Homepage section that mounts the procedural 3D export stage.
 *
 * The texture library is baked once on mount. Until it is ready the section
 * holds its own height and shows the contained preloader, so the rest of the
 * homepage is never covered by an overlay.
 */
export function ExportShowcase() {
  const [library, setLibrary] = useState<TextureLibrary | null>(null);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const libraryRef = useRef<TextureLibrary | null>(null);

  useEffect(() => {
    let active = true;

    buildTextureLibrary((value) => {
      if (active) setProgress(value);
    })
      .then((built) => {
        if (!active) {
          disposeTextureLibrary(built);
          return;
        }
        libraryRef.current = built;
        setProgress(1);
        setLibrary(built);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setFailed(error instanceof Error ? error.message : 'The procedural textures could not be generated.');
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  useEffect(
    () => () => {
      if (libraryRef.current) {
        disposeTextureLibrary(libraryRef.current);
        libraryRef.current = null;
      }
    },
    [],
  );

  function retry() {
    setFailed(null);
    setProgress(0);
    setAttempt((value) => value + 1);
  }

  if (library) return <ExportStage textures={library} />;

  return (
    <section
      className="relative overflow-hidden bg-navy-950 py-8 sm:py-12"
      aria-label="Interactive 3D export product stage"
    >
      {!failed ? (
        <div className="shell">
          <div className="relative mx-auto aspect-[4/3] min-h-[240px] w-full max-w-[760px] overflow-hidden border border-white/10 bg-[#0A1322] sm:max-h-[440px] sm:min-h-[300px]">
            <Preloader progress={progress} visible contained />
          </div>
        </div>
      ) : null}

      {failed ? (
        <div className="shell mt-5">
          <div className="mx-auto w-full max-w-[560px] border border-gold-500/30 bg-navy-900/70 p-6 backdrop-blur-xl sm:p-8">
            <h2 className="font-serif text-[24px] leading-tight text-ivory-100">
              The 3D stage could not be prepared
            </h2>
            <p className="mt-3 font-sans text-[13px] leading-relaxed text-ivory-300/70">{failed}</p>
            <button
              type="button"
              onClick={retry}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-gold-500 px-5 py-3 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-navy-950 transition-colors duration-300 hover:bg-gold-400"
            >
              Regenerate textures
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
