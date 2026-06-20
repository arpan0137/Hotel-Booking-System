import { Percent, Clock, Coins, ShieldCheck, HelpCircle } from 'lucide-react'

function CommissionPolicy() {
  return (
    <div className="container-xl pt-6 pb-16 page-enter">
      {/* Hero Header */}
      <div className="text-center max-w-2xl mx-auto mb-16">
        <span className="section-label">Partner Agreements</span>
        <h1 className="text-page-title mb-4" style={{ color: 'var(--color-text-primary)' }}>
          Platform Commission Policy
        </h1>
        <p className="text-body text-base" style={{ color: 'var(--color-text-secondary)', lineHeight: '1.7' }}>
          Providing transparent, predictable, and fair platform commission guidelines for our partner properties and hotel managers.
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {[
          {
            icon: Percent,
            title: 'Base Commission',
            desc: 'A flat percentage of the total booking value, set by the platform administrator (typically 5%), deducted automatically upon completion.'
          },
          {
            icon: Clock,
            title: 'Flexible Payout Cycles',
            desc: 'Payouts are cleared within 3–5 business days after guest check-out, ensuring consistent cash flow for your property operations.'
          },
          {
            icon: Coins,
            title: 'Zero Onboarding Fees',
            desc: 'Listing your hotel, room categories, and suites is 100% free. You only pay commission when you receive confirmed bookings.'
          }
        ].map((item, idx) => {
          const Icon = item.icon
          return (
            <div 
              key={idx}
              className="p-8 rounded-2xl border text-center"
              style={{
                background: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-5"
                style={{ background: 'rgba(240,201,106,0.12)', color: 'var(--color-gold)' }}
              >
                <Icon size={20} />
              </div>
              <h3 className="text-sm font-bold mb-2" style={{ color: 'var(--color-text-primary)' }}>{item.title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>{item.desc}</p>
            </div>
          )
        })}
      </div>

      {/* Details Sections */}
      <div className="max-w-3xl mx-auto space-y-10">
        <div className="space-y-4">
          <h2 className="text-section-title" style={{ color: 'var(--color-text-primary)' }}>1. How Commission is Calculated</h2>
          <div className="space-y-4 text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            <p>
              The commission is computed strictly as a percentage of the total booking value at the time of payment validation. Let's break it down:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs">
              <li><strong>Commission Rate:</strong> Settled by the platform administrator (defaulting to 5% or adjusted per custom tier rates).</li>
              <li><strong>Net Earnings formula:</strong> <code>Your Net Payout = Total Paid Booking Price − (Total Paid Booking Price × Commission Rate)</code>.</li>
              <li>No commission is calculated or deducted on canceled bookings that resulted in 100% guest refund.</li>
            </ul>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-section-title" style={{ color: 'var(--color-text-primary)' }}>2. Payouts & Adjustments</h2>
          <div className="space-y-3 text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            <p>
              To maintain the integrity of transaction verification, bookings undergo the following processing phases:
            </p>
            <ol className="list-decimal pl-5 space-y-2 text-xs">
              <li><strong>Verification:</strong> Upon guest check-out, the system registers the booking status as <em>Completed</em>.</li>
              <li><strong>Initiation:</strong> Payout amount (Net Earnings) is calculated and scheduled automatically.</li>
              <li><strong>Completion:</strong> Funds are transferred directly to your registered bank account within 3–5 business days.</li>
            </ol>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-section-title" style={{ color: 'var(--color-text-primary)' }}>3. Frequently Asked Questions</h2>
          <div className="space-y-6">
            {[
              {
                q: 'What happens to the commission if a guest cancels their booking?',
                a: 'If a guest cancels under a free cancellation policy (resulting in a full refund), no commission is charged. If the cancellation falls under a partial refund policy, the commission is applied only to the non-refunded portion retained by the hotel.'
              },
              {
                q: 'How will I be notified about rate updates?',
                a: 'Any updates to the base platform commission rate will be announced to all partner hotel administrators at least 15 days in advance via dashboard notifications and email.'
              }
            ].map((faq, i) => (
              <div key={i} className="flex gap-4 p-5 rounded-xl border" style={{ borderColor: 'var(--color-border-subtle)', background: 'var(--color-surface)' }}>
                <HelpCircle size={18} className="shrink-0 mt-0.5" style={{ color: 'var(--color-primary)' }} />
                <div>
                  <h4 className="text-sm font-semibold mb-1" style={{ color: 'var(--color-text-primary)' }}>{faq.q}</h4>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CommissionPolicy
