/**
 * Themed label such as BREACH_PROJECTS.exe, with the plain meaning for screen readers.
 * The visible code is aria-hidden so assistive tech reads only `plain`.
 */
export default function Daemon({ code, plain, ext = '.exe' }) {
  return (
    <>
      <span className="daemon" aria-hidden="true">
        {code}
        {ext && <i>{ext}</i>}
      </span>
      <span className="sr-only">{plain}</span>
    </>
  );
}
