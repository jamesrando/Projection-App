import type { ReactNode } from 'react'

export type ProfileFinanceTab = 'investments' | 'savings'

interface ProfileFinanceTabsProps {
  activeTab: ProfileFinanceTab
  onTabChange: (tab: ProfileFinanceTab) => void
  investmentsPanel: ReactNode
  savingsPanel: ReactNode
}

export function ProfileFinanceTabs({
  activeTab,
  onTabChange,
  investmentsPanel,
  savingsPanel,
}: ProfileFinanceTabsProps) {
  const investmentsActive = activeTab === 'investments'
  const savingsActive = activeTab === 'savings'

  return (
    <section className="profile-finance-card" aria-label="Financial details">
      <p className="profile-finance-card__eyebrow">Financial details</p>

      <div role="tablist" aria-label="Account type" className="profile-finance-tabs">
        <button
          type="button"
          role="tab"
          id="profile-tab-investments"
          className={`profile-finance-tabs__tab${investmentsActive ? ' profile-finance-tabs__tab--active' : ''}`}
          aria-selected={investmentsActive}
          aria-controls="profile-panel-investments"
          tabIndex={investmentsActive ? 0 : -1}
          onClick={() => onTabChange('investments')}
        >
          Investments
        </button>
        <button
          type="button"
          role="tab"
          id="profile-tab-savings"
          className={`profile-finance-tabs__tab${savingsActive ? ' profile-finance-tabs__tab--active' : ''}`}
          aria-selected={savingsActive}
          aria-controls="profile-panel-savings"
          tabIndex={savingsActive ? 0 : -1}
          onClick={() => onTabChange('savings')}
        >
          Cash savings
        </button>
      </div>

      <div className="profile-finance-card__scroll">
        <div
          role="tabpanel"
          id="profile-panel-investments"
          className="profile-finance-panel"
          aria-labelledby="profile-tab-investments"
          hidden={!investmentsActive}
        >
          {investmentsPanel}
        </div>

        <div
          role="tabpanel"
          id="profile-panel-savings"
          className="profile-finance-panel"
          aria-labelledby="profile-tab-savings"
          hidden={!savingsActive}
        >
          {savingsPanel}
        </div>
      </div>
    </section>
  )
}