import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { UserPlus, Mail, Lock, User, Globe2, Car, Users, Plane, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'

const TOTAL_STEPS = 3

function RegisterPage() {
    const [step, setStep] = useState(1)
    const [isLoading, setIsLoading] = useState(false)
    const { register } = useAuth()
    const navigate = useNavigate()

    const [avatarFile, setAvatarFile] = useState(null)
    const [avatarPreview, setAvatarPreview] = useState('')

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        bio: '',
        role: 'passenger',
        languages: [],
        cin: '',
    })

    const updateField = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }))
    }

    const toggleLanguage = (language) => {
        setFormData((prev) => {
            const exists = prev.languages.includes(language)
            return {
                ...prev,
                languages: exists
                    ? prev.languages.filter((l) => l !== language)
                    : [...prev.languages, language],
            }
        })
    }

    const handleAvatarChange = (e) => {
        const file = e.target.files?.[0]
        if (file) {
            setAvatarFile(file)
            // Create preview
            const reader = new FileReader()
            reader.onloadend = () => {
                setAvatarPreview(reader.result)
            }
            reader.readAsDataURL(file)
        }
    }

    const handleNextStep = () => {
        if (step === 1) {
            const { name, email, password, confirmPassword } = formData

            if (!name.trim() || !email.trim() || !password) {
                toast.error('Veuillez remplir tous les champs requis')
                return
            }

            if (password !== confirmPassword) {
                toast.error('Les mots de passe ne correspondent pas')
                return
            }

            if (password.length < 6) {
                toast.error('Le mot de passe doit contenir au moins 6 caractères')
                return
            }
        }

        if (step < TOTAL_STEPS) {
            setStep((prev) => prev + 1)
        }
    }

    const handlePrevStep = () => {
        if (step > 1) {
            setStep((prev) => prev - 1)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (step !== TOTAL_STEPS) {
            handleNextStep()
            return
        }

        if (!formData.cin.trim()) {
            toast.error('Veuillez saisir votre numéro de CIN')
            return
        }

        setIsLoading(true)

        // Use FormData for file upload
        const formDataToSend = new FormData()
        formDataToSend.append('name', formData.name.trim())
        formDataToSend.append('email', formData.email.trim())
        formDataToSend.append('password', formData.password)
        if (formData.bio.trim()) formDataToSend.append('bio', formData.bio.trim())
        formDataToSend.append('role', formData.role)
        formDataToSend.append('languages', formData.languages.join(','))
        formDataToSend.append('cin', formData.cin.trim())

        // Append avatar file if selected
        if (avatarFile) {
            formDataToSend.append('avatar', avatarFile)
        }

        const result = await register(formDataToSend)

        setIsLoading(false)

        if (result.success) {
            navigate('/dashboard')
        }
    }

    const roleOptions = [
        {
            id: 'driver',
            label: 'Conducteur',
            description: 'Je propose des trajets et transporte des passagers.',
            icon: Car,
        },
        {
            id: 'passenger',
            label: 'Passager',
            description: 'Je réserve des places pour mes déplacements.',
            icon: Users,
        },
        {
            id: 'traveler',
            label: 'Voyageur',
            description: 'Je voyage souvent entre plusieurs villes.',
            icon: Plane,
        },
    ]

    const languageOptions = ['Français', 'Arabe', 'Anglais']

    return (
        <div className="min-h-screen bg-gradient-to-br from-brand-light via-white to-brand-light/60 flex items-center justify-center px-4 py-10">
            <div className="w-full max-w-3xl">
                {/* Header / Branding */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-bold gradient-text">ShareWay</h1>
                        <p className="text-sm text-gray-600">
                            Créez votre compte et complétez votre profil en quelques étapes.
                        </p>
                    </div>
                    <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500">
                        <ShieldCheck className="w-4 h-4 text-brand-purple" />
                        <span>Inscription sécurisée & multi-facteurs</span>
                    </div>
                </div>

                {/* Card */}
                <div className="glass rounded-3xl shadow-xl border border-gray-100/80 overflow-hidden">
                    {/* Stepper */}
                    <div className="px-6 pt-5 pb-3 border-b border-gray-100 bg-white/60">
                        <div className="flex items-center justify-between text-xs font-medium text-gray-500">
                            <span className={step >= 1 ? 'text-brand-purple' : ''}>Étape 1 · Identifiants</span>
                            <span className={step >= 2 ? 'text-brand-purple' : ''}>Étape 2 · Profil</span>
                            <span className={step >= 3 ? 'text-brand-purple' : ''}>Étape 3 · Vérification</span>
                        </div>
                        <div className="mt-3 h-1.5 rounded-full bg-gray-100 overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-brand-purple to-brand-accent transition-all duration-300"
                                style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
                            />
                        </div>
                        <p className="mt-2 text-xs text-gray-500">
                            Étape {step}/{TOTAL_STEPS}
                        </p>
                    </div>

                    {/* Content */}
                    <form onSubmit={handleSubmit} className="px-6 pb-6 pt-5 grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Left column: step content */}
                        <div className="space-y-5">
                            {step === 1 && (
                                <>
                                    <div>
                                        <h2 className="text-lg font-semibold text-brand-dark mb-1">Identifiants</h2>
                                        <p className="text-xs text-gray-500">
                                            Commencez avec vos informations de connexion.
                                        </p>
                                    </div>

                                    {/* Name */}
                        <div>
                                        <label
                                            htmlFor="name"
                                            className="block text-sm font-medium text-brand-dark mb-2"
                                        >
                                Nom complet
                            </label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    id="name"
                                    type="text"
                                                value={formData.name}
                                                onChange={(e) => updateField('name', e.target.value)}
                                    required
                                    className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all"
                                    placeholder="Jean Dupont"
                                />
                            </div>
                        </div>

                                    {/* Email */}
                        <div>
                                        <label
                                            htmlFor="email"
                                            className="block text-sm font-medium text-brand-dark mb-2"
                                        >
                                Email
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    id="email"
                                    type="email"
                                                value={formData.email}
                                                onChange={(e) => updateField('email', e.target.value)}
                                    required
                                    className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all"
                                    placeholder="votre@email.com"
                                />
                            </div>
                        </div>

                                    {/* Password */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                                            <label
                                                htmlFor="password"
                                                className="block text-sm font-medium text-brand-dark mb-2"
                                            >
                                Mot de passe
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    id="password"
                                    type="password"
                                                    value={formData.password}
                                                    onChange={(e) => updateField('password', e.target.value)}
                                    required
                                    minLength={6}
                                    className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>
                        <div>
                                            <label
                                                htmlFor="confirmPassword"
                                                className="block text-sm font-medium text-brand-dark mb-2"
                                            >
                                                Confirmer
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    id="confirmPassword"
                                    type="password"
                                                    value={formData.confirmPassword}
                                                    onChange={(e) => updateField('confirmPassword', e.target.value)}
                                    required
                                    minLength={6}
                                    className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>
                                    </div>

                                    {/* Social buttons (visual only) */}
                                    <div className="pt-2 space-y-3">
                                        <p className="text-xs text-gray-500">Ou continuez avec</p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <button
                                                type="button"
                                                className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                            >
                                                <span className="h-5 w-5 rounded-full bg-red-100 flex items-center justify-center text-[10px] font-bold text-red-500">
                                                    G
                                                </span>
                                                <span>Continuer avec Google</span>
                                            </button>
                                            <button
                                                type="button"
                                                className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                            >
                                                <span className="h-5 w-5 rounded-full bg-black text-white flex items-center justify-center text-[10px] font-bold">
                                                    
                                                </span>
                                                <span>Continuer avec Apple</span>
                                            </button>
                                        </div>
                                        <p className="text-[10px] text-gray-400">
                                            Ces options seront bientôt disponibles. Pour l’instant, utilisez votre
                                            email.
                                        </p>
                                    </div>
                                </>
                            )}

                            {step === 2 && (
                                <>
                                    <div>
                                        <h2 className="text-lg font-semibold text-brand-dark mb-1">Qui êtes-vous ?</h2>
                                        <p className="text-xs text-gray-500">
                                            Aidez la communauté à mieux vous connaître.
                                        </p>
                                    </div>

                                    {/* Avatar File Upload */}
                                    <div>
                                        <label
                                            htmlFor="avatarFile"
                                            className="block text-sm font-medium text-brand-dark mb-2"
                                        >
                                            Photo de profil
                                        </label>
                                        <div className="flex items-center gap-4">
                                            {avatarPreview && (
                                                <img
                                                    src={avatarPreview}
                                                    alt="Aperçu"
                                                    className="h-16 w-16 rounded-xl object-cover border-2 border-brand-purple"
                                                />
                                            )}
                                            <div className="flex-1">
                                                <input
                                                    id="avatarFile"
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleAvatarChange}
                                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-purple file:text-white hover:file:bg-brand-purple/90"
                                                />
                                            </div>
                                        </div>
                                        <p className="mt-1 text-[11px] text-gray-400">
                                            Formats acceptés : JPG, PNG, GIF, WEBP (max 5MB)
                                        </p>
                                    </div>

                                    {/* Bio */}
                                    <div>
                                        <label
                                            htmlFor="bio"
                                            className="block text-sm font-medium text-brand-dark mb-2"
                                        >
                                            Bio
                                        </label>
                                        <textarea
                                            id="bio"
                                            rows={3}
                                            value={formData.bio}
                                            onChange={(e) => updateField('bio', e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all text-sm resize-none"
                                            placeholder="Parlez un peu de vous, de vos habitudes de voyage, etc."
                                        />
                                    </div>

                                    {/* Role selection */}
                                    <div>
                                        <p className="block text-sm font-medium text-brand-dark mb-2">
                                            Quel est votre rôle principal ?
                                        </p>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                            {roleOptions.map((role) => {
                                                const Icon = role.icon
                                                const isActive = formData.role === role.id
                                                return (
                                                    <button
                                                        key={role.id}
                                                        type="button"
                                                        onClick={() => updateField('role', role.id)}
                                                        className={`flex flex-col items-start gap-2 rounded-2xl border p-3 text-left text-xs transition-all ${isActive
                                                            ? 'border-brand-purple bg-brand-light/70 shadow-sm'
                                                            : 'border-gray-200 bg-white hover:border-brand-purple/60'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <div
                                                                className={`h-8 w-8 rounded-xl flex items-center justify-center ${isActive
                                                                    ? 'bg-brand-purple text-white'
                                                                    : 'bg-gray-100 text-gray-600'
                                                                    }`}
                                                            >
                                                                <Icon className="w-4 h-4" />
                                                            </div>
                                                            <span className="text-xs font-semibold text-brand-dark">
                                                                {role.label}
                                                            </span>
                                                        </div>
                                                        <p className="text-[11px] text-gray-500">{role.description}</p>
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>

                                    {/* Languages */}
                                    <div>
                                        <p className="block text-sm font-medium text-brand-dark mb-2 flex items-center gap-2">
                                            Langues parlées
                                            <Globe2 className="w-4 h-4 text-brand-purple" />
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {languageOptions.map((language) => {
                                                const selected = formData.languages.includes(language)
                                                return (
                                                    <button
                                                        key={language}
                                                        type="button"
                                                        onClick={() => toggleLanguage(language)}
                                                        className={`px-3 py-1.5 rounded-full text-xs border transition-all ${selected
                                                            ? 'bg-brand-purple text-white border-brand-purple'
                                                            : 'bg-white text-gray-700 border-gray-200 hover:border-brand-purple/60'
                                                            }`}
                                                    >
                                                        {language}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                        <p className="mt-1 text-[11px] text-gray-400">
                                            Ces informations aideront à mieux vous matcher avec d’autres membres.
                                        </p>
                                    </div>
                                </>
                            )}

                            {step === 3 && (
                                <>
                                    <div>
                                        <h2 className="text-lg font-semibold text-brand-dark mb-1">
                                            Vérification de votre identité
                                        </h2>
                                        <p className="text-xs text-gray-500 flex items-center gap-1.5">
                                            <ShieldCheck className="w-4 h-4 text-brand-purple" />
                                            Votre identité sera vérifiée pour garantir la sécurité de la communauté.
                                        </p>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="cin"
                                            className="block text-sm font-medium text-brand-dark mb-2"
                                        >
                                            Numéro de CIN
                                        </label>
                                        <input
                                            id="cin"
                                            type="text"
                                            value={formData.cin}
                                            onChange={(e) => updateField('cin', e.target.value.toUpperCase())}
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all text-sm tracking-wide"
                                            placeholder="Ex : X123456"
                                        />
                                        <p className="mt-1 text-[11px] text-gray-400">
                                            Nous n’afficherons jamais votre CIN publiquement. Il sert uniquement à la
                                            vérification (KYC).
                                        </p>
                                    </div>

                                    <div className="mt-4 rounded-2xl bg-brand-light/60 border border-brand-light px-4 py-3 text-xs text-gray-600 flex gap-3">
                                        <div className="mt-0.5">
                                            <ShieldCheck className="w-4 h-4 text-brand-purple" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-brand-dark mb-1">
                                                Pourquoi vérifions-nous votre identité ?
                                            </p>
                                            <p>
                                                Pour renforcer la confiance entre conducteurs et passagers, et lutter
                                                contre les faux profils. Votre compte affichera un badge une fois
                                                vérifié.
                                            </p>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Right column: summary & actions */}
                        <div className="space-y-5 border-t lg:border-t-0 lg:border-l border-gray-100 pt-5 lg:pt-0 lg:pl-6">
                            <div className="hidden lg:block">
                                <p className="text-xs font-semibold text-gray-500 mb-2">
                                    Aperçu de votre profil
                                </p>
                                <div className="rounded-2xl bg-gradient-to-br from-brand-light via-white to-brand-light/70 border border-gray-100 p-4 flex gap-3">
                                    <div className="flex-shrink-0">
                                        <div className="h-14 w-14 rounded-2xl overflow-hidden bg-gray-100 flex items-center justify-center text-gray-400 text-xs">
                                            {avatarPreview ? (
                                                <img
                                                    src={avatarPreview}
                                                    alt={formData.name || 'Avatar'}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <User className="w-6 h-6" />
                                            )}
                                        </div>
                                    </div>
                                    <div className="space-y-1 text-xs">
                                        <p className="font-semibold text-brand-dark">
                                            {formData.name || 'Votre nom'}
                                        </p>
                                        <p className="text-gray-500">
                                            {formData.email || 'Votre email apparaîtra ici'}
                                        </p>
                                        <p className="text-gray-500 flex items-center gap-1.5">
                                            <Car className="w-3.5 h-3.5 text-brand-purple" />
                                            <span>
                                                Rôle :{' '}
                                                {
                                                    roleOptions.find((r) => r.id === formData.role)?.label ??
                                                    'Passager'
                                                }
                                            </span>
                                        </p>
                                        {formData.languages.length > 0 && (
                                            <p className="text-gray-500 flex items-center gap-1.5">
                                                <Globe2 className="w-3.5 h-3.5 text-brand-purple" />
                                                <span>{formData.languages.join(' · ')}</span>
                                            </p>
                                        )}
                                        {formData.cin && (
                                            <p className="text-[11px] text-gray-400">
                                                CIN saisi : <span className="font-mono">{formData.cin}</span>
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <p className="text-xs text-gray-500">
                                    En créant un compte, vous acceptez nos{' '}
                                    <span className="text-brand-purple font-medium cursor-pointer">
                                        conditions générales
                                    </span>{' '}
                                    et notre{' '}
                                    <span className="text-brand-purple font-medium cursor-pointer">
                                        politique de confidentialité
                                    </span>
                                    .
                                </p>
                            </div>

                            {/* Navigation buttons */}
                            <div className="flex items-center justify-between gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={step === 1 ? () => navigate('/') : handlePrevStep}
                                    className="px-4 py-2.5 text-sm rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
                                >
                                    {step === 1 ? '← Retour' : 'Étape précédente'}
                                </button>

                        <button
                            type="submit"
                            disabled={isLoading}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm rounded-xl bg-brand-purple text-white font-semibold hover:scale-105 hover:shadow-lg transition-all disabled:opacity-60 disabled:hover:scale-100"
                        >
                            {isLoading ? (
                                <span>Création du compte...</span>
                                    ) : step === TOTAL_STEPS ? (
                                        <>
                                            <UserPlus className="w-4 h-4" />
                                            <span>Créer mon compte</span>
                                        </>
                            ) : (
                                <>
                                            <span>Suivant</span>
                                </>
                            )}
                        </button>
                            </div>

                            {/* Login link */}
                            <div className="pt-3 text-xs text-gray-500">
                                <p>
                            Déjà un compte ?{' '}
                            <Link
                                to="/login"
                                className="text-brand-purple font-semibold hover:text-brand-accent transition-colors"
                            >
                                Se connecter
                            </Link>
                        </p>
                    </div>
                    </div>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default RegisterPage
