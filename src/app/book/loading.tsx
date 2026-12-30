/** Outline of the booking page while the services load. */
export default function Loading() {
  return (
    <div className="vbook" aria-busy="true">
      <div className="vbook__bar sk"><i className="vbook-wait__logo" /><i className="vbook-wait__acts" /></div>
      <div className="vbk"><div className="vbk__main sk vbook-wait"><i />{Array.from({ length: 6 }, (_, i) => <i key={i} />)}</div></div>
    </div>
  );
}
