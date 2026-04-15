import { useState } from 'react'
import { MapPin, Wallet, CalendarClock, X } from 'lucide-react'
import { createRideRequest } from '../../api/rideRequestApi'

function CreateRequestModal({ isOpen, onClose, defaultValues = {}, onCreated }) {
    const [form, setForm] = useState({
        departureCity: defaultValues.departureCity || '',
        arrivalCity: defaultValues.arrivalCity || '',
        departureDate: defaultValues.departureDate || '',
        proposedPrice: defaultValues.proposedPrice || '',
    })
    const [loading, setLoading] = useState(false)

    if (!isOpen) return null

    const handleChange = (field) => (e) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!form.departureCity || !form.arrivalCity || !form.departureDate) return
        setLoading(true)
        const result = await createRideRequest({
            departureCity: form.departureCity,
            arrivalCity: form.arrivalCity,
            departureDate: form.departureDate,
            proposedPrice: form.proposedPrice ? Number(form.proposedPrice) : undefined,
        })
        setLoading(false)
        if (result.success) {
            if (onCreated) onCreated(result.data)
            onClose()
        }
    }

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm px-4">
            <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-100 p-5 space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
                            Demande de trajet
                        </p>
                        <h2 className="mt-1 text-lg font-semibold text-slate-900">
                            Demander un covoiturage
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3 text-xs">
                    <div className="space-y-1">
                        <label className="text-[11px] text-slate-500">Ville de départ</label>
                        <div className="flex items-center gap-2 rounded-2xl bg-slate-50 border border-slate-200 px-3 py-2">
                            <MapPin className="w-3.5 h-3.5 text-brand-purple" />
                            <input
                                type="text"
                                value={form.departureCity}
                                onChange={handleChange('departureCity')}
                                placeholder="Casablanca..."
                                className="flex-1 bg-transparent text-xs text-slate-800 placeholder:text-slate-400 outline-none"
                            />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[11px] text-slate-500">Ville d’arrivée</label>
                        <div className="flex items-center gap-2 rounded-2xl bg-slate-50 border border-slate-200 px-3 py-2">
                            <MapPin className="w-3.5 h-3.5 text-brand-purple" />
                            <input
                                type="text"
                                value={form.arrivalCity}
                                onChange={handleChange('arrivalCity')}
                                placeholder="Tanger..."
                                className="flex-1 bg-transparent text-xs text-slate-800 placeholder:text-slate-400 outline-none"
                            />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[11px] text-slate-500">Date souhaitée</label>
                        <div className="flex items-center gap-2 rounded-2xl bg-slate-50 border border-slate-200 px-3 py-2">
                            <CalendarClock className="w-3.5 h-3.5 text-brand-purple" />
                            <input
                                type="date"
                                value={form.departureDate}
                                onChange={handleChange('departureDate')}
                                className="flex-1 bg-transparent text-xs text-slate-800 outline-none"
                            />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[11px] text-slate-500">Budget souhaité (MAD)</label>
                        <div className="flex items-center gap-2 rounded-2xl bg-slate-50 border border-slate-200 px-3 py-2">
                            <Wallet className="w-3.5 h-3.5 text-brand-purple" />
                            <input
                                type="number"
                                min="0"
                                value={form.proposedPrice}
                                onChange={handleChange('proposedPrice')}
                                placeholder="Ex : 100"
                                className="flex-1 bg-transparent text-xs text-slate-800 placeholder:text-slate-400 outline-none"
                            />
                        </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between gap-2">
                        <p className="text-[11px] text-slate-400">
                            Votre demande sera visible par les conducteurs de la communauté.
                        </p>
                        <button
                            type="submit"
                            disabled={
                                loading ||
                                !form.departureCity ||
                                !form.arrivalCity ||
                                !form.departureDate
                            }
                            className="inline-flex items-center gap-2 rounded-2xl bg-brand-purple px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-brand-purple/90 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading && (
                                <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            )}
                            <span>Publier la demande</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default CreateRequestModal

