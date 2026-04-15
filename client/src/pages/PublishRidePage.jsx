import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createRide } from '../api/rideApi';
import toast from 'react-hot-toast';
import {
    MapPin,
    Calendar,
    Clock,
    Users,
    DollarSign,
    ArrowRight,
    ArrowLeft,
    Check,
    Music,
    Cigarette,
    UserCheck,
} from 'lucide-react';

function PublishRidePage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // Form data
    const [formData, setFormData] = useState({
        // Step 1
        departureCity: '',
        departureLat: 33.5731, // Default Casablanca
        departureLng: -7.5898,
        arrivalCity: '',
        arrivalLat: 34.0209, // Default Rabat
        arrivalLng: -6.8416,
        // Step 2
        date: '',
        time: '',
        seatsAvailable: 1,
        // Step 3
        price: '',
        ladiesOnly: false,
        smoking: false,
        music: true,
    });

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const validateStep = (step) => {
        switch (step) {
            case 1:
                if (!formData.departureCity || !formData.arrivalCity) {
                    toast.error('Veuillez remplir les villes de départ et d\'arrivée');
                    return false;
                }
                if (formData.departureCity === formData.arrivalCity) {
                    toast.error('Les villes de départ et d\'arrivée doivent être différentes');
                    return false;
                }
                return true;
            case 2:
                if (!formData.date || !formData.time) {
                    toast.error('Veuillez sélectionner la date et l\'heure');
                    return false;
                }
                const selectedDate = new Date(`${formData.date}T${formData.time}`);
                if (selectedDate <= new Date()) {
                    toast.error('La date doit être dans le futur');
                    return false;
                }
                return true;
            case 3:
                if (!formData.price || formData.price <= 0) {
                    toast.error('Veuillez entrer un prix valide');
                    return false;
                }
                return true;
            default:
                return true;
        }
    };

    const handleNext = () => {
        if (validateStep(currentStep)) {
            setCurrentStep((prev) => prev + 1);
        }
    };

    const handleBack = () => {
        setCurrentStep((prev) => prev - 1);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateStep(3)) return;

        setLoading(true);

        // Prepare ride data
        const rideData = {
            departure: {
                city: formData.departureCity,
                location: {
                    lat: formData.departureLat,
                    lng: formData.departureLng,
                },
                date: new Date(`${formData.date}T${formData.time}`),
            },
            arrival: {
                city: formData.arrivalCity,
                location: {
                    lat: formData.arrivalLat,
                    lng: formData.arrivalLng,
                },
            },
            price: parseFloat(formData.price),
            seatsAvailable: parseInt(formData.seatsAvailable),
            preferences: {
                ladiesOnly: formData.ladiesOnly,
                smoking: formData.smoking,
                music: formData.music,
            },
        };

        const result = await createRide(rideData);

        setLoading(false);

        if (result.success) {
            toast.success('Trajet publié avec succès !');
            navigate('/dashboard');
        } else {
            toast.error(result.error);
        }
    };

    const steps = [
        { number: 1, title: 'Itinéraire', icon: MapPin },
        { number: 2, title: 'Date & Places', icon: Calendar },
        { number: 3, title: 'Prix & Préférences', icon: DollarSign },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-brand-light via-white to-brand-light/50 py-8 px-4">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold gradient-text mb-2">Publier un trajet</h1>
                    <p className="text-gray-600">Partagez votre trajet et économisez ensemble</p>
                </div>

                {/* Stepper */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        {steps.map((step, index) => (
                            <div key={step.number} className="flex items-center flex-1">
                                <div className="flex flex-col items-center flex-1">
                                    <div
                                        className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold transition-all ${currentStep >= step.number
                                                ? 'bg-brand-purple text-white'
                                                : 'bg-gray-200 text-gray-500'
                                            }`}
                                    >
                                        {currentStep > step.number ? (
                                            <Check className="w-6 h-6" />
                                        ) : (
                                            <step.icon className="w-6 h-6" />
                                        )}
                                    </div>
                                    <span
                                        className={`text-sm mt-2 font-medium ${currentStep >= step.number ? 'text-brand-purple' : 'text-gray-500'
                                            }`}
                                    >
                                        {step.title}
                                    </span>
                                </div>
                                {index < steps.length - 1 && (
                                    <div
                                        className={`h-1 flex-1 mx-2 transition-all ${currentStep > step.number ? 'bg-brand-purple' : 'bg-gray-200'
                                            }`}
                                    ></div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Form */}
                <div className="glass rounded-2xl shadow-xl p-8">
                    <form onSubmit={handleSubmit}>
                        {/* Step 1: Itinéraire */}
                        {currentStep === 1 && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">Où allez-vous ?</h2>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <MapPin className="w-4 h-4 inline mr-2 text-blue-600" />
                                        Ville de départ
                                    </label>
                                    <input
                                        type="text"
                                        name="departureCity"
                                        value={formData.departureCity}
                                        onChange={handleInputChange}
                                        placeholder="Ex: Casablanca"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <MapPin className="w-4 h-4 inline mr-2 text-red-600" />
                                        Ville d'arrivée
                                    </label>
                                    <input
                                        type="text"
                                        name="arrivalCity"
                                        value={formData.arrivalCity}
                                        onChange={handleInputChange}
                                        placeholder="Ex: Rabat"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Step 2: Date & Places */}
                        {currentStep === 2 && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">Quand partez-vous ?</h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            <Calendar className="w-4 h-4 inline mr-2 text-brand-purple" />
                                            Date
                                        </label>
                                        <input
                                            type="date"
                                            name="date"
                                            value={formData.date}
                                            onChange={handleInputChange}
                                            min={new Date().toISOString().split('T')[0]}
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            <Clock className="w-4 h-4 inline mr-2 text-brand-purple" />
                                            Heure
                                        </label>
                                        <input
                                            type="time"
                                            name="time"
                                            value={formData.time}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <Users className="w-4 h-4 inline mr-2 text-brand-purple" />
                                        Nombre de places disponibles
                                    </label>
                                    <input
                                        type="number"
                                        name="seatsAvailable"
                                        value={formData.seatsAvailable}
                                        onChange={handleInputChange}
                                        min="1"
                                        max="8"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Step 3: Prix & Préférences */}
                        {currentStep === 3 && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">Prix et préférences</h2>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <DollarSign className="w-4 h-4 inline mr-2 text-green-600" />
                                        Prix par passager (€)
                                    </label>
                                    <input
                                        type="number"
                                        name="price"
                                        value={formData.price}
                                        onChange={handleInputChange}
                                        min="0"
                                        step="0.01"
                                        placeholder="Ex: 14.00"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent"
                                    />
                                </div>

                                <div className="space-y-4">
                                    <h3 className="font-semibold text-gray-900">Préférences</h3>

                                    <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                                        <input
                                            type="checkbox"
                                            name="ladiesOnly"
                                            checked={formData.ladiesOnly}
                                            onChange={handleInputChange}
                                            className="w-5 h-5 text-brand-purple rounded focus:ring-brand-purple"
                                        />
                                        <UserCheck className="w-5 h-5 text-pink-500" />
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900">Réservé aux femmes</p>
                                            <p className="text-sm text-gray-500">Pour plus de sécurité</p>
                                        </div>
                                    </label>

                                    <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                                        <input
                                            type="checkbox"
                                            name="smoking"
                                            checked={formData.smoking}
                                            onChange={handleInputChange}
                                            className="w-5 h-5 text-brand-purple rounded focus:ring-brand-purple"
                                        />
                                        <Cigarette className="w-5 h-5 text-gray-500" />
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900">Fumeur autorisé</p>
                                            <p className="text-sm text-gray-500">Possibilité de fumer</p>
                                        </div>
                                    </label>

                                    <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                                        <input
                                            type="checkbox"
                                            name="music"
                                            checked={formData.music}
                                            onChange={handleInputChange}
                                            className="w-5 h-5 text-brand-purple rounded focus:ring-brand-purple"
                                        />
                                        <Music className="w-5 h-5 text-brand-purple" />
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900">Musique</p>
                                            <p className="text-sm text-gray-500">Ambiance musicale</p>
                                        </div>
                                    </label>
                                </div>
                            </div>
                        )}

                        {/* Navigation Buttons */}
                        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
                            {currentStep > 1 ? (
                                <button
                                    type="button"
                                    onClick={handleBack}
                                    className="flex items-center gap-2 px-6 py-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors font-medium"
                                >
                                    <ArrowLeft className="w-5 h-5" />
                                    Retour
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => navigate('/dashboard')}
                                    className="px-6 py-3 text-gray-500 hover:text-gray-700 transition-colors font-medium"
                                >
                                    Annuler
                                </button>
                            )}

                            {currentStep < 3 ? (
                                <button
                                    type="button"
                                    onClick={handleNext}
                                    className="flex items-center gap-2 px-6 py-3 bg-brand-purple text-white rounded-xl hover:scale-105 transition-all font-semibold shadow-lg"
                                >
                                    Suivant
                                    <ArrowRight className="w-5 h-5" />
                                </button>
                            ) : (
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-brand-purple to-brand-accent text-white rounded-xl hover:scale-105 transition-all font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            Publication...
                                        </>
                                    ) : (
                                        <>
                                            <Check className="w-5 h-5" />
                                            Publier le trajet
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default PublishRidePage;
