import { ShieldCheck, Clock, RefreshCw, HelpCircle } from 'lucide-react'

function CancellationPolicy() {
  return (
    <div className="container-xl pt-24 pb-16 page-enter">
      {/* Hero Header */}
      <div className="text-center max-w-2xl mx-auto mb-16">
        <span className="section-label">Policies & Guidelines</span>
        <h1 className="text-page-title mb-4" style={{ color: 'var(--color-text-primary)' }}>
          Cancellation Policy
        </h1>
        <p className="text-body text-base" style={{ color: 'var(--color-text-secondary)', lineHeight: '1.7' }}>
          Clear, honest, and straightforward rules. Learn how refunds, date changes, and cancellations are handled for your bookings.
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {[
          {
            icon: Clock,
            title: 'Free Cancellation',
            desc: 'Applicable hotels support free cancellation if processed within the free-cancellation window (usually 24 to 48 hours before check-in).'
          },
          {
            icon: RefreshCw,
            title: 'Partial Refunds',
            desc: 'For select properties, cancel late and get a 50% refund to protect your budget against unexpected plan updates.'
          },
          {
            icon: ShieldCheck,
            title: 'Direct Guarantee',
            desc: 'Refunds are processed directly to your source account within 5–7 business days, with zero hidden platform fees.'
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
          <h2 className="text-section-title" style={{ color: 'var(--color-text-primary)' }}>1. Standard Cancellation Types</h2>
          <div className="space-y-4 text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            <p>
              Each room category or hotel has a designated cancellation policy type shown clearly before your final payment. The options are:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs">
              <li><strong>Free cancellation (24h before check-in):</strong> Full refund of payment if canceled at least 24 hours prior to the standard check-in time of the hotel.</li>
              <li><strong>50% refund anytime:</strong> Canceled bookings receive a 50% refund of the total booking value, regardless of when the cancel action is made.</li>
              <li><strong>Non-refundable:</strong> The booking cannot be refunded or modified once paid. No refunds are issued for cancellations or no-shows.</li>
            </ul>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-section-title" style={{ color: 'var(--color-text-primary)' }}>2. How to Request a Cancellation</h2>
          <div className="space-y-3 text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            <p>
              Cancellations can be made directly online via the <strong>My Bookings</strong> tab.
            </p>
            <ol className="list-decimal pl-5 space-y-2 text-xs">
              <li>Log in to your account and go to the <strong>My Bookings</strong> section in the user menu.</li>
              <li>Find the active booking you wish to cancel and click the <strong>Cancel Booking</strong> button.</li>
              <li>Review the calculated refund amount and confirm the cancellation request.</li>
            </ol>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-section-title" style={{ color: 'var(--color-text-primary)' }}>3. Frequently Asked Questions</h2>
          <div className="space-y-6">
            {[
              {
                q: 'How long does it take to get a refund?',
                a: 'Refunds are automatically approved and initiated immediately. The funds typically reflect in your bank account or card balance within 5 to 7 business days depending on your financial institution.'
              },
              {
                q: 'What happens in case of natural disasters or flight cancellations?',
                a: 'Under extenuating circumstances, we work directly with hotel managers to waive non-refundable terms. Please reach out to our team at support@hotellux.in with booking details and official document proof.'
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

export default CancellationPolicy
