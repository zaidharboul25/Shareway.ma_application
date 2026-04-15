import { useState } from 'react'
import { Car, Sparkles, Users, MapPin, ArrowRight, Play } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

function LandingPage() {
  const navigate = useNavigate()
  const [heroImageError, setHeroImageError] = useState(false)

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <span className="text-xl font-bold gradient-text tracking-tight">
            ShareWay
          </span>
          <nav className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-3 sm:px-4 py-2.5 text-sm font-medium text-brand-dark rounded-xl hover:bg-white/80 hover:shadow-md transition-all duration-300 border border-transparent hover:border-gray-200"
            >
              Connexion
            </button>
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="px-3 sm:px-5 py-2.5 text-sm font-semibold text-white bg-brand-purple rounded-xl hover:scale-[1.02] hover:shadow-lg hover:shadow-brand-purple/30 transition-all duration-300 active:scale-[0.98]"
            >
              Inscription
            </button>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative flex-1 pt-24 pb-16 sm:pt-28 sm:pb-24 min-h-[90vh] flex items-center">
        {/* Animated gradient orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 -left-32 w-72 h-72 bg-brand-purple/25 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-brand-accent/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-purple/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="text-center lg:text-left">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-brand-dark leading-[1.1] tracking-tight animate-slide-up">
                Voyagez <span className="gradient-text">malin</span>,
                <br />
                voyagez <span className="gradient-text">solidaire</span>.
              </h1>
              <p className="mt-6 text-lg sm:text-xl text-gray-600 max-w-lg mx-auto lg:mx-0 leading-relaxed animate-slide-up" style={{ animationDelay: '0.1s', animationFillMode: 'both' }}>
                Covoiturage inter-villes au Maroc. Sécurisé, simple, assisté par IA.
              </p>

              {/* CTAs */}
              <div className="mt-10 flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start animate-slide-up" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 text-base font-semibold text-white bg-gradient-to-r from-brand-purple to-indigo-500 rounded-2xl shadow-lg shadow-brand-purple/25 hover:scale-[1.02] hover:shadow-xl hover:shadow-brand-purple/30 transition-all duration-300 active:scale-[0.98]"
                >
                  Trouver un trajet
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 text-base font-semibold text-brand-dark bg-white border-2 border-gray-200 rounded-2xl hover:border-brand-purple hover:text-brand-purple hover:shadow-md transition-all duration-300 active:scale-[0.98]"
                >
                  <MapPin className="w-4 h-4" />
                  Proposer un trajet
                </button>
              </div>
              <button
                type="button"
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-brand-purple transition-colors animate-slide-up"
                style={{ animationDelay: '0.3s', animationFillMode: 'both' }}
              >
                <Play className="w-4 h-4" />
                Comment ça marche
              </button>

              {/* Trust */}
              <div className="mt-12 flex flex-wrap items-center justify-center lg:justify-start gap-6 sm:gap-8 text-sm text-gray-500 animate-fade-in" style={{ animationDelay: '0.5s' }}>
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-purple/30 to-brand-accent/30 border-2 border-white shadow-sm" />
                    ))}
                  </div>
                  <span className="font-medium text-gray-600">+1000 utilisateurs</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-amber-400">★★★★★</span>
                  <span className="font-medium text-gray-600">4.9/5</span>
                </div>
              </div>
            </div>

            {/* Visual */}
            <div className="flex justify-center lg:justify-end animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <div className="relative group">
                <div className="absolute -inset-4 bg-gradient-to-r from-brand-purple/20 to-brand-accent/20 rounded-3xl blur-2xl opacity-70 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl border border-white/50 bg-white/80 backdrop-blur-sm animate-float">
                  {heroImageError ? (
                    <div className="aspect-[9/16] flex items-center justify-center bg-gradient-to-br from-brand-light to-white p-8">
                      <Car className="w-24 h-24 text-brand-purple/40" />
                    </div>
                  ) : (
                    <img
                      src="/app-mockup.png"
                      alt="ShareWay"
                      className="w-full h-auto object-cover"
                      onError={() => setHeroImageError(true)}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative py-20 sm:py-28 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14 sm:mb-20">
            <h2 className="text-3xl sm:text-4xl font-bold text-brand-dark mb-4">
              Pourquoi <span className="gradient-text">ShareWay</span> ?
            </h2>
            <p className="text-lg text-gray-600 max-w-xl mx-auto">
              Simple, sécurisé, intelligent.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                icon: Car,
                title: 'Covoiturage',
                text: 'Partez ou proposez des trajets entre villes. Économisez et voyagez ensemble.',
                gradient: 'from-brand-purple to-indigo-500',
                delay: '0s',
              },
              {
                icon: Sparkles,
                title: 'Assistant IA',
                text: 'Recommandations et suivi intelligents pour plus de sérénité.',
                gradient: 'from-brand-accent to-orange-500',
                delay: '0.1s',
              },
              {
                icon: Users,
                title: 'Communauté',
                text: 'Conducteurs et passagers de confiance partout au Maroc.',
                gradient: 'from-brand-purple to-purple-600',
                delay: '0.2s',
              },
            ].map((item, i) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  className="group relative p-8 rounded-3xl bg-white border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-brand-purple/10 hover:-translate-y-2 hover:border-brand-light transition-all duration-300 animate-scale-in"
                  style={{ animationDelay: item.delay, animationFillMode: 'both' }}
                >
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${item.gradient} flex items-center justify-center text-white mb-6 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300 shadow-lg`}>
                    <Icon className="w-7 h-7" strokeWidth={2} />
                  </div>
                  <h3 className="text-xl font-semibold text-brand-dark mb-3">
                    {item.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                    {item.text}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA strip */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-brand-light via-white to-brand-light/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-4">
            Prêt à partir ?
          </h2>
          <p className="text-gray-600 mb-8">
            Rejoignez ShareWay en quelques clics.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-white bg-brand-purple rounded-2xl hover:scale-[1.02] hover:shadow-lg hover:shadow-brand-purple/30 transition-all duration-300 active:scale-[0.98]"
            >
              Créer un compte
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-brand-dark bg-white border-2 border-gray-200 rounded-2xl hover:border-brand-purple hover:text-brand-purple transition-all duration-300"
            >
              J'ai déjà un compte
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-sm font-semibold gradient-text">ShareWay</span>
          <p className="text-xs text-gray-400">
            Covoiturage intelligent au Maroc
          </p>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
