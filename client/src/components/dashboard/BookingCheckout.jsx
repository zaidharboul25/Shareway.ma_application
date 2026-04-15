import { useState, useMemo } from 'react'
import { MapPin, CalendarClock, User, CreditCard, Wallet, Apple, X } from 'lucide-react'
import { getImageUrl } from '../../utils/imageHelper'

function BookingCheckout({ ride, onClose, onConfirmed }) {
    const [places, setPlaces] = useState(1)
    const [method, setMethod] = useState('card') // 'card' | 'cash' | 'apple'

    if (!ride) return null

    const pricePerSeat = typeof ride.price === 'number' ? ride.price : 0
    const serviceFee = 10

    const total = useMemo(() => {
        return pricePerSeat * places + serviceFee
    }, [pricePerSeat, places])

    const incrementPlaces = () => setPlaces((p) => Math.min(4, p + 1))
    const decrementPlaces = () => setPlaces((p) => Math.max(1, p - 1))

    const handleConfirm = (e) => {
        e.preventDefault()
        if (onConfirmed) {
            onConfirmed({ ride, places, method, total })
        }
    }

    const departureCity = ride?.departure?.city ?? 'Ville de départ'
    const arrivalCity = ride?.arrival?.city ?? 'Ville d’arrivée'
    const departureLabel = ride?.departure?.date
        ? new Date(ride.departure.date).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
        })
        : 'Date à confirmer'

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xl px-4">
            <div className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-gray-800 shadow-xl shadow-gray-200/50 dark:shadow-none border border-white/60 dark:border-gray-700 overflow-hidden">
                {/* Header */}
                <div className="px-6 pt-5 pb-3 border-b border-slate-100 flex items-center justify-between gap-3">
                    <div>
                        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
                            Réservation
                        </p>
                        <h1 className="mt-1 text-xl font-semibold text-slate-900">
                            Détails & paiement
                        </h1>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleConfirm} className="px-6 py-4 space-y-4">
                    {/* Récap trajet */}
                    <section className="rounded-2xl bg-slate-50/80 border border-slate-100 p-3 text-xs space-y-2">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <div className="h-8 w-8 rounded-xl bg-brand-purple/10 flex items-center justify-center text-brand-purple">
                                    <MapPin className="w-4 h-4" />
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-900">
                                        {departureCity} → {arrivalCity}
                                    </p>
                                    <p className="text-[11px] text-slate-500">{departureLabel}</p>
                                </div>
                            </div>
                            <div className="text-right flex flex-col items-end">
                                <p className="text-[11px] text-slate-500">Conducteur</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <img
                                        src={getImageUrl(ride?.driver?.avatar)}
                                        alt={ride?.driver?.name}
                                        className="h-6 w-6 rounded-full object-cover border border-slate-200"
                                        onError={(e) => { e.target.src = '/default-avatar.png' }}
                                    />
                                    <p className="text-xs font-semibold text-slate-900">
                                        {ride?.driver?.name || 'Conducteur·rice ShareWay'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Prix & nombre de places */}
                    <section className="rounded-2xl bg-white border border-slate-100 p-3 text-xs space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-slate-600">Prix par place</span>
                            <span className="font-semibold text-slate-900">
                                {pricePerSeat.toFixed(2)} MAD
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-slate-600">Nombre de places</span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={decrementPlaces}
                                    className="h-7 w-7 rounded-full bg-slate-50 text-slate-600 flex items-center justify-center text-sm border border-slate-200 hover:bg-slate-100"
                                >
                                    -
                                </button>
                                <span className="text-xs font-semibold text-slate-900">
                                    {places} place{places > 1 ? 's' : ''}
                                </span>
                                <button
                                    type="button"
                                    onClick={incrementPlaces}
                                    className="h-7 w-7 rounded-full bg-slate-50 text-slate-600 flex items-center justify-center text-sm border border-slate-200 hover:bg-slate-100"
                                >
                                    +
                                </button>
                            </div>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-slate-600">Frais de service</span>
                            <span className="font-semibold text-slate-900">
                                {serviceFee.toFixed(2)} MAD
                            </span>
                        </div>
                        <div className="border-t border-slate-100 pt-2 flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-slate-700">
                                Total à payer
                            </span>
                            <span className="text-sm font-bold text-brand-purple">
                                {total.toFixed(2)} MAD
                            </span>
                        </div>
                    </section>

                    {/* Méthodes de paiement */}
                    <section className="rounded-2xl bg-slate-50/60 border border-slate-100 p-3 text-xs space-y-3">
                        <p className="text-[11px] font-semibold text-slate-600">
                            Méthode de paiement
                        </p>
                        <div className="flex gap-2 text-[11px]">
                            <button
                                type="button"
                                onClick={() => setMethod('card')}
                                className={`flex-1 flex items-center justify-center gap-1.5 rounded-full border px-2 py-1.5 ${method === 'card'
                                    ? 'bg-brand-purple text-white border-brand-purple'
                                    : 'bg-white text-slate-600 border-slate-200 hover:border-brand-purple/40'
                                    }`}
                            >
                                <CreditCard className="w-3.5 h-3.5" />
                                <span>Carte bancaire</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setMethod('cash')}
                                className={`flex-1 flex items-center justify-center gap-1.5 rounded-full border px-2 py-1.5 ${method === 'cash'
                                    ? 'bg-emerald-500 text-white border-emerald-500'
                                    : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
                                    }`}
                            >
                                <Wallet className="w-3.5 h-3.5" />
                                <span>Cash à bord</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setMethod('apple')}
                                className={`flex-1 flex items-center justify-center gap-1.5 rounded-full border px-2 py-1.5 ${method === 'apple'
                                    ? 'bg-black text-white border-black'
                                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                                    }`}
                            >
                                <Apple className="w-3.5 h-3.5" />
                                <span>Apple Pay</span>
                            </button>
                        </div>

                        {/* Formulaire factice pour la carte */}
                        {method === 'card' && (
                            <div className="space-y-2 mt-2">
                                <div className="flex flex-col gap-1">
                                    <label className="text-[11px] text-slate-500">
                                        Numéro de carte (factice)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="4242 4242 4242 4242"
                                        className="w-full rounded-xl border border-slate-200 dark:border-gray-600 px-3 py-1.5 text-xs text-slate-700 dark:text-white bg-gray-100 dark:bg-gray-700 focus:outline-none focus:ring-1 focus:ring-brand-purple/50 focus:border-brand-purple/50"
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <div className="flex-1 flex flex-col gap-1">
                                        <label className="text-[11px] text-slate-500">Expiration</label>
                                        <input
                                            type="text"
                                            placeholder="12/28"
                                            className="w-full rounded-xl border border-slate-200 dark:border-gray-600 px-3 py-1.5 text-xs text-slate-700 dark:text-white bg-gray-100 dark:bg-gray-700 focus:outline-none focus:ring-1 focus:ring-brand-purple/50 focus:border-brand-purple/50"
                                        />
                                    </div>
                                    <div className="w-20 flex flex-col gap-1">
                                        <label className="text-[11px] text-slate-500">CVC</label>
                                        <input
                                            type="text"
                                            placeholder="123"
                                            className="w-full rounded-xl border border-slate-200 dark:border-gray-600 px-3 py-1.5 text-xs text-slate-700 dark:text-white bg-gray-100 dark:bg-gray-700 focus:outline-none focus:ring-1 focus:ring-brand-purple/50 focus:border-brand-purple/50"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </section>

                    {/* Confirm button */}
                    <div className="pt-2 pb-1 flex items-center justify-between gap-3">
                        <p className="text-[11px] text-slate-400">
                            Aucun paiement réel n’est effectué dans cette démo.
                        </p>
                        <button
                            type="submit"
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-emerald-600 active:scale-[0.97] transition-all"
                        >
                            <span>Confirmer et payer</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default BookingCheckout

