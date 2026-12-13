export function TakeHomeEmptyState() {
  return (
    <div className="take-home-placeholder">
      <p className="take-home-placeholder__eyebrow">Output</p>
      <h2 className="take-home-placeholder__title">Your estimate</h2>
      <p className="take-home-placeholder__text">
        Enter gross salary and select Calculate take-home. Budget split defaults to 50% needs, 30%
        wants, and 20% savings once net pay is known.
      </p>
      <div className="take-home-placeholder__ghost" aria-hidden="true">
        <div className="take-home-placeholder__ghost-hero">
          <span className="take-home-placeholder__ghost-label" />
          <span className="take-home-placeholder__ghost-value" />
        </div>
        <div className="take-home-placeholder__ghost-table">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="take-home-placeholder__ghost-row" />
          ))}
        </div>
        <div className="take-home-placeholder__ghost-bar" />
      </div>
    </div>
  )
}
