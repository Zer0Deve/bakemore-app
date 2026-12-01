import { Clock3, Heart, Sparkles } from 'lucide-react'
import { sectionRoutes } from '../router'
import PromiseCard from './PromiseCard'

// Shares the bakery's three service promises as a standalone page section.
export default function PromiseSection() {
  return (
    <section id={sectionRoutes.promise.id} className="page-shell promise-section">
      <PromiseCard icon={<Sparkles size={18} />} title="Made with the good stuff" description="Real ingredients, joyful recipes, and a little extra love in every layer." />
      <PromiseCard icon={<Clock3 size={18} />} title="Fresh from our oven" description="Baked to order, so your cake arrives as lovely as the moment deserves." />
      <PromiseCard icon={<Heart size={18} />} title="Here for your moments" description="From “just because” to “I do”—there’s a Bake More for that." />
    </section>
  )
}
