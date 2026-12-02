const ITEMS: string[] = [
    'Zero Copy works WITH it. No duplication, no ETL. ServiceNow = action layer.',
    'Platform-native agent security: role-based access, decision logs, approved identities. Enterprise-grade.',
    'DocIntel for batch, Lens for ad-hoc. Both eliminate manual data entry.',
    'Zero Copy for ERP virtualizes Enterprise data. Protect investment, extend with workflows.',
    'MCP makes ServiceNow the tool provider. Open protocol + enterprise data + governance.',
]

export function KeyTakeaways() {
    return (
        <div className="lab-cards">
            {ITEMS.map((text) => (
                <section key={text} className="lab-card">
                    <p className="lab-card-body">{text}</p>
                </section>
            ))}
        </div>
    )
}
