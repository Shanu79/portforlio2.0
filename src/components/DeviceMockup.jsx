/** Browser window frame around a screenshot. Links to the live site when href is set. */
export function Browser({ src, alt, url, href, width, height }) {
  const body = (
    <>
      <div className="browser__bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span className="browser__url">{url}</span>
      </div>
      <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
    </>
  );
  return href ? (
    <a className="browser" href={href} target="_blank" rel="noreferrer" data-cursor="Visit" aria-label={`${alt} (opens ${url})`}>
      {body}
    </a>
  ) : (
    <div className="browser">{body}</div>
  );
}

/** Phone frame around a portrait screenshot. */
export function Phone({ src, alt, className = '' }) {
  return (
    <div className={`phone ${className}`}>
      <span className="phone__notch" aria-hidden="true" />
      <img src={src} alt={alt} loading="lazy" decoding="async" />
    </div>
  );
}
