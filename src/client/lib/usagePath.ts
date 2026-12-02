import { Block, plainText } from './markdown'

/*
 * Employee Center / Employee Slate (Otto) paths of the External Content Connector page.
 * Two sections whose headings read "Hands-on (Employee Center): <Title>" and
 * "Hands-on (Employee Slate (Otto)): <Title>" are two mutually exclusive ways to check the same result.
 */

export type UsagePath = 'ec' | 'otto'

export interface UsagePathSection {
    start: number
    end: number
    role: UsagePath
    title: string
}

const EC_HEADING = /^hands[- ]on \(employee center\):\s*(.+)$/i
const OTTO_HEADING = /^hands[- ]on \(employee slate \(otto\)\):\s*(.+)$/i

export function findUsagePathSections(blocks: Block[]): UsagePathSection[] {
    const found: UsagePathSection[] = []
    blocks.forEach((b, i) => {
        if (b.kind !== 'heading') return
        const text = plainText(b.children).trim()
        const ec = EC_HEADING.exec(text)
        const otto = ec ? null : OTTO_HEADING.exec(text)
        const m = ec || otto
        if (!m) return
        let end = blocks.length
        for (let j = i + 1; j < blocks.length; j++) {
            const n = blocks[j]
            if (n.kind === 'heading' && n.level <= b.level) {
                end = j
                break
            }
        }
        found.push({ start: i, end, role: ec ? 'ec' : 'otto', title: m[1].trim() })
    })
    return found
}

const STORAGE_KEY = 'wdf-lab-usage-path'

export function readUsagePath(): UsagePath {
    try {
        return window.localStorage.getItem(STORAGE_KEY) === 'otto' ? 'otto' : 'ec'
    } catch {
        return 'ec'
    }
}

export function saveUsagePath(a: UsagePath) {
    try {
        window.localStorage.setItem(STORAGE_KEY, a)
    } catch {
        /* storage can be blocked; the choice then lasts for this page only */
    }
}
