import React, { useEffect, useMemo, useState } from 'react'
import ApproachSwitch from '../components/ApproachSwitch'
import UsagePathSwitch from '../components/UsagePathSwitch'
import Markdown from '../components/Markdown'
import { LAB_MARKDOWN } from '../content/lab-markdown'
import { LAB_MARKDOWN_CLAB } from '../content/lab-markdown-clab'
import { loadImagesFor } from '../content/public-images'
import { IS_CLAB } from '../lib/variant'
import { KeyTakeaways } from '../components/KeyTakeaways'
import { Approach, findApproachSections, readApproach, saveApproach } from '../lib/approach'
import { UsagePath, findUsagePathSections, readUsagePath, saveUsagePath } from '../lib/usagePath'
import { Block, LabDoc, readMarkdown } from '../lib/markdown'
import { TocItem } from '../toc'

/*
 * Renders a lab page from its GitBook markdown, bundled with the app.
 * Header/badges keep the same shape the built pages use.
 */

type State =
    | { phase: 'loading' }
    | { phase: 'ready'; doc: LabDoc }
    | { phase: 'error'; message: string; url: string }

export default function LabPage({
    route,
    item,
    navigate,
}: {
    route: string
    item: TocItem
    navigate: (p: string) => void
}) {
    const [state, setState] = useState<State>({ phase: 'loading' })
    const [approach, setApproach] = useState<Approach>(readApproach)

    const choose = (a: Approach) => {
        setApproach(a)
        saveApproach(a)
    }

    const [usagePath, setUsagePath] = useState<UsagePath>(readUsagePath)
    const chooseUsagePath = (a: UsagePath) => {
        setUsagePath(a)
        saveUsagePath(a)
    }

    const parts = useMemo(
        () => (state.phase === 'ready' ? splitByApproach(state.doc.blocks, approach) : []),
        [state, approach]
    )
    const pathParts = useMemo(
        () => (state.phase === 'ready' ? splitByUsagePath(state.doc.blocks, usagePath) : []),
        [state, usagePath]
    )
    const usesUsagePath = pathParts.some(p => p.kind === 'switch')

    useEffect(() => {
        const text = IS_CLAB ? (route === '/demo-hub/considerations' ? undefined : (LAB_MARKDOWN_CLAB[route] ?? LAB_MARKDOWN[route])) : LAB_MARKDOWN[route]

        if (text === undefined) {
            setState({ phase: 'error', message: 'No source mapped for this page.', url: route })
            return
        }

        let cancelled = false
        setState({ phase: 'loading' })
        // The page's images are embedded in a chunk of their own; wait for it so no image shows broken.
        loadImagesFor(route).then(() => {
            if (!cancelled) setState({ phase: 'ready', doc: readMarkdown(text) })
        })
        return () => {
            cancelled = true
        }
    }, [route])

    if (route === '/conclusion/key-takeaways') {
        return (
            <div className="lab-page">
                <header className="lab-titleblock">
                    <h2 className="lab-h2">Key Takeaways</h2>
                </header>
                <KeyTakeaways />
            </div>
        )
    }

    return (
        <div className="lab-page">
            <header className="lab-titleblock">
                <h2 className="lab-h2">
                    {state.phase === 'ready' && state.doc.title ? state.doc.title : item.title}
                </h2>
                {(item.difficulty || item.duration) && (
                    <div className="lab-badges">
                        {item.difficulty && (
                            <span className="lab-tag lab-tag--level">{item.difficulty}</span>
                        )}
                        <span className="lab-tag lab-tag--ghost">
                            {item.aiAgents ? 'AI agents' : 'No AI agents'}
                        </span>
                        {item.duration && (
                            <span className="lab-tag lab-tag--ghost">{item.duration}</span>
                        )}
                    </div>
                )}
            </header>

            {state.phase === 'loading' && (
                <div className="lab-loading" role="status">
                    Loading lab content&hellip;
                </div>
            )}

            {state.phase === 'error' && (
                <div className="lab-placeholder">
                    <p className="lab-p">Could not load this exercise ({state.message}).</p>
                    {state.url && (
                        <p className="lab-p">
                            <a
                                className="lab-link"
                                href={state.url}
                                target="_blank"
                                rel="noreferrer"
                            >
                                Open the source on GitHub
                            </a>
                        </p>
                    )}
                </div>
            )}

            {state.phase === 'ready' &&
                usesUsagePath &&
                pathParts.map((p, i) => {
                    if (p.kind === 'switch') {
                        return <UsagePathSwitch key={i} value={usagePath} onChange={chooseUsagePath} />
                    }
                    if (p.kind === 'hidden') {
                        const other = p.role === 'ec' ? 'Employee Center' : 'Employee Slate (Otto)'
                        const mine = p.role === 'ec' ? 'Employee Slate (Otto)' : 'Employee Center'
                        return (
                            <p key={i} className="lab-approach-hidden">
                                The {other} steps for &ldquo;{p.title}&rdquo; are hidden because you chose {mine}.{' '}
                                <button
                                    type="button"
                                    className="lab-link lab-approach-switch-link"
                                    onClick={() => chooseUsagePath(p.role)}
                                >
                                    Show the {other} steps
                                </button>
                            </p>
                        )
                    }
                    return <Markdown key={i} blocks={p.blocks} navigate={navigate} />
                })}

            {state.phase === 'ready' &&
                !usesUsagePath &&
                parts.map((p, i) => {
                    if (p.kind === 'switch') {
                        return (
                            <ApproachSwitch
                                key={i}
                                value={approach}
                                onChange={choose}
                                title={route === '/exercises/zero-copy-connectors' ? 'Choose your approach for the next steps' : undefined}
                            />
                        )
                    }
                    if (p.kind === 'hidden') {
                        const other = p.role === 'ba' ? 'Build Agent' : 'Manual'
                        const mine = p.role === 'ba' ? 'manual' : 'Build Agent'
                        return (
                            <p key={i} className="lab-approach-hidden">
                                The {other} steps for &ldquo;{p.title}&rdquo; are hidden because you chose{' '}
                                {mine}.{' '}
                                <button
                                    type="button"
                                    className="lab-link lab-approach-switch-link"
                                    onClick={() => choose(p.role)}
                                >
                                    Show the {other} steps
                                </button>
                            </p>
                        )
                    }
                    return <Markdown key={i} blocks={p.blocks} navigate={navigate} />
                })}
        </div>
    )
}

type Part =
    | { kind: 'blocks'; blocks: Block[] }
    | { kind: 'switch' }
    | { kind: 'hidden'; role: Approach; title: string }

/** Cuts the page into runs of blocks, the approach switch, and notes where a path is hidden. */
function splitByApproach(blocks: Block[], approach: Approach): Part[] {
    const sections = findApproachSections(blocks)
    if (!sections.length) return [{ kind: 'blocks', blocks }]

    const first = Math.min(...sections.map(s => s.start))
    const parts: Part[] = []
    let run: Block[] = []
    const flush = () => {
        if (run.length) parts.push({ kind: 'blocks', blocks: run })
        run = []
    }

    let i = 0
    while (i < blocks.length) {
        if (i === first) {
            flush()
            parts.push({ kind: 'switch' })
        }
        const sec = sections.find(s => s.start === i)
        if (sec && sec.role !== approach) {
            flush()
            parts.push({ kind: 'hidden', role: sec.role, title: sec.title })
            i = sec.end
            continue
        }
        run.push(blocks[i])
        i++
    }
    flush()
    return parts
}

type PathPart =
    | { kind: 'blocks'; blocks: Block[] }
    | { kind: 'switch' }
    | { kind: 'hidden'; role: UsagePath; title: string }

/** Same cut as splitByApproach, for the Employee Center / Employee Slate (Otto) paths of the XCC page. */
function splitByUsagePath(blocks: Block[], path: UsagePath): PathPart[] {
    const sections = findUsagePathSections(blocks)
    if (!sections.length) return [{ kind: 'blocks', blocks }]

    const first = Math.min(...sections.map(s => s.start))
    const parts: PathPart[] = []
    let run: Block[] = []
    const flush = () => {
        if (run.length) parts.push({ kind: 'blocks', blocks: run })
        run = []
    }

    let i = 0
    while (i < blocks.length) {
        if (i === first) {
            flush()
            parts.push({ kind: 'switch' })
        }
        const sec = sections.find(s => s.start === i)
        if (sec && sec.role !== path) {
            flush()
            parts.push({ kind: 'hidden', role: sec.role, title: sec.title })
            i = sec.end
            continue
        }
        run.push(blocks[i])
        i++
    }
    flush()
    return parts
}
