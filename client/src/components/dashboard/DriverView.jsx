import { useEffect, useState } from 'react'
import { Car, CalendarClock, MapPin, Users, Wallet, MessageCircle } from 'lucide-react'
import { fetchRideRequests } from '../../api/rideRequestApi'
import { getImageUrl } from '../../utils/imageHelper'

function DriverView({
    user,
    rides = [],
    isLoading = false,
    onOpenCreateRide,
    onOpenChatWithPassenger,
}) {
    const hasRides = rides && rides.length > 0
    const [requests, setRequests] = useState([])
    const [loadingRequests, setLoadingRequests] = useState(false)

    useEffect(() => {
        const loadRequests = async () => {
            setLoadingRequests(true)
            const result = await fetchRideRequests()
            setLoadingRequests(false)
            if (result.success) {
                setRequests(result.data || [])
            }
        }

        if (user?.role === 'driver' || user?.role === 'traveler') {
            loadRequests()
        }
    }, [user])

    return (
        <>
            {/* Header */}
            <div className="px-6 pt-6 pb-5 border-b border-slate-100 flex items-center justify-between gap-4">
                <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
                        Conducteur
                    </p>
                    <h1 className="mt-1 text-xl font-semibold text-slate-900">
                        Mes trajets
                    </h1>
                    <p className="mt-1 text-[11px] text-slate-500">
                        Gérez vos trajets à venir et vos revenus en un coup d’œil.
                    </p>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 px-6 py-5 overflow-y-auto space-y-6">
                {/* Monthly earnings summary */}
                <div className="rounded-2xl bg-gradient-to-r from-brand-purple to-indigo-600 text-white p-4 flex items-center justify-between shadow-md">
                    <div>
                        <p className="text-xs text-white/80">Gains du mois</p>
                        <p className="mt-1 text-2xl font-semibold">
                            1 200 <span className="text-sm font-medium">MAD</span>
                        </p>
                        <p className="mt-1 text-[11px] text-white/80">
                            Basé sur vos trajets confirmés.
                        </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 text-xs">
                        <div className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-1">
                            <Car className="w-3.5 h-3.5" />
                            <span>{hasRides ? `${rides.length} trajets à venir` : 'Aucun trajet à venir'}</span>
                        </div>
                        <div className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-1">
                            <Wallet className="w-3.5 h-3.5" />
                            <span>Objectif mensuel : 2 000 MAD</span>
                        </div>
                    </div>
                </div>

                {/* Publish CTA */}
                <button
                    type="button"
                    onClick={onOpenCreateRide}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FF7A50] px-4 py-3 text-sm font-semibold text-white shadow-md hover:shadow-lg hover:brightness-105 active:scale-[0.98] transition-all"
                >
                    <Car className="w-4 h-4" />
                    <span>Publier un nouveau trajet</span>
                </button>

                {/* Upcoming rides list */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-slate-900">
                            Trajets à venir
                        </h2>
                        <span className="text-[11px] text-slate-400">
                            Vue conducteur
                        </span>
                    </div>

                    {isLoading ? (
                        <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-xs text-slate-500 text-center">
                            <div className="w-6 h-6 border-2 border-brand-purple border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                            <p>Chargement de vos trajets...</p>
                        </div>
                    ) : !hasRides ? (
                        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-500 text-center">
                            <p className="font-medium text-slate-700 mb-1">
                                Aucun trajet planifié pour l’instant.
                            </p>
                            <p>
                                Créez votre premier trajet pour commencer à gagner avec ShareWay.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {rides.map((ride) => {
                                const totalSeats = typeof ride.seats === 'number' ? ride.seats : ride.seatsAvailable
                                const seatsTaken = Array.isArray(ride.passengers) ? ride.passengers.length : 0
                                const seatsLeft = Math.max(0, totalSeats - seatsTaken)
                                const departureCity = ride.departure?.city
                                const arrivalCity = ride.arrival?.city
                                const departureDate = ride.departure?.date

                                return (
                                    <div
                                        key={ride._id}
                                        className="rounded-2xl bg-slate-50/80 border border-slate-100 px-4 py-3 flex flex-col gap-2 text-xs shadow-[0_4px_12px_rgba(15,23,42,0.04)]"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <div className="h-8 w-8 rounded-xl bg-brand-purple/10 flex items-center justify-center text-brand-purple">
                                                    <CalendarClock className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className="text-[11px] text-slate-500">Départ</p>
                                                    <p className="text-xs font-semibold text-slate-900">
                                                        {departureCity} → {arrivalCity}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs font-semibold text-slate-900">
                                                    {departureDate
                                                        ? new Date(departureDate).toLocaleDateString('fr-FR', {
                                                            day: 'numeric',
                                                            month: 'short',
                                                            hour: '2-digit',
                                                            minute: '2-digit',
                                                        })
                                                        : 'Date à confirmer'}
                                                </p>
                                                <p className="text-[11px] text-slate-500">
                                                    {ride.price?.toFixed
                                                        ? `${ride.price.toFixed(2)} MAD`
                                                        : `${ride.price} MAD`}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                                            <div className="flex items-center gap-1.5">
                                                <MapPin className="w-3.5 h-3.5 text-brand-purple" />
                                                <span>{departureCity}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Users className="w-3.5 h-3.5 text-slate-400" />
                                                <span>{seatsLeft} place{seatsLeft > 1 ? 's' : ''} restantes</span>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>

                {/* Passenger ride requests */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-slate-900">
                            Demandes passagers
                        </h2>
                        <span className="text-[11px] text-slate-400">
                            Reverse covoiturage
                        </span>
                    </div>

                    {loadingRequests ? (
                        <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-xs text-slate-500 text-center">
                            <div className="w-6 h-6 border-2 border-brand-purple border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                            <p>Chargement des demandes passagers...</p>
                        </div>
                    ) : requests.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-500 text-center">
                            <p className="font-medium text-slate-700 mb-1">
                                Aucune demande en attente.
                            </p>
                            <p>
                                Les demandes des passagers apparaîtront ici pour que vous puissiez
                                proposer vos trajets.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {requests.map((req) => (
                                <div
                                    key={req._id}
                                    className="rounded-2xl bg-slate-50/80 border border-slate-100 px-4 py-3 flex flex-col gap-2 text-xs shadow-[0_4px_12px_rgba(15,23,42,0.04)]"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <img
                                                src={getImageUrl(req.passenger?.avatar)}
                                                alt={req.passenger?.name || 'Passager'}
                                                className="h-8 w-8 rounded-full object-cover border border-slate-200 shadow-sm"
                                                onError={(e) => { e.target.src = '/default-avatar.png' }}
                                            />
                                            <div>
                                                <p className="text-xs font-semibold text-slate-900">
                                                    {req.passenger?.name || 'Passager ShareWay'}
                                                </p>
                                                <p className="text-[11px] text-slate-500">
                                                    {req.departure?.city} → {req.arrival?.city}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[11px] text-slate-500">
                                                {req.departure?.date
                                                    ? new Date(
                                                        req.departure.date
                                                    ).toLocaleDateString('fr-FR', {
                                                        day: 'numeric',
                                                        month: 'short',
                                                    })
                                                    : 'Date à préciser'}
                                            </p>
                                            {typeof req.proposedPrice === 'number' && (
                                                <p className="text-xs font-semibold text-brand-purple">
                                                    Budget ~ {req.proposedPrice.toFixed(0)} MAD
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-end gap-2 pt-1">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onOpenChatWithPassenger &&
                                                onOpenChatWithPassenger(
                                                    req.passenger?._id || req.passenger?.id,
                                                    `Bonjour, j'ai vu votre demande pour un trajet ${req.departure?.city} → ${req.arrival?.city}.`
                                                )
                                            }
                                            className="inline-flex items-center gap-1.5 rounded-full bg-brand-purple px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-brand-purple/90"
                                        >
                                            <MessageCircle className="w-3.5 h-3.5" />
                                            <span>Proposer mon trajet</span>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="px-6 pb-4 pt-1 border-t border-slate-100 text-[11px] text-slate-400">
                Optimisé pour votre activité de conducteur. Publiez, gérez et suivez vos trajets.
            </div>
        </>
    )
}

export default DriverView

