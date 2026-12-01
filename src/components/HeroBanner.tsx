import { ArrowRight, Clock3, Heart, Sparkles } from 'lucide-react'
import { sectionRoutes } from '../router'

// Introduces the bakery and directs shoppers to the occasion browser.
export default function HeroBanner() {
  return (
    <section className="page-shell hero-section">
      <div className="hero-card">
        <img
          src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=2000&q=90"
          alt="A freshly decorated celebration cake"
          className="hero-image"
        />
        <div className="hero-shade" />
        <div className="hero-copy">
          <span className="hero-eyebrow"><Sparkles size={13} /> Baked for your best days</span>
          <h1 className="hero-title">A little more <em>cake.</em><br />A lot more joy.</h1>
          <p className="hero-description">For the big milestones, the tiny wins, and the Tuesdays that deserve a treat.</p>
          <a href={sectionRoutes.browse.href} className="hero-cta">Find your cake <ArrowRight size={16} /></a>
          <div className="hero-delivery"><Clock3 size={14} /> Made fresh, delivered with love</div>
        </div>
        <div className="hero-note">
          <div className="hero-note-icon"><Heart size={18} fill="currentColor" /></div>
          <div>
            <p className="hero-note-title">Made to make someone smile</p>
            <p className="hero-note-caption">Every single time.</p>
          </div>
        </div>
      </div>
      <p className="hero-caption">Fresh from the Bake More kitchen</p>
    </section>
  )
}
