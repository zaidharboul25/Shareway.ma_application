import { useState } from 'react'
import { MapPin, CalendarClock, Users, DollarSign, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { createRide } from '../../api/rideApi'

function CreateRideModal({ isOpen, onClose, onCreated }) {
    const [form, setForm] = useState({
        departureCity: '',
        arrivalCity: '',
        dateTime: '',
        price: '',
        seats: 1,
    })
    const [submitting, setSubmitting] = useState(false)

    if (!isOpen) return null

    const updateField = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }))
    }

    const incrementSeats = () => {
        setForm((prev) => ({ ...prev, seats: Math.min(8, prev.seats + 1) }))
    }

    const decrementSeats = () => {
        setForm((prev) => ({ ...prev, seats: Math.max(1, prev.seats - 1) }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!form.departureCity || !form.arrivalCity) {
            toast.error("Veuillez renseigner les villes de départ et d'arrivée")
            return
        }

        if (form.departureCity === form.arrivalCity) {
            toast.error('Les villes de départ et d’arrivée doivent être différentes')
            return
        }

        if (!form.dateTime) {
            toast.error('Veuillez sélectionner la date et l’heure de départ')
            return
        }

        if (!form.price || Number(form.price) <= 0) {
            toast.error('Veuillez saisir un prix par place valide')
            return
        }

        const departureDate = new Date(form.dateTime)
        if (departureDate <= new Date()) {
            toast.error('La date de départ doit être dans le futur')
            return
        }

        setSubmitting(true)

        const payload = {
            departure: {
                city: form.departureCity.trim(),
                date: departureDate,
                address: '',
            },
            arrival: {
                city: form.arrivalCity.trim(),
                address: '',
            },
            price: Number(form.price),
            seats: form.seats,
            preferences: {
                smoking: false,
                pets: false,
                music: true,
            },
        }

        const result = await createRide(payload)

        setSubmitting(false)

        if (!result.success) {
            toast.error(result.error)
            return
        }

        toast.success('Trajet publié avec succès !')
        if (onCreated) {
            onCreated(result.data)
        }
        onClose()
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xl px-4">
            <div className="relative w-full max-w-xl rounded-3xl bg-white shadow-2xl border border-white/60 overflow-hidden">
                {/* Header */}
                <div className="px-6 pt-5 pb-3 border-b border-slate-100 flex items-center justify-between gap-3">
                    <div>
                        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
                            Nouveau trajet
                        </p>
                        <h2 className="mt-1 text-xl font-semibold text-slate-900">
                            Publier un trajet ShareWay
                        </h2>
                        <p className="mt-1 text-[11px] text-slate-500">
                            Définissez votre itinéraire, la date et le prix par place.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Form content */}
                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
                    {/* Section 1 – Itinéraire */}
                    <div className="space-y-3">
                        <p className="text-xs font-semibold text-slate-500 flex items-center gap-2">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-purple text-white text-[11px]">
                                1
                            </span>
                            Itinéraire
                        </p>
                        <div className="grid grid-cols-1 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                    Ville de départ
                                </label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-purple" />
                                    <input
                                        type="text"
                                        value={form.departureCity}
                                        onChange={(e) => updateField('departureCity', e.target.value)}
                                        placeholder="Ex : Casablanca"
                                        className="w-full rounded-2xl bg-slate-50/80 border border-slate-200 pl-9 pr-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-purple/40 focus:border-transparent"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                    Ville d’arrivée
                                </label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-500" />
                                    <input
                                        type="text"
                                        value={form.arrivalCity}
                                        onChange={(e) => updateField('arrivalCity', e.target.value)}
                                        placeholder="Ex : Rabat"
                                        className="w-full rounded-2xl bg-slate-50/80 border border-slate-200 pl-9 pr-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-purple/40 focus:border-transparent"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section 2 – Date & Heure */}
                    <div className="space-y-3">
                        <p className="text-xs font-semibold text-slate-500 flex items-center gap-2">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-purple text-white text-[11px]">
                                2
                            </span>
                            Date & heure
                        </p>
                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                Date et heure de départ
                            </label>
                            <div className="relative">
                                <CalendarClock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-purple" />
                                <input
                                    type="datetime-local"
                                    value={form.dateTime}
                                    onChange={(e) => updateField('dateTime', e.target.value)}
                                    className="w-full rounded-2xl bg-slate-50/80 border border-slate-200 pl-9 pr-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-purple/40 focus:border-transparent"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section 3 – Détails */}
                    <div className="space-y-3">
                        <p className="text-xs font-semibold text-slate-500 flex items-center gap-2">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-purple text-white text-[11px]">
                                3
                            </span>
                            Détails du trajet
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                    Prix par place (MAD)
                                </label>
                                <div className="relative">
                                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                                    <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={form.price}
                                        onChange={(e) => updateField('price', e.target.value)}
                                        placeholder="Ex : 80"
                                        className="w-full rounded-2xl bg-slate-50/80 border border-slate-200 pl-9 pr-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-purple/40 focus:border-transparent"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                    Nombre de places
                                </label>
                                <div className="flex items-center rounded-2xl bg-slate-50/80 border border-slate-200 px-2 py-1.5">
                                    <button
                                        type="button"
                                        onClick={decrementSeats}
                                        className="h-7 w-7 rounded-full bg-white text-slate-600 flex items-center justify-center text-sm shadow-sm hover:bg-slate-50"
                                    >
                                        -
                                    </button>
                                    <div className="flex-1 flex items-center justify-center gap-1 text-sm text-slate-800">
                                        <Users className="w-4 h-4 text-brand-purple" />
                                        <span>{form.seats} place{form.seats > 1 ? 's' : ''}</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={incrementSeats}
                                        className="h-7 w-7 rounded-full bg-white text-slate-600 flex items-center justify-center text-sm shadow-sm hover:bg-slate-50"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2.5 text-sm rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm rounded-xl bg-[#5B60EE] text-white font-semibold shadow-md hover:shadow-lg hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {submitting ? (
                                <>
                                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                    <span>Publication...</span>
                                </>
                            ) : (
                                <span>Publier le trajet</span>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default CreateRideModal

