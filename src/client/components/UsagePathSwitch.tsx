import React from 'react'
import { UsagePath } from '../lib/usagePath'

/*
 * "Choose your approach for the next steps" control of the External Content Connector page:
 * check the result in Employee Center or in Employee Slate (Otto). Two buttons in a radio group.
 */

const OPTIONS: { value: UsagePath; label: string; blurb: string }[] = [
    {
        value: 'ec',
        label: 'Employee Center',
        blurb: 'Ask the question in the Employee Center search and read the AI answer and the SharePoint results.',
    },
    {
        value: 'otto',
        label: 'Employee Slate (Otto)',
        blurb: 'Add the SharePoint connector as a search source in Assistant Designer, then ask Otto the question.',
    },
]

export default function UsagePathSwitch({
    value,
    onChange,
}: {
    value: UsagePath
    onChange: (a: UsagePath) => void
}) {
    return (
        <section className="lab-approach" aria-labelledby="lab-usage-path-title">
            <h3 id="lab-usage-path-title" className="lab-approach-title">
                Choose your approach for the next steps
            </h3>
            <div className="lab-approach-options" role="radiogroup" aria-labelledby="lab-usage-path-title">
                {OPTIONS.map(o => (
                    <button
                        key={o.value}
                        type="button"
                        role="radio"
                        aria-checked={value === o.value}
                        className={'lab-approach-option' + (value === o.value ? ' is-selected' : '')}
                        onClick={() => onChange(o.value)}
                    >
                        <span className="lab-approach-label">{o.label}</span>
                        <span className="lab-approach-blurb">{o.blurb}</span>
                    </button>
                ))}
            </div>
            <p className="lab-approach-hint">The steps below follow your choice. Pick one of the two paths; they are mutually exclusive.</p>
        </section>
    )
}
