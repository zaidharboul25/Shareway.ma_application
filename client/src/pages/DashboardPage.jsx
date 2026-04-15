import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { searchRides, getMyRides } from '../api/rideApi'
import { createBooking } from '../api/bookingApi'
import toast from 'react-hot-toast'
import DriverView from '../components/dashboard/DriverView'
import PassengerView from '../components/dashboard/PassengerView'
import TravelerView from '../components/dashboard/TravelerView'
import CommunityView from '../components/dashboard/CommunityView'
import ChatView from '../components/dashboard/ChatView'
import CoJourneyView from '../components/dashboard/CoJourneyView'
import MyRidesView from '../components/dashboard/MyRidesView'
import CreateRideModal from '../components/dashboard/CreateRideModal'
import BookingCheckout from '../components/dashboard/BookingCheckout'
import CreateRequestModal from '../components/dashboard/CreateRequestModal'
import MapBackground from '../components/MapBackground'
import Sidebar from '../components/Sidebar'
import MobileNav from '../components/MobileNav'
import {
    Menu,
    Car,
    MessageCircle,
    User,
    MapPin,
    Star,
    ChevronRight,
    ChevronLeft,
    X,
    Plus,
    Search
} from 'lucide-react'
import { getImageUrl } from '../utils/imageHelper'

function DashboardPage({ isDarkMode, onToggleDarkMode }) {
    const { user, logout, isAuthenticated, loading } = useAuth()
    const navigate = useNavigate()
    const [activeTab, setActiveTab] = useState('home')
    const [selectedRide, setSelectedRide] = useState(null)
    const [showRideModal, setShowRideModal] = useState(false)
    const [rides, setRides] = useState([])
    const [searchLoading, setSearchLoading] = useState(false)
    const [searchParams, setSearchParams] = useState({
        departureCity: '',
        arrivalCity: ''
    })
    const [recentSearches, setRecentSearches] = useState([])
    const [myRides, setMyRides] = useState([])
    const [myRidesLoading, setMyRidesLoading] = useState(false)
    const [showCreateRideModal, setShowCreateRideModal] = useState(false)
    const [bookingRide, setBookingRide] = useState(null)
    const [showBookingModal, setShowBookingModal] = useState(false)
    const [userBookings, setUserBookings] = useState([])
    const [chatTarget, setChatTarget] = useState(null)
    const [showCreateRequestModal, setShowCreateRequestModal] = useState(false)

    useEffect(() => {
        if (!loading && !isAuthenticated) {
            navigate('/login')
        }
    }, [isAuthenticated, loading, navigate])

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    const handleRideClick = (ride) => {
        setSelectedRide(ride)
        setShowRideModal(true)
    }

    const openBooking = (ride) => {
        setBookingRide(ride)
        setShowBookingModal(true)
    }

    const handleBookingConfirmed = async ({ ride, places }) => {
        if (!ride?._id) return
        const result = await createBooking({ rideId: ride._id, seats: places || 1 })
        if (!result.success) {
            toast.error(result.error)
            return false
        }
        setUserBookings((prev) => [
            ...prev,
            { rideId: ride._id, seats: places || 1 },
        ])

        // ===== AUTOMATISATION: Ouvrir le chat avec le conducteur =====
        toast.success('Réservation confirmée ! Redirection vers le chat...')

        // Attendre un court instant pour que l'utilisateur voie le message
        setTimeout(() => {
            // Récupérer l'ID du conducteur depuis la réponse
            const driverId = result.data?.driverId || ride.driver?._id || ride.driver

            if (driverId) {
                // Ouvrir le chat avec le conducteur
                setChatTarget({
                    userId: driverId,
                    initialMessage: '',
                })
                setActiveTab('chat')
            } else {
                // Fallback: juste ouvrir l'onglet chat
                setActiveTab('chat')
            }
        }, 1500)
        // ===== FIN AUTOMATISATION =====

        // rafraîchir les trajets du conducteur si besoin
        if (user && (user.role === 'driver' || user.role === 'traveler')) {
            setMyRidesLoading(true)
            const myRidesResult = await getMyRides()
            setMyRidesLoading(false)
            if (myRidesResult.success) {
                setMyRides(myRidesResult.data)
            }
        }
        // rafraîchir la recherche pour mettre à jour les places restantes
        await handleSearch()
        return true
    }

    const openChatWithPassenger = (passengerId, initialMessage) => {
        if (!passengerId) return
        setChatTarget({
            userId: passengerId,
            initialMessage: initialMessage || '',
        })
        setActiveTab('chat')
    }

    const handleSearch = async () => {
        setSearchLoading(true)

        // Enregistrer la recherche dans l'historique (côté client)
        if (searchParams.departureCity || searchParams.arrivalCity) {
            setRecentSearches((prev) => {
                const next = [
                    {
                        departureCity: searchParams.departureCity,
                        arrivalCity: searchParams.arrivalCity
                    },
                    ...prev
                ]

                // Supprimer les doublons simples
                const unique = []
                const seen = new Set()
                for (const item of next) {
                    const key = `${item.departureCity}-${item.arrivalCity}`
                    if (!seen.has(key)) {
                        seen.add(key)
                        unique.push(item)
                    }
                }

                return unique.slice(0, 5)
            })
        }

        const result = await searchRides(searchParams)
        setSearchLoading(false)

        if (result.success) {
            setRides(result.data.data)
            if (result.data.count === 0) {
                toast.info('Aucun trajet trouvé')
            }
        } else {
            toast.error(result.error)
        }
    }

    // Load initial rides (search for passengers)
    useEffect(() => {
        handleSearch()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // Load current user's rides for dashboard (all roles)
    useEffect(() => {
        const loadMyRides = async () => {
            if (!user) return

            setMyRidesLoading(true)
            const result = await getMyRides()
            setMyRidesLoading(false)

            if (result.success) {
                setMyRides(result.data)
            } else {
                console.error(result.error)
            }
        }

        loadMyRides()
    }, [user])

    if (loading) {
        return (
            <div className="h-screen w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Chargement...</p>
                </div>
            </div>
        )
    }

    if (!user) {
        return null
    }

    return (
        <div className="relative h-screen w-screen font-sans text-slate-700 dark:text-white bg-gray-50 dark:bg-gray-900">
            {/* LAYER 0 – Fullscreen interactive map background */}
            <MapBackground selectedRide={selectedRide} isDarkMode={isDarkMode} />

            {/* Subtle overlay for readability */}
            <div className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-t from-slate-900/10 via-transparent to-white/10" />

            {/* DESKTOP / LARGE SCREENS — pointer-events-none pour laisser la carte interactive */}
            <div className="block relative z-40 h-full w-full pointer-events-none">
                {/* LAYER 1 – Floating sidebar navigation */}
                <Sidebar
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    user={user}
                    onLogout={handleLogout}
                    isDarkMode={isDarkMode}
                    onToggleDarkMode={onToggleDarkMode}
                />

                {/* LAYER 2 – Floating role-based / community panel */}
                <section className={`pointer-events-auto fixed z-40 flex flex-col overflow-hidden bg-white/95 dark:bg-gray-800/95 dark:text-white backdrop-blur-sm md:left-[320px] md:top-6 md:bottom-6 md:w-[520px] md:max-h-[90vh] md:rounded-3xl md:shadow-xl md:shadow-gray-200/50 md:dark:shadow-none md:border md:border-gray-200/50 md:dark:border-gray-700 bottom-16 md:bottom-auto md:inset-auto ${activeTab === 'home' ? 'hidden md:flex' : 'flex'} ${activeTab !== 'home' ? 'inset-x-3 top-14 rounded-t-3xl shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-200/50 dark:border-gray-700 md:inset-x-auto md:top-6' : ''}`}>
                    {/* Sur mobile : en-tête avec retour à l'accueil pour garder la carte visible */}
                    {activeTab !== 'home' && (
                        <div className="md:hidden flex items-center gap-2 border-b border-gray-100 dark:border-gray-700 px-4 py-3 bg-white/80 dark:bg-gray-800/80 shrink-0">
                            <button
                                type="button"
                                onClick={() => setActiveTab('home')}
                                className="p-2 -ml-2 rounded-xl text-slate-600 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-700 hover:text-slate-900 dark:hover:text-white transition-colors"
                                aria-label="Retour à l'accueil"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <span className="text-sm font-semibold text-slate-800 dark:text-white">
                                {activeTab === 'rides' && 'Mes trajets'}
                                {activeTab === 'chat' && 'Chat'}
                                {activeTab === 'ai' && 'Co-Journey'}
                                {activeTab === 'community' && 'Communauté'}
                            </span>
                        </div>
                    )}
                    {activeTab === 'community' ? (
                        <CommunityView />
                    ) : activeTab === 'chat' ? (
                        <ChatView chatTarget={chatTarget} />
                    ) : activeTab === 'ai' ? (
                        <CoJourneyView />
                    ) : activeTab === 'rides' ? (
                        <MyRidesView
                            user={user}
                            rides={myRides}
                            isLoading={myRidesLoading}
                            selectedRide={selectedRide}
                            onSelectRide={setSelectedRide}
                            onContactDriver={(driverId) => {
                                setChatTarget({
                                    userId: driverId,
                                    initialMessage: '',
                                })
                                setActiveTab('chat')
                            }}
                            onRefresh={async () => {
                                setMyRidesLoading(true)
                                const result = await getMyRides()
                                setMyRidesLoading(false)
                                if (result.success) setMyRides(result.data)
                            }}
                        />
                    ) : user.role === 'driver' ? (
                        <DriverView
                            user={user}
                            rides={myRides}
                            isLoading={myRidesLoading}
                            onOpenCreateRide={() => setShowCreateRideModal(true)}
                            onOpenChatWithPassenger={openChatWithPassenger}
                        />
                    ) : user.role === 'traveler' ? (
                        <TravelerView
                            user={user}
                            onOpenRequest={() => setShowCreateRequestModal(true)}
                            onNavigateToAI={() => setActiveTab('ai')}
                        />
                    ) : (
                        <PassengerView
                            searchParams={searchParams}
                            setSearchParams={setSearchParams}
                            onSearch={handleSearch}
                            searchLoading={searchLoading}
                            rides={rides}
                            selectedRide={selectedRide}
                            setSelectedRide={setSelectedRide}
                            recentSearches={recentSearches}
                            onReserve={openBooking}
                            userBookings={userBookings}
                            onOpenRequest={() => setShowCreateRequestModal(true)}
                        />
                    )}
                </section>
            </div>

            {/* MOBILE OVERLAY – Map-first with bottom sheet */}
            <div className="md:hidden relative z-20 h-full w-full pointer-events-none">
                {activeTab === 'home' && (
                    <>
                        <div className="pointer-events-auto absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-4">
                            <div className="flex items-center gap-2 rounded-2xl bg-white/80 backdrop-blur px-3 py-2 shadow-md">
                                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-purple to-indigo-600 text-white">
                                    <Car className="w-4 h-4" />
                                </div>
                                <span className="text-sm font-semibold text-slate-900">ShareWay</span>
                            </div>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="rounded-full bg-white/80 p-2 shadow-md backdrop-blur text-slate-500"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="pointer-events-auto absolute inset-x-0 bottom-20 md:bottom-0 px-4 pb-4 pt-4 transition-all duration-300">
                            <div className="mx-auto max-w-md rounded-3xl bg-white/95 dark:bg-gray-800/95 dark:text-white backdrop-blur-xl shadow-xl shadow-gray-200/50 dark:shadow-none border border-white/60 dark:border-gray-700 p-6 space-y-4">
                                <div className="mx-auto h-1.5 w-10 rounded-full bg-slate-200" />
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 dark:text-gray-400 font-semibold">
                                            Explorer
                                        </p>
                                        <h2 className="mt-1 text-base font-semibold text-slate-900 dark:text-white">
                                            Trouver un trajet
                                        </h2>
                                    </div>
                                    {user.role === 'driver' ? (
                                        <button
                                            type="button"
                                            onClick={() => setShowCreateRideModal(true)}
                                            className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#FF7A50] to-[#FF4B4B] px-3 py-1.5 text-xs font-semibold text-white shadow-md"
                                        >
                                            <Plus className="w-3.5 h-3.5" />
                                            <span>Publier</span>
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => setShowCreateRequestModal(true)}
                                            className="inline-flex items-center gap-1.5 rounded-2xl bg-brand-purple px-3 py-1.5 text-xs font-semibold text-white shadow-md"
                                        >
                                            <Plus className="w-3.5 h-3.5" />
                                            <span>Demander</span>
                                        </button>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <input
                                        type="text"
                                        placeholder="Ville de départ"
                                        value={searchParams.departureCity}
                                        onChange={(e) =>
                                            setSearchParams((prev) => ({ ...prev, departureCity: e.target.value }))
                                        }
                                        className="w-full rounded-2xl bg-gray-100 dark:bg-gray-700 border border-slate-100 dark:border-gray-700 px-3 py-2 text-xs text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-purple/40 focus:border-transparent"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Ville d'arrivée"
                                        value={searchParams.arrivalCity}
                                        onChange={(e) =>
                                            setSearchParams((prev) => ({ ...prev, arrivalCity: e.target.value }))
                                        }
                                        className="w-full rounded-2xl bg-gray-100 dark:bg-gray-700 border border-slate-100 dark:border-gray-700 px-3 py-2 text-xs text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-purple/40 focus:border-transparent"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleSearch}
                                        disabled={searchLoading}
                                        className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-purple px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-purple/90 disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {searchLoading ? (
                                            <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                        ) : (
                                            <Search className="w-3.5 h-3.5" />
                                        )}
                                        <span>Rechercher</span>
                                    </button>
                                </div>

                                <div className="max-h-52 overflow-y-auto space-y-3 pt-1">
                                    {rides.length === 0 ? (
                                        <p className="text-[11px] text-slate-500 text-center py-3">
                                            Aucun trajet trouvé pour l’instant.
                                        </p>
                                    ) : (
                                        rides.map((ride) => (
                                            <button
                                                key={ride._id}
                                                type="button"
                                                onClick={() => handleRideClick(ride)}
                                                className="w-full text-left rounded-2xl bg-slate-50/80 border border-slate-100 px-3 py-3 text-xs flex items-center justify-between gap-3"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <img
                                                        src={getImageUrl(ride.driver?.avatar)}
                                                        alt={ride.driver?.name}
                                                        className="h-9 w-9 rounded-2xl object-cover border border-white shadow-sm"
                                                        onError={(e) => { e.target.src = '/default-avatar.png' }}
                                                    />
                                                    <div>
                                                        <p className="font-semibold text-slate-900 text-xs">
                                                            {ride.driver?.name || 'Conducteur·rice'}
                                                        </p>
                                                        <p className="text-[11px] text-slate-500">
                                                            {ride.departure.city} → {ride.arrival.city}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-xs font-semibold text-brand-purple">
                                                        €{ride.price.toFixed(2)}
                                                    </p>
                                                    <p className="text-[10px] text-slate-500">
                                                        {ride.seatsAvailable} places
                                                    </p>
                                                </div>
                                            </button>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* Barre de navigation mobile – toujours visible */}
                <MobileNav activeTab={activeTab} setActiveTab={setActiveTab} />
            </div>

            {/* DESKTOP MODAL for Ride Details */}
            {showRideModal && selectedRide && (
                <div className="hidden md:flex fixed inset-0 z-[60] items-center justify-center bg-black/40 px-4">
                        <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl p-6">
                            <button
                                type="button"
                                onClick={() => setShowRideModal(false)}
                                className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            <h2 className="mb-5 text-xl font-semibold text-slate-900">
                                Détails du trajet
                            </h2>

                            <div className="mb-5 flex items-center gap-4">
                                <img
                                    src={getImageUrl(selectedRide.driver?.avatar)}
                                    alt={selectedRide.driver?.name}
                                    className="h-14 w-14 rounded-2xl object-cover border border-white shadow"
                                    onError={(e) => { e.target.src = '/default-avatar.png' }}
                                />
                                <div>
                                    <p className="text-base font-semibold text-slate-900">
                                        {selectedRide.driver?.name}
                                    </p>
                                    <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                        <span>{selectedRide.rating}</span>
                                        <span className="text-slate-400">
                                            · {selectedRide.rides}+ trajets
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3 mb-5 text-sm">
                                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                                    <span className="text-slate-500">Véhicule</span>
                                    <span className="font-medium text-slate-900">
                                        {selectedRide.vehicle} ({selectedRide.color})
                                    </span>
                                </div>
                                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                                    <span className="text-slate-500">Départ</span>
                                    <span className="font-medium text-slate-900">
                                        {selectedRide.from}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                                    <span className="text-slate-500">Arrivée</span>
                                    <span className="font-medium text-slate-900">
                                        {selectedRide.to}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                                    <span className="text-slate-500">Heure</span>
                                    <span className="font-medium text-slate-900">
                                        {selectedRide.time}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                                    <span className="text-slate-500">Places disponibles</span>
                                    <span className="font-medium text-slate-900">
                                        {selectedRide.seats} places
                                    </span>
                                </div>
                            </div>

                            {selectedRide.badge && (
                                <div className="mb-4 flex items-center justify-center">
                                    <span className="inline-flex items-center rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-600">
                                        ⚡ {selectedRide.badge}
                                    </span>
                                </div>
                            )}

                            <button className="flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-brand-purple to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:brightness-105 active:scale-[0.98] transition-all">
                                <span>Réserver</span>
                                <div className="flex items-center gap-2">
                                    <span>€{selectedRide.price.toFixed(2)}</span>
                                    <ChevronRight className="w-4 h-4" />
                                </div>
                            </button>
                        </div>
                </div>
            )}

            {/* CREATE RIDE MODAL – DRIVER */}
            {showCreateRideModal && (
                <CreateRideModal
                        isOpen={showCreateRideModal}
                        onClose={() => setShowCreateRideModal(false)}
                        onCreated={async () => {
                            if (user && (user.role === 'driver' || user.role === 'traveler')) {
                                setMyRidesLoading(true)
                                const result = await getMyRides()
                                setMyRidesLoading(false)
                                if (result.success) {
                                    setMyRides(result.data)
                                }
                            }
                        }}
                    />
            )}

            {/* BOOKING CHECKOUT MODAL */}
            {showBookingModal && bookingRide && (
                <BookingCheckout
                        ride={bookingRide}
                        onClose={() => setShowBookingModal(false)}
                        onConfirmed={async ({ ride, places, total }) => {
                            const ok = await handleBookingConfirmed({ ride, places, total })
                            if (ok) {
                                setShowBookingModal(false)
                                setSelectedRide(null)
                                // La redirection vers le chat est gérée dans handleBookingConfirmed
                            }
                        }}
                    />
            )}

            {/* CREATE REQUEST MODAL – PASSENGER / TRAVELER */}
            {showCreateRequestModal && (
                <CreateRequestModal
                        isOpen={showCreateRequestModal}
                        onClose={() => setShowCreateRequestModal(false)}
                        defaultValues={{
                            departureCity: searchParams.departureCity,
                            arrivalCity: searchParams.arrivalCity,
                        }}
                    />
            )}
        </div>
    )
}

export default DashboardPage
