import { Hotel, Users, Trophy, Heart } from 'lucide-react'

function AboutUs() {
  return (
    <div className="container-xl pt-24 pb-16 page-enter">
      {/* Hero Header */}
      <div className="text-center max-w-2xl mx-auto mb-16">
        <span className="section-label">Our Story</span>
        <h1 className="text-page-title mb-4" style={{ color: 'var(--color-text-primary)' }}>
          About Hotel<span style={{ color: 'var(--color-gold)' }}>Lux</span>
        </h1>
        <p className="text-body text-base" style={{ color: 'var(--color-text-secondary)', lineHeight: '1.7' }}>
          Redefining premium hotel bookings in India. We curate stays for travelers who expect exceptional service, pristine design, and unmatched comfort.
        </p>
      </div>

      {/* Stats Section */}
      <div 
        className="grid grid-cols-2 md:grid-cols-4 gap-6 p-8 rounded-3xl mb-16 border text-center"
        style={{
          background: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        {[
          { label: 'Premium Hotels', value: '250+' },
          { label: 'Cities Covered', value: '35+' },
          { label: 'Happy Guests', value: '98%' },
          { label: 'Customer Support', value: '24/7' }
        ].map((stat, i) => (
          <div key={i} className="space-y-1">
            <div className="text-3xl font-extrabold" style={{ color: 'var(--color-primary)' }}>{stat.value}</div>
            <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-20">
        <div>
          <h2 className="text-section-title mb-5" style={{ color: 'var(--color-text-primary)' }}>
            Curating the Finest Stays
          </h2>
          <div className="space-y-6 text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            <p>
              Founded with the vision to simplify luxury travel, HotelLux partners directly with select five-star, heritage, and boutique resorts across the country. Every listing undergoes a rigorous quality checklist to guarantee premium amenities, sanitization, and staff behavior.
            </p>
            <p>
              We believe travel is not just about the destination, but the environment you return to at the end of the day. That is why we focus strictly on premium and luxury hospitality, delivering a booking process that is as seamless as the stay itself.
            </p>
          </div>
        </div>
        <div className="relative aspect-video rounded-3xl overflow-hidden shadow-lg border" style={{ borderColor: 'var(--color-border)' }}>
          <img 
            src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80" 
            alt="Luxury Resort" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        </div>
      </div>

      {/* Core Values */}
      <div className="space-y-8">
        <div className="text-center max-w-lg mx-auto">
          <h2 className="text-section-title" style={{ color: 'var(--color-text-primary)' }}>Our Core Values</h2>
          <p className="text-sm mt-2" style={{ color: 'var(--color-text-muted)' }}>The principles that guide our day-to-day work.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: Trophy,
              title: 'Uncompromised Quality',
              desc: 'We only partner with top-tier properties that consistently meet our high standards for comfort and hospitality.'
            },
            {
              icon: Heart,
              title: 'Customer-First Mindset',
              desc: 'From custom cancellation options to 24/7 guest relations, we design everything around your absolute convenience.'
            },
            {
              icon: Users,
              title: 'Local Expertise',
              desc: 'Our local property coordinators ensure that you get authentic local insights and localized premium service.'
            }
          ].map((value, idx) => {
            const Icon = value.icon
            return (
              <div 
                key={idx}
                className="p-8 rounded-2xl border transition-all duration-300 hover:shadow-md"
                style={{
                  background: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-6"
                  style={{ background: 'rgba(67,56,202,0.08)', color: 'var(--color-primary)' }}
                >
                  <Icon size={22} />
                </div>
                <h3 className="text-base font-bold mb-2.5" style={{ color: 'var(--color-text-primary)' }}>{value.title}</h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>{value.desc}</p>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default AboutUs
