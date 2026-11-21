import { NavLink, useLocation } from 'react-router-dom'
import { pathToStepId } from './flowSteps'
import { useFlowProgress } from './useFlowProgress'

export function FlowStepper() {
  const location = useLocation()
  const { unlocked, isStepComplete, mainSteps, toolsNavSteps } = useFlowProgress()
  const currentStep = pathToStepId(location.pathname)

  return (
    <nav className="flow-stepper" aria-label="Main navigation">
      <ol className="flow-stepper__list">
        {mainSteps.map((step) => {
          const isCurrent = currentStep === step.id
          const isComplete = isStepComplete(step.id)
          const isUnlocked = unlocked[step.id]

          if (!isUnlocked) {
            return (
              <li key={step.id} className="flow-stepper__item flow-stepper__item--locked">
                <span className="flow-stepper__link" aria-disabled="true">
                  <span className="flow-stepper__number" aria-hidden="true">
                    {step.stepNumber}
                  </span>
                  <span className="flow-stepper__label">{step.label}</span>
                </span>
              </li>
            )
          }

          return (
            <li
              key={step.id}
              className={`flow-stepper__item${
                isCurrent ? ' flow-stepper__item--current' : ''
              }${isComplete ? ' flow-stepper__item--complete' : ''}`}
            >
              <NavLink
                to={step.path}
                className={({ isActive }) =>
                  `flow-stepper__link${isActive ? ' flow-stepper__link--active' : ''}`
                }
                aria-current={isCurrent ? 'step' : undefined}
              >
                <span className="flow-stepper__number" aria-hidden="true">
                  {step.stepNumber}
                </span>
                <span className="flow-stepper__label">{step.label}</span>
              </NavLink>
            </li>
          )
        })}

        {toolsNavSteps.map((step) => {
          const isCurrent = currentStep === step.id

          return (
            <li
              key={step.id}
              className={`flow-stepper__item flow-stepper__item--tools${
                isCurrent ? ' flow-stepper__item--current' : ''
              }`}
            >
              <NavLink
                to={step.path}
                className={({ isActive }) =>
                  `flow-stepper__link${isActive ? ' flow-stepper__link--active' : ''}`
                }
                aria-current={isCurrent ? 'page' : undefined}
              >
                <span className="flow-stepper__label">{step.label}</span>
              </NavLink>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
