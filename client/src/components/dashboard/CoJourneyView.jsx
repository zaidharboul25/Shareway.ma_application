import { useState, useEffect } from 'react'
import {
    Sparkles, MapPin, Calendar, Wallet, Tag, ChevronRight,
    Shield, AlertTriangle, Coffee, BookOpen, Map, Save,
    WifiOff, Loader2, CheckCircle2, Clock, Utensils,
    Sun, Moon, Sunset, ArrowLeft, Trash2, Download,
} from 'lucide-react'
import { generateTrip, saveOffline, getOfflineTrips, removeOfflineTrip } from '../../api/aiApi'

// ===== Villes avec autocomplétion =====
const CITIES = [
    'Marrakech', 'Fès', 'Casablanca', 'Rabat', 'Tanger',
    'Agadir', 'Chefchaouen', 'Essaouira', 'Ouarzazate', 'Meknès',
]

const INTERESTS = [
    { id: 'histoire', label: 'Histoire', emoji: '🏛️' },
    { id: 'nature', label: 'Nature', emoji: '🌿' },
    { id: 'souks', label: 'Souks', emoji: '🛍️' },
    { id: 'food', label: 'Gastronomie', emoji: '🍽️' },
    { id: 'aventure', label: 'Aventure', emoji: '🏔️' },
    { id: 'art', label: 'Art & Culture', emoji: '🎨' },
    { id: 'plage', label: 'Plage', emoji: '🏖️' },
    { id: 'photo', label: 'Photographie', emoji: '📸' },
]

const BUDGETS = [
    { id: 'eco', label: 'Éco', emoji: '🎒', desc: '100-200 MAD/nuit', color: 'emerald' },
    { id: 'comfort', label: 'Confort', emoji: '🧳', desc: '400-800 MAD/nuit', color: 'blue' },
    { id: 'luxury', label: 'Luxe', emoji: '💎', desc: '1500+ MAD/nuit', color: 'amber' },
]

const SEVERITY_CONFIG = {
    high: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', badge: 'bg-red-500', label: 'Danger' },
    medium: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', badge: 'bg-amber-500', label: 'Attention' },
    low: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', badge: 'bg-blue-500', label: 'Info' },
}

function CoJourneyView() {
    const [step, setStep] = useState('form') // 'form' | 'loading' | 'results' | 'offline'
    const [resultTab, setResultTab] = useState('itinerary') // 'itinerary' | 'security' | 'tips'

    // Form State
    const [city, setCity] = useState('')
    const [citySearch, setCitySearch] = useState('')
    const [showCitySuggestions, setShowCitySuggestions] = useState(false)
    const [duration, setDuration] = useState(3)
    const [budget, setBudget] = useState('comfort')
    const [interests, setInterests] = useState([])

    // Result State
    const [tripData, setTripData] = useState(null)
    const [error, setError] = useState(null)
    const [savedOffline, setSavedOffline] = useState(false)

    // Offline State
    const [offlineTrips, setOfflineTrips] = useState([])
    const [viewingOfflineTrip, setViewingOfflineTrip] = useState(null)

    const filteredCities = CITIES.filter((c) =>
        c.toLowerCase().includes(citySearch.toLowerCase()) && citySearch.length > 0
    )

    const toggleInterest = (id) => {
        setInterests((prev) =>
            prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
        )
    }

    const handleGenerate = async () => {
        if (!city) return
        setStep('loading')
        setError(null)
        setSavedOffline(false)

        try {
            const result = await generateTrip({
                city,
                duration,
                budget,
                interests: interests.map((id) => INTERESTS.find((i) => i.id === id)?.label || id),
            })

            if (result.success) {
                setTripData(result.data)
                setStep('results')
            } else {
                throw new Error(result.error || 'Erreur inconnue')
            }
        } catch (err) {
            setError(err.message)
            setStep('form')
        }
    }

    const handleSaveOffline = () => {
        if (tripData) {
            saveOffline(tripData)
            setSavedOffline(true)
        }
    }

    const loadOfflineTrips = () => {
        setOfflineTrips(getOfflineTrips())
        setStep('offline')
    }

    const handleDeleteOfflineTrip = (index) => {
        removeOfflineTrip(index)
        setOfflineTrips(getOfflineTrips())
    }

    const viewOfflineTrip = (trip) => {
        setTripData(trip)
        setViewingOfflineTrip(trip)
        setStep('results')
    }

    // ==========================================
    // UI : ÉTAPE 1 — FORMULAIRE INTELLIGENT
    // ==========================================
    if (step === 'form') {
        return (
            <div className="h-full flex flex-col">
                {/* Header */}
                <div className="px-5 py-4 border-b border-slate-100">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="h-9 w-9 rounded-2xl bg-gradient-to-br from-brand-purple via-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-lg">
                                <Sparkles className="w-4.5 h-4.5" />
                            </div>
                            <div>
                                <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
                                    Générateur d'Expérience
                                </p>
                                <h1 className="text-lg font-bold text-slate-900">Co‑Journey IA</h1>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={loadOfflineTrips}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
                        >
                            <WifiOff className="w-3 h-3" />
                            Hors ligne
                        </button>
                    </div>
                </div>

                {/* Form scrollable */}
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
                    {/* Erreur */}
                    {error && (
                        <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-[11px] text-red-700 flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                    )}

                    {/* 🏙️ Destination */}
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-brand-purple" />
                            Destination
                        </label>
                        <div className="relative">
                            <input
                                type="text"
                                value={citySearch || city}
                                onChange={(e) => {
                                    setCitySearch(e.target.value)
                                    setCity('')
                                    setShowCitySuggestions(true)
                                }}
                                onFocus={() => setShowCitySuggestions(true)}
                                onBlur={() => setTimeout(() => setShowCitySuggestions(false), 200)}
                                placeholder="Tapez une ville..."
                                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-purple/30 focus:border-brand-purple transition-all"
                            />
                            {showCitySuggestions && filteredCities.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-lg border border-slate-200 z-50 overflow-hidden">
                                    {filteredCities.map((c) => (
                                        <button
                                            key={c}
                                            type="button"
                                            onMouseDown={(e) => e.preventDefault()}
                                            onClick={() => {
                                                setCity(c)
                                                setCitySearch(c)
                                                setShowCitySuggestions(false)
                                            }}
                                            className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-brand-purple/5 hover:text-brand-purple transition-colors flex items-center gap-2"
                                        >
                                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                            {c}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 📅 Durée — Slider */}
                    <div className="space-y-2">
                        <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-brand-purple" />
                            Durée — <span className="text-brand-purple">{duration} jour{duration > 1 ? 's' : ''}</span>
                        </label>
                        <input
                            type="range"
                            min="1"
                            max="15"
                            value={duration}
                            onChange={(e) => setDuration(Number(e.target.value))}
                            className="w-full h-2 rounded-full appearance-none cursor-pointer"
                            style={{
                                background: `linear-gradient(to right, #5B60EE ${(duration / 15) * 100}%, #e2e8f0 ${(duration / 15) * 100}%)`
                            }}
                        />
                        <div className="flex justify-between text-[9px] text-slate-400 px-1">
                            <span>1 jour</span>
                            <span>1 semaine</span>
                            <span>15 jours</span>
                        </div>
                    </div>

                    {/* 💰 Budget — Cartes */}
                    <div className="space-y-2">
                        <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                            <Wallet className="w-3.5 h-3.5 text-brand-purple" />
                            Budget
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            {BUDGETS.map((b) => (
                                <button
                                    key={b.id}
                                    type="button"
                                    onClick={() => setBudget(b.id)}
                                    className={`rounded-xl p-3 text-center transition-all duration-200 border-2 ${budget === b.id
                                            ? 'border-brand-purple bg-brand-purple/5 shadow-md scale-[1.02]'
                                            : 'border-slate-200 bg-white hover:border-slate-300'
                                        }`}
                                >
                                    <span className="text-2xl block mb-1">{b.emoji}</span>
                                    <span className="text-[11px] font-bold text-slate-900 block">{b.label}</span>
                                    <span className="text-[9px] text-slate-500 block mt-0.5">{b.desc}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* 🏷️ Centres d'intérêt — Tags */}
                    <div className="space-y-2">
                        <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                            <Tag className="w-3.5 h-3.5 text-brand-purple" />
                            Centres d'intérêt
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {INTERESTS.map((interest) => (
                                <button
                                    key={interest.id}
                                    type="button"
                                    onClick={() => toggleInterest(interest.id)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all duration-200 ${interests.includes(interest.id)
                                            ? 'bg-brand-purple text-white shadow-sm'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                >
                                    <span>{interest.emoji}</span>
                                    {interest.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* CTA Button */}
                <div className="px-5 py-4 border-t border-slate-100 bg-white/90">
                    <button
                        type="button"
                        onClick={handleGenerate}
                        disabled={!city}
                        className={`w-full py-3 rounded-2xl text-sm font-bold transition-all duration-300 flex items-center justify-center gap-2 ${city
                                ? 'bg-gradient-to-r from-brand-purple via-purple-600 to-indigo-600 text-white shadow-lg hover:shadow-xl active:scale-[0.98]'
                                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                    >
                        <Sparkles className="w-4 h-4" />
                        Générer mon voyage IA
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        )
    }

    // ==========================================
    // UI : LOADING — Animation magique
    // ==========================================
    if (step === 'loading') {
        return (
            <div className="h-full flex flex-col items-center justify-center gap-6 px-8">
                <div className="relative">
                    <div className="h-20 w-20 rounded-3xl bg-gradient-to-br from-brand-purple via-purple-600 to-indigo-600 flex items-center justify-center shadow-2xl animate-pulse">
                        <Sparkles className="w-10 h-10 text-white animate-spin" style={{ animationDuration: '3s' }} />
                    </div>
                    <div className="absolute -inset-4 rounded-[2rem] border-2 border-brand-purple/20 animate-ping" style={{ animationDuration: '2s' }} />
                </div>
                <div className="text-center space-y-2">
                    <h2 className="text-lg font-bold text-slate-900">L'IA prépare votre voyage...</h2>
                    <p className="text-[12px] text-slate-500 max-w-[250px]">
                        Analyse des activités, restaurants, alertes de sécurité et conseils culturels pour <strong>{city}</strong>
                    </p>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-brand-purple font-medium">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Génération en cours...
                </div>
            </div>
        )
    }

    // ==========================================
    // UI : MODE HORS LIGNE
    // ==========================================
    if (step === 'offline') {
        return (
            <div className="h-full flex flex-col">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
                    <button type="button" onClick={() => setStep('form')} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                        <ArrowLeft className="w-4 h-4 text-slate-600" />
                    </button>
                    <div>
                        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
                            Mode Hors Ligne
                        </p>
                        <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <WifiOff className="w-4 h-4 text-amber-500" />
                            Mes Voyages Sauvegardés
                        </h1>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
                    {offlineTrips.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
                            <div className="h-16 w-16 rounded-2xl bg-slate-100 flex items-center justify-center">
                                <Download className="w-8 h-8 text-slate-400" />
                            </div>
                            <p className="text-sm font-semibold text-slate-700">Aucun voyage sauvegardé</p>
                            <p className="text-[11px] text-slate-500 max-w-[200px]">
                                Générez un voyage et cliquez sur "Sauvegarder" pour le consulter hors ligne.
                            </p>
                        </div>
                    ) : (
                        offlineTrips.map((trip, i) => (
                            <div
                                key={i}
                                className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                                onClick={() => viewOfflineTrip(trip)}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-900">{trip.trip_name}</h3>
                                        <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                            <MapPin className="w-3 h-3" />{trip.city} · {trip.duration} jour{trip.duration > 1 ? 's' : ''}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); handleDeleteOfflineTrip(i) }}
                                        className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                                <p className="text-[10px] text-slate-400">
                                    Sauvegardé le {new Date(trip.savedAt).toLocaleDateString('fr-FR')}
                                </p>
                            </div>
                        ))
                    )}
                </div>
            </div>
        )
    }

    // ==========================================
    // UI : ÉTAPE 2 — RÉSULTATS
    // ==========================================
    if (step === 'results' && tripData) {
        return (
            <div className="h-full flex flex-col">
                {/* Header résultat */}
                <div className="px-5 py-4 border-b border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                        <button
                            type="button"
                            onClick={() => {
                                setStep('form')
                                setViewingOfflineTrip(null)
                            }}
                            className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4 text-slate-600" />
                        </button>
                        {!viewingOfflineTrip && (
                            <button
                                type="button"
                                onClick={handleSaveOffline}
                                disabled={savedOffline}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-semibold transition-all ${savedOffline
                                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                        : 'bg-brand-purple text-white hover:bg-brand-purple/90 active:scale-[0.97]'
                                    }`}
                            >
                                {savedOffline ? (
                                    <><CheckCircle2 className="w-3 h-3" /> Sauvegardé !</>
                                ) : (
                                    <><Save className="w-3 h-3" /> Sauvegarder (Hors ligne)</>
                                )}
                            </button>
                        )}
                    </div>
                    <h1 className="text-lg font-bold text-slate-900">{tripData.trip_name}</h1>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                        {tripData.total_estimated_budget}
                    </p>

                    {/* Onglets */}
                    <div className="flex gap-1 mt-3">
                        {[
                            { id: 'itinerary', icon: BookOpen, label: 'Itinéraire' },
                            { id: 'security', icon: Shield, label: 'Sécurité' },
                            { id: 'tips', icon: Coffee, label: 'Conseils' },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setResultTab(tab.id)}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-semibold transition-all ${resultTab === tab.id
                                        ? 'bg-brand-purple text-white shadow-sm'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                            >
                                <tab.icon className="w-3 h-3" />
                                {tab.label}
                                {tab.id === 'security' && tripData.scam_alerts?.length > 0 && (
                                    <span className="ml-0.5 bg-red-500 text-white text-[8px] rounded-full w-4 h-4 flex items-center justify-center">
                                        {tripData.scam_alerts.length}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Contenu scrollable */}
                <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">

                    {/* ===== ONGLET ITINÉRAIRE ===== */}
                    {resultTab === 'itinerary' && tripData.itinerary?.map((day) => (
                        <div key={day.day} className="space-y-2">
                            <div className="flex items-center gap-2 px-1">
                                <div className="h-6 w-6 rounded-lg bg-brand-purple flex items-center justify-center text-white text-[10px] font-bold shadow-sm">
                                    {day.day}
                                </div>
                                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                                    Jour {day.day}
                                </h3>
                            </div>

                            {/* Timeline verticale */}
                            <div className="ml-3 border-l-2 border-brand-purple/20 pl-4 space-y-3">
                                {/* Matin */}
                                {day.morning && (
                                    <div className="rounded-xl bg-amber-50/60 border border-amber-200/50 p-3 relative">
                                        <div className="absolute -left-[1.35rem] top-4 w-2.5 h-2.5 rounded-full bg-amber-400 border-2 border-white shadow" />
                                        <div className="flex items-center gap-1.5 mb-1">
                                            <Sun className="w-3 h-3 text-amber-500" />
                                            <span className="text-[10px] font-bold text-amber-700 uppercase">Matin</span>
                                        </div>
                                        <h4 className="text-[12px] font-bold text-slate-900">{day.morning.activity}</h4>
                                        {day.morning.description && (
                                            <p className="text-[10px] text-slate-600 mt-0.5">{day.morning.description}</p>
                                        )}
                                        {day.morning.price_range && (
                                            <span className="inline-block mt-1.5 text-[9px] font-semibold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                                                💰 {day.morning.price_range}
                                            </span>
                                        )}
                                    </div>
                                )}

                                {/* Déjeuner */}
                                {day.lunch && (
                                    <div className="rounded-xl bg-emerald-50/60 border border-emerald-200/50 p-3 relative">
                                        <div className="absolute -left-[1.35rem] top-4 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-white shadow" />
                                        <div className="flex items-center gap-1.5 mb-1">
                                            <Utensils className="w-3 h-3 text-emerald-500" />
                                            <span className="text-[10px] font-bold text-emerald-700 uppercase">Déjeuner</span>
                                        </div>
                                        <h4 className="text-[12px] font-bold text-slate-900">{day.lunch.suggestion}</h4>
                                        {day.lunch.price && (
                                            <span className="inline-block mt-1.5 text-[9px] font-semibold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                                                💰 {day.lunch.price}
                                            </span>
                                        )}
                                    </div>
                                )}

                                {/* Après-midi */}
                                {day.afternoon && (
                                    <div className="rounded-xl bg-blue-50/60 border border-blue-200/50 p-3 relative">
                                        <div className="absolute -left-[1.35rem] top-4 w-2.5 h-2.5 rounded-full bg-blue-400 border-2 border-white shadow" />
                                        <div className="flex items-center gap-1.5 mb-1">
                                            <Sunset className="w-3 h-3 text-blue-500" />
                                            <span className="text-[10px] font-bold text-blue-700 uppercase">Après-midi</span>
                                        </div>
                                        <h4 className="text-[12px] font-bold text-slate-900">{day.afternoon.activity}</h4>
                                        {day.afternoon.description && (
                                            <p className="text-[10px] text-slate-600 mt-0.5">{day.afternoon.description}</p>
                                        )}
                                        {day.afternoon.price_range && (
                                            <span className="inline-block mt-1.5 text-[9px] font-semibold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                                                💰 {day.afternoon.price_range}
                                            </span>
                                        )}
                                    </div>
                                )}

                                {/* Soirée */}
                                {day.evening && (
                                    <div className="rounded-xl bg-purple-50/60 border border-purple-200/50 p-3 relative">
                                        <div className="absolute -left-[1.35rem] top-4 w-2.5 h-2.5 rounded-full bg-purple-400 border-2 border-white shadow" />
                                        <div className="flex items-center gap-1.5 mb-1">
                                            <Moon className="w-3 h-3 text-purple-500" />
                                            <span className="text-[10px] font-bold text-purple-700 uppercase">Soirée</span>
                                        </div>
                                        <h4 className="text-[12px] font-bold text-slate-900">{day.evening.activity}</h4>
                                        {day.evening.description && (
                                            <p className="text-[10px] text-slate-600 mt-0.5">{day.evening.description}</p>
                                        )}
                                        {day.evening.price_range && (
                                            <span className="inline-block mt-1.5 text-[9px] font-semibold bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                                                💰 {day.evening.price_range}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {/* ===== ONGLET SÉCURITÉ & ARNAQUES ===== */}
                    {resultTab === 'security' && (
                        <div className="space-y-3">
                            <div className="rounded-xl bg-red-50 border border-red-200 p-3 flex items-start gap-2">
                                <Shield className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                                <div>
                                    <h3 className="text-xs font-bold text-red-800">Protection Anti-Arnaque</h3>
                                    <p className="text-[10px] text-red-600 mt-0.5">
                                        {tripData.scam_alerts?.length || 0} alerte{(tripData.scam_alerts?.length || 0) > 1 ? 's' : ''} identifiée{(tripData.scam_alerts?.length || 0) > 1 ? 's' : ''} pour {tripData.city}
                                    </p>
                                </div>
                            </div>

                            {tripData.scam_alerts?.map((alert, i) => {
                                const config = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.medium
                                return (
                                    <div
                                        key={i}
                                        className={`rounded-2xl ${config.bg} border ${config.border} p-4 space-y-2`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <AlertTriangle className={`w-4 h-4 ${config.text}`} />
                                                <h4 className={`text-xs font-bold ${config.text}`}>{alert.type}</h4>
                                            </div>
                                            <span className={`text-[9px] font-bold text-white px-2 py-0.5 rounded-full ${config.badge}`}>
                                                {config.label}
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-slate-700 leading-relaxed">
                                            {alert.description}
                                        </p>
                                    </div>
                                )
                            })}
                        </div>
                    )}

                    {/* ===== ONGLET CONSEILS CULTURELS ===== */}
                    {resultTab === 'tips' && (
                        <div className="space-y-3">
                            <div className="rounded-xl bg-brand-purple/5 border border-brand-purple/20 p-3 flex items-start gap-2">
                                <Coffee className="w-5 h-5 text-brand-purple flex-shrink-0 mt-0.5" />
                                <div>
                                    <h3 className="text-xs font-bold text-slate-900">Conseils Culturels</h3>
                                    <p className="text-[10px] text-slate-500 mt-0.5">
                                        Pour profiter au maximum de votre séjour à {tripData.city}
                                    </p>
                                </div>
                            </div>

                            {tripData.cultural_tips?.map((tip, i) => (
                                <div
                                    key={i}
                                    className="rounded-xl bg-white border border-slate-200 p-3 flex items-start gap-3 shadow-sm"
                                >
                                    <div className="h-6 w-6 rounded-lg bg-brand-purple/10 flex items-center justify-center text-brand-purple text-[10px] font-bold flex-shrink-0 mt-0.5">
                                        {i + 1}
                                    </div>
                                    <p className="text-[11px] text-slate-700 leading-relaxed">{tip}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        )
    }

    // Fallback
    return null
}

export default CoJourneyView
