export function PropertyEquityEmptyState() {
  return (
    <div className="take-home-placeholder">
      <p className="take-home-placeholder__eyebrow">Output</p>
      <h2 className="take-home-placeholder__title">Your equity</h2>
      <p className="take-home-placeholder__text">
        Enter the home&apos;s current value and remaining mortgage. Equity, loan-to-value, and how
        that compares with cash you have put in appear once both are set.
      </p>
      <div className="take-home-placeholder__ghost" aria-hidden="true">
        <div className="take-home-placeholder__ghost-hero">
          <span className="take-home-placeholder__ghost-label" />
          <span className="take-home-placeholder__ghost-value" />
        </div>
        <div className="take-home-placeholder__ghost-table">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="take-home-placeholder__ghost-row" />
          ))}
        </div>
        <div className="take-home-placeholder__ghost-bar" />
      </div>
    </div>
  )
}
