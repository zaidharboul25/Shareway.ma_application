const SavedTrip = require('../models/SavedTrip');

// ===== BASE DE DONNÉES DE CONTENU MAROCAIN =====
// Utilisée par le mock pour générer des itinéraires réalistes

const CITY_DATA = {
    marrakech: {
        coords: { lat: 31.6295, lng: -7.9811 },
        activities: {
            morning: [
                { activity: 'Visite des Jardins Majorelle', location: { lat: 31.6416, lng: -8.0033 }, price_range: '70 MAD', description: 'Magnifique jardin botanique créé par Jacques Majorelle, avec le musée Berbère.' },
                { activity: 'Exploration de la Médina et des Souks', location: { lat: 31.6310, lng: -7.9860 }, price_range: 'Gratuit', description: 'Perdez-vous dans les ruelles colorées des souks traditionnels.' },
                { activity: 'Palais Bahia — Architecture andalouse', location: { lat: 31.6217, lng: -7.9830 }, price_range: '70 MAD', description: 'Chef-d\'œuvre de l\'architecture islamique et andalouse du XIXe siècle.' },
                { activity: 'Musée de Marrakech', location: { lat: 31.6325, lng: -7.9862 }, price_range: '50 MAD', description: 'Art contemporain marocain dans un ancien palais Mnebhi.' },
            ],
            lunch: [
                { suggestion: 'Nomad — Cuisine marocaine moderne', price: '120-200 MAD', location: { lat: 31.6294, lng: -7.9878 } },
                { suggestion: 'Café des Épices — Terrasse avec vue', price: '60-120 MAD', location: { lat: 31.6312, lng: -7.9870 } },
                { suggestion: 'Jemaa el-Fna — Street Food locale', price: '30-60 MAD', location: { lat: 31.6258, lng: -7.9891 } },
                { suggestion: 'Le Jardin — Oasis au cœur de la médina', price: '150-250 MAD', location: { lat: 31.6305, lng: -7.9855 } },
            ],
            afternoon: [
                { activity: 'Tombeaux Saadiens', location: { lat: 31.6194, lng: -7.9888 }, price_range: '70 MAD', description: 'Nécropole royale datant du XVIe siècle, découverte en 1917.' },
                { activity: 'Hammam traditionnel Dar el-Bacha', location: { lat: 31.6340, lng: -7.9900 }, price_range: '200-500 MAD', description: 'Expérience relaxante dans un hammam historique avec gommage.' },
                { activity: 'Coucher de soleil à Jemaa el-Fna', location: { lat: 31.6258, lng: -7.9891 }, price_range: 'Gratuit', description: 'La célèbre place s\'anime au coucher du soleil avec musiciens et conteurs.' },
                { activity: 'Atelier de cuisine marocaine', location: { lat: 31.6280, lng: -7.9850 }, price_range: '300-500 MAD', description: 'Apprenez à préparer un tajine authentique avec un chef local.' },
            ],
            evening: [
                { activity: 'Dîner-spectacle au Comptoir Darna', location: { lat: 31.6320, lng: -8.0100 }, price_range: '250-400 MAD', description: 'Danse orientale et cuisine raffinée dans un cadre somptueux.' },
                { activity: 'Balade nocturne dans la Médina illuminée', location: { lat: 31.6310, lng: -7.9860 }, price_range: 'Gratuit', description: 'Les ruelles prennent une atmosphère magique la nuit.' },
            ],
        },
        scam_alerts: [
            { type: 'Faux Guide', description: 'Des personnes proposeront de vous "guider" dans la médina. Négociez le prix AVANT ou refusez poliment. Badge officiel = guide légitime.', severity: 'high' },
            { type: 'Prix Taxi', description: 'Les petits taxis rouges doivent utiliser le compteur. Trajet moyen en ville : 15-25 MAD. Insistez sur le compteur.', severity: 'high' },
            { type: 'Arnaque au Henné', description: 'Des femmes vous attraperont la main pour dessiner du henné puis exigeront 200-500 MAD. Refusez fermement dès le début.', severity: 'high' },
            { type: 'Restaurants Touristiques', description: 'Évitez les restaurants avec rabatteurs à l\'entrée. Les meilleurs spots sont cachés dans les ruelles.', severity: 'medium' },
            { type: 'Faux Produits', description: 'L\'huile d\'argan vendue dans les souks est souvent mélangée. Achetez dans les coopératives certifiées.', severity: 'medium' },
        ],
        cultural_tips: [
            'Mangez avec la main droite — la gauche est considérée impure',
            'Le marchandage est attendu dans les souks — commencez à 30% du prix annoncé',
            'Pourboire 10% au restaurant, 10-20 MAD pour les bagagistes',
            'Demandez toujours la permission avant de photographier quelqu\'un',
            'Le vendredi est jour de prière, certains commerces ferment entre 12h et 14h',
            'Habillez-vous modestement pour visiter les mosquées (épaules et genoux couverts)',
        ],
    },
    fes: {
        coords: { lat: 34.0331, lng: -5.0003 },
        activities: {
            morning: [
                { activity: 'Médersa Bou Inania — Joyau mérinide', location: { lat: 34.0625, lng: -4.9740 }, price_range: '30 MAD', description: 'École coranique du XIVe siècle, chef-d\'œuvre de l\'art hispano-mauresque.' },
                { activity: 'Tanneries Chouara — Vue panoramique', location: { lat: 34.0662, lng: -4.9734 }, price_range: '20-40 MAD (pourboire terrasse)', description: 'Les plus anciennes tanneries au monde, spectacle de couleurs.' },
                { activity: 'Mosquée et Université Al Quaraouiyine', location: { lat: 34.0640, lng: -4.9730 }, price_range: 'Gratuit (extérieur)', description: 'La plus ancienne université du monde (859 après J.-C.).' },
            ],
            lunch: [
                { suggestion: 'Café Clock — Burger au chameau', price: '80-150 MAD', location: { lat: 34.0612, lng: -4.9738 } },
                { suggestion: 'The Ruined Garden — Cadre enchanteur', price: '100-200 MAD', location: { lat: 34.0640, lng: -4.9750 } },
                { suggestion: 'Fez Café — Terrasse avec vue sur la médina', price: '60-100 MAD', location: { lat: 34.0625, lng: -4.9735 } },
            ],
            afternoon: [
                { activity: 'Atelier de poterie à Fès el-Bali', location: { lat: 34.0630, lng: -4.9760 }, price_range: '100-200 MAD', description: 'Créez votre propre céramique bleue de Fès avec un artisan.' },
                { activity: 'Jardin Jnan Sbil — Détente royale', location: { lat: 34.0580, lng: -4.9780 }, price_range: 'Gratuit', description: 'Jardin de 7 hectares datant du XIXe siècle, havre de paix.' },
                { activity: 'Bab Boujloud — La Porte Bleue', location: { lat: 34.0628, lng: -4.9810 }, price_range: 'Gratuit', description: 'Entrée emblématique de la médina, icône de Fès.' },
            ],
            evening: [
                { activity: 'Dîner gastronomique au Palais Amani', location: { lat: 34.0635, lng: -4.9720 }, price_range: '300-500 MAD', description: 'Cuisine raffinée dans un riad historique avec vue sur la médina.' },
            ],
        },
        scam_alerts: [
            { type: 'Faux Guide à Bab Boujloud', description: 'Des jeunes proposeront de vous guider "gratuitement" puis exigeront 200+ MAD. Les guides officiels ont un badge métallique.', severity: 'high' },
            { type: 'Tanneries — Faux sympathiques', description: 'On vous offrira une branche de menthe pour l\'odeur, puis on vous guidera vers un magasin de cuir avec majoration de 300%.', severity: 'high' },
            { type: 'Prix des Épices', description: 'Le safran est souvent du faux (curcuma coloré). Le vrai safran coûte 30-40 MAD/gramme minimum.', severity: 'medium' },
        ],
        cultural_tips: [
            'Fès est conservative — habillez-vous modestement',
            'Les ânes et mules ont la priorité dans les ruelles étroites — collez-vous au mur !',
            'Le mot "BALAK !" signifie "Attention !" quand un porteur passe',
            'Ne photographiez pas les femmes voilées sans permission',
            'Le thé à la menthe est un signe d\'hospitalité — ne refusez jamais',
        ],
    },
    casablanca: {
        coords: { lat: 33.5731, lng: -7.5898 },
        activities: {
            morning: [
                { activity: 'Mosquée Hassan II — Visite guidée', location: { lat: 33.6087, lng: -7.6325 }, price_range: '130 MAD', description: 'La 3ème plus grande mosquée au monde, construite sur l\'océan.' },
                { activity: 'Quartier des Habous — Art déco colonial', location: { lat: 33.5780, lng: -7.6100 }, price_range: 'Gratuit', description: 'Quartier aux influences françaises et marocaines mélangées.' },
                { activity: 'Corniche Ain Diab — Promenade océanique', location: { lat: 33.5930, lng: -7.6700 }, price_range: 'Gratuit', description: 'Boulevard en bord d\'océan, idéal pour le jogging matinal.' },
            ],
            lunch: [
                { suggestion: 'Rick\'s Café — Ambiance Casablanca 1942', price: '200-400 MAD', location: { lat: 33.6020, lng: -7.6190 } },
                { suggestion: 'La Sqala — Cuisine dans un bastion', price: '100-200 MAD', location: { lat: 33.6050, lng: -7.6200 } },
                { suggestion: 'Marché Central — Fruits de mer frais', price: '50-120 MAD', location: { lat: 33.5920, lng: -7.6130 } },
            ],
            afternoon: [
                { activity: 'Morocco Mall — Shopping premium', location: { lat: 33.5770, lng: -7.6600 }, price_range: 'Variable', description: 'Le plus grand mall d\'Afrique avec aquarium géant.' },
                { activity: 'Villa des Arts — Art contemporain', location: { lat: 33.5880, lng: -7.6200 }, price_range: '20 MAD', description: 'Galerie d\'art dans une élégante villa art déco.' },
            ],
            evening: [
                { activity: 'Sunset au Phare El Hank', location: { lat: 33.6090, lng: -7.6500 }, price_range: 'Gratuit', description: 'Point de vue magnifique au coucher du soleil sur l\'Atlantique.' },
            ],
        },
        scam_alerts: [
            { type: 'Taxis Blancs', description: 'Les grands taxis blancs sont pour les trajets longue distance. En ville, prenez les petits taxis rouges avec compteur.', severity: 'medium' },
            { type: 'Change de Monnaie', description: 'Ne changez jamais d\'argent dans la rue. Utilisez les bureaux de change officiels ou les DAB (ATM).', severity: 'high' },
            { type: 'Vendeurs Insistants', description: 'Sur la Corniche, des vendeurs de gadgets peuvent être insistants. Un "La, shukran" (Non merci) ferme suffit.', severity: 'low' },
        ],
        cultural_tips: [
            'Casablanca est la ville la plus moderne du Maroc — le code vestimentaire est plus décontracté',
            'Les embouteillages sont intenses — privilégiez le tramway (7 MAD/trajet)',
            'La ville est safe mais évitez Derb Sultan et certains quartiers populaires la nuit',
            'Le weekend, les Casablancais vont à la Corniche — ambiance garantie',
        ],
    },
    rabat: {
        coords: { lat: 34.0209, lng: -6.8416 },
        activities: {
            morning: [
                { activity: 'Tour Hassan et Mausolée Mohammed V', location: { lat: 34.0240, lng: -6.8225 }, price_range: 'Gratuit', description: 'Minaret inachevé du XIIe siècle et mausolée royal somptueux.' },
                { activity: 'Kasbah des Oudayas — Ruelles bleues', location: { lat: 34.0320, lng: -6.8350 }, price_range: 'Gratuit', description: 'Forteresse historique dominant l\'embouchure du Bouregreg.' },
                { activity: 'Chellah — Ruines romaines et mérinides', location: { lat: 34.0070, lng: -6.8160 }, price_range: '70 MAD', description: 'Site archéologique unique mêlant vestiges romains et nids de cigognes.' },
            ],
            lunch: [
                { suggestion: 'Dar Zaki — Cuisine traditionnelle', price: '80-150 MAD', location: { lat: 34.0200, lng: -6.8350 } },
                { suggestion: 'Le Dhow — Restaurant flottant', price: '150-300 MAD', location: { lat: 34.0280, lng: -6.8280 } },
            ],
            afternoon: [
                { activity: 'Musée Mohammed VI d\'Art Moderne', location: { lat: 34.0190, lng: -6.8320 }, price_range: '40 MAD', description: 'Collection impressionnante d\'art moderne marocain et international.' },
                { activity: 'Balade sur la Corniche de Rabat', location: { lat: 34.0350, lng: -6.8500 }, price_range: 'Gratuit', description: 'Promenade en bord de mer avec vues sur Salé.' },
            ],
            evening: [
                { activity: 'Dîner au Borj Eddar — Vue sur l\'océan', location: { lat: 34.0370, lng: -6.8400 }, price_range: '200-350 MAD', description: 'Restaurant vue mer dans une ancienne fortification.' },
            ],
        },
        scam_alerts: [
            { type: 'Faux Parkings', description: 'Des personnes non autorisées vous feront signe de garer votre voiture puis exigeront 30-50 MAD. Les vrais gardiens portent un gilet jaune.', severity: 'medium' },
            { type: 'Taxi sans Compteur', description: 'Les petits taxis bleus de Rabat doivent utiliser le compteur. Trajet moyen : 10-20 MAD.', severity: 'medium' },
        ],
        cultural_tips: [
            'Rabat est la capitale administrative — plus calme et organisée que les autres villes',
            'Le tramway est le moyen le plus pratique (6 MAD/trajet)',
            'La plage de Rabat a des courants forts — nagez uniquement dans les zones surveillées',
            'Visitez Salé en traversant le pont — c\'est la ville jumelle avec ses propres trésors',
        ],
    },
    tanger: {
        coords: { lat: 35.7595, lng: -5.8340 },
        activities: {
            morning: [
                { activity: 'Grottes d\'Hercule', location: { lat: 35.7600, lng: -5.9380 }, price_range: '20 MAD', description: 'Grotte mythique avec ouverture en forme de carte d\'Afrique.' },
                { activity: 'Cap Spartel — Là où les mers se rencontrent', location: { lat: 35.7870, lng: -5.9220 }, price_range: 'Gratuit', description: 'Point où l\'Atlantique rencontre la Méditerranée.' },
                { activity: 'Médina de Tanger — Petit Socco', location: { lat: 35.7870, lng: -5.8110 }, price_range: 'Gratuit', description: 'Place mythique fréquentée par Matisse, Kerouac et les Rolling Stones.' },
            ],
            lunch: [
                { suggestion: 'El Morocco Club — Cuisine raffinée', price: '200-350 MAD', location: { lat: 35.7860, lng: -5.8120 } },
                { suggestion: 'Populaire Saveur de Poisson — Poisson frais', price: '60-100 MAD', location: { lat: 35.7795, lng: -5.8110 } },
            ],
            afternoon: [
                { activity: 'Musée de la Kasbah — Art marocain', location: { lat: 35.7890, lng: -5.8090 }, price_range: '20 MAD', description: 'Anciennes résidences du sultan avec collections ethnographiques.' },
                { activity: 'Terrasse des Paresseux — Vue sur l\'Espagne', location: { lat: 35.7800, lng: -5.8070 }, price_range: 'Gratuit', description: 'Par temps clair, on voit les côtes espagnoles à 14 km.' },
            ],
            evening: [
                { activity: 'Coucher de soleil au Café Hafa', location: { lat: 35.7840, lng: -5.8180 }, price_range: '20-40 MAD', description: 'Café en terrasses face au détroit, fréquenté par Jimi Hendrix et les Beatles.' },
            ],
        },
        scam_alerts: [
            { type: 'Passeurs au Port', description: 'Méfiez-vous des offres de "traversée pas chère" vers l\'Espagne. Utilisez uniquement les ferries officiels (FRS, Balearia).', severity: 'high' },
            { type: 'Faux Billets de Ferry', description: 'N\'achetez vos billets qu\'aux guichets officiels ou en ligne, jamais à des individus au port.', severity: 'high' },
            { type: 'Prix Gonflés Médina', description: 'Les prix dans la médina de Tanger sont souvent 3x le prix réel. Négociez fermement.', severity: 'medium' },
        ],
        cultural_tips: [
            'Tanger est très cosmopolite — influence espagnole forte',
            'Le vent du détroit est frais même en été — prenez une veste',
            'Les tapas sont courantes ici — influence espagnole oblige',
            'Le dimanche, la plage municipale est bondée — préférez Achkar ou Sidi Kacem',
        ],
    },
    agadir: {
        coords: { lat: 30.4278, lng: -9.5981 },
        activities: {
            morning: [
                { activity: 'Kasbah Agadir Oufella — Vue panoramique', location: { lat: 30.4400, lng: -9.6200 }, price_range: 'Gratuit', description: 'Ruines de la forteresse avec vue à 360° sur la ville et l\'océan.' },
                { activity: 'Souk El Had — Le plus grand souk du sud', location: { lat: 30.4220, lng: -9.5920 }, price_range: 'Gratuit', description: '6000 boutiques réparties dans un gigantesque souk couvert.' },
                { activity: 'Plage d\'Agadir — Surf et détente', location: { lat: 30.4200, lng: -9.6100 }, price_range: 'Gratuit (surf: 200 MAD/2h)', description: '6 km de sable fin, spot de surf pour débutants.' },
            ],
            lunch: [
                { suggestion: 'Le port de pêche — Poisson grillé ultra-frais', price: '40-80 MAD', location: { lat: 30.4300, lng: -9.6300 } },
                { suggestion: 'Pure Passion — Brunch healthy', price: '80-150 MAD', location: { lat: 30.4180, lng: -9.5950 } },
            ],
            afternoon: [
                { activity: 'Parc Crocoparc — Nature tropicale', location: { lat: 30.3800, lng: -9.5400 }, price_range: '70 MAD', description: 'Parc botanique tropical avec plus de 300 crocodiles.' },
                { activity: 'Vallée du Paradis — Excursion nature', location: { lat: 30.5500, lng: -9.5000 }, price_range: '150-300 MAD (transport)', description: 'Piscines naturelles et cascades à 1h d\'Agadir.' },
            ],
            evening: [
                { activity: 'Marina d\'Agadir — Promenade et restaurants', location: { lat: 30.4310, lng: -9.6250 }, price_range: '100-250 MAD', description: 'Marina moderne, ambiance méditerranéenne, idéal pour le dîner.' },
            ],
        },
        scam_alerts: [
            { type: 'Vendeurs de Plage', description: 'Des vendeurs de tapis/bijoux parcourent la plage. Un "non" ferme suffit — ils respectent ça généralement.', severity: 'low' },
            { type: 'Location de Quad', description: 'Vérifiez l\'assurance et l\'état du véhicule avant de louer. Prix normal : 200-400 MAD/heure.', severity: 'medium' },
            { type: 'Faux Huile d\'Argan', description: 'Achetez uniquement dans les coopératives féminines certifiées de la région de Tiznit/Taroudant.', severity: 'medium' },
        ],
        cultural_tips: [
            'Agadir est très touristique et décontractée — le code vestimentaire est libre sur la plage',
            'Le poisson le plus frais est au port de pêche — évitez la Marina (2x le prix)',
            'Le vent est fort l\'après-midi — surf le matin, bronzage l\'après-midi',
            'Essayez l\'Amlou — pâte d\'amande et argan, spécialité locale au petit-déjeuner',
        ],
    },
    chefchaouen: {
        coords: { lat: 35.1688, lng: -5.2636 },
        activities: {
            morning: [
                { activity: 'Médina bleue — Flânerie photographique', location: { lat: 35.1710, lng: -5.2630 }, price_range: 'Gratuit', description: 'Ruelles peintes en bleu, le spot le plus instagrammable du Maroc.' },
                { activity: 'Cascade d\'Akchour — Randonnée nature', location: { lat: 35.2310, lng: -5.1780 }, price_range: 'Gratuit (taxi: 50 MAD)', description: 'Pont de Dieu et cascades spectaculaires dans le Parc National.' },
            ],
            lunch: [
                { suggestion: 'Bab Ssour — Terrasse avec vue', price: '50-100 MAD', location: { lat: 35.1700, lng: -5.2640 } },
                { suggestion: 'Casa Aladdin — Cuisine rifaine', price: '60-120 MAD', location: { lat: 35.1695, lng: -5.2625 } },
            ],
            afternoon: [
                { activity: 'Kasbah et musée ethnographique', location: { lat: 35.1690, lng: -5.2630 }, price_range: '60 MAD', description: 'Forteresse du XVe siècle avec jardin andalou au centre.' },
                { activity: 'Source Ras el-Maa — Détente au bord de l\'eau', location: { lat: 35.1720, lng: -5.2580 }, price_range: 'Gratuit', description: 'Source naturelle où les locaux se retrouvent pour laver le linge.' },
            ],
            evening: [
                { activity: 'Mosquée espagnole — Coucher de soleil', location: { lat: 35.1680, lng: -5.2700 }, price_range: 'Gratuit', description: 'Vue panoramique sur la médina bleue au coucher du soleil.' },
            ],
        },
        scam_alerts: [
            { type: 'Cannabis/Kif', description: 'Le Rif est une zone de production de cannabis. Des personnes proposeront d\'en acheter — c\'est ILLÉGAL et peut mener à l\'arrestation.', severity: 'high' },
            { type: 'Randonnée sans Guide', description: 'Pour Akchour, prenez un guide local officiel. Il y a eu des cas de touristes perdus dans les montagnes.', severity: 'medium' },
        ],
        cultural_tips: [
            'Chefchaouen est une ville sainte — comportez-vous respectueusement',
            'La meilleure lumière pour les photos est entre 10h et 14h',
            'Les habitants sont Rifains — très hospitaliers mais réservés',
            'Essayez le fromage de chèvre local — spécialité du Rif',
        ],
    },
};

// Ville par défaut (fallback)
const DEFAULT_CITY = 'marrakech';

// ===== BUDGET MULTIPLIERS =====
const BUDGET_LABELS = {
    eco: { label: '🎒 Éco', multiplier: 0.7, accommodation: '100-200 MAD/nuit (Hostel/Airbnb)' },
    comfort: { label: '🧳 Confort', multiplier: 1, accommodation: '400-800 MAD/nuit (Riad 3★)' },
    luxury: { label: '💎 Luxe', multiplier: 2.5, accommodation: '1500-4000 MAD/nuit (Riad 5★/Palace)' },
};

/**
 * Génère un itinéraire complet basé sur le mock
 */
function generateMockTrip({ city, duration, budget, interests }) {
    const normalizedCity = city.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

    // Trouver la ville dans la base
    let cityKey = Object.keys(CITY_DATA).find((k) => normalizedCity.includes(k) || k.includes(normalizedCity));
    if (!cityKey) cityKey = DEFAULT_CITY;

    const cityData = CITY_DATA[cityKey];
    const budgetInfo = BUDGET_LABELS[budget] || BUDGET_LABELS.comfort;
    const days = Math.min(Math.max(duration || 2, 1), 15);

    // Générer l'itinéraire jour par jour
    const itinerary = [];
    for (let d = 1; d <= days; d++) {
        const morningIdx = (d - 1) % cityData.activities.morning.length;
        const lunchIdx = (d - 1) % cityData.activities.lunch.length;
        const afternoonIdx = (d - 1) % cityData.activities.afternoon.length;
        const eveningIdx = (d - 1) % (cityData.activities.evening?.length || 1);

        itinerary.push({
            day: d,
            morning: cityData.activities.morning[morningIdx],
            lunch: cityData.activities.lunch[lunchIdx],
            afternoon: cityData.activities.afternoon[afternoonIdx],
            evening: cityData.activities.evening?.[eveningIdx] || null,
        });
    }

    // Estimation budget total
    const baseDailyBudget = 350; // MAD base pour confort
    const dailyBudget = Math.round(baseDailyBudget * budgetInfo.multiplier);
    const totalBudget = dailyBudget * days;

    const tripName = interests && interests.length > 0
        ? `${interests[0]} à ${cityKey.charAt(0).toUpperCase() + cityKey.slice(1)} — ${days} jour${days > 1 ? 's' : ''}`
        : `Découverte de ${cityKey.charAt(0).toUpperCase() + cityKey.slice(1)} — ${days} jour${days > 1 ? 's' : ''}`;

    return {
        trip_name: tripName,
        city: cityKey.charAt(0).toUpperCase() + cityKey.slice(1),
        duration: days,
        budget,
        interests: interests || [],
        itinerary,
        scam_alerts: cityData.scam_alerts,
        cultural_tips: cityData.cultural_tips,
        total_estimated_budget: `${totalBudget} MAD (${dailyBudget} MAD/jour, hébergement: ${budgetInfo.accommodation})`,
    };
}

/**
 * POST /api/ai/generate-trip
 * Reçoit les préférences, génère un voyage IA
 */
const generateTrip = async (req, res) => {
    try {
        const { city, duration, budget, interests } = req.body;

        if (!city) {
            return res.status(400).json({ error: 'La ville est requise' });
        }

        // TODO: Si une clé OpenAI est configurée, utiliser l'API GPT
        // Pour l'instant, utiliser le mock sophistiqué
        const trip = generateMockTrip({ city, duration, budget, interests });

        return res.json({ success: true, data: trip });
    } catch (error) {
        console.error('Erreur génération IA:', error);
        return res.status(500).json({ error: 'Erreur lors de la génération du voyage' });
    }
};

/**
 * POST /api/ai/save-trip
 * Sauvegarde un voyage dans MongoDB
 */
const saveTrip = async (req, res) => {
    try {
        const userId = req.user._id;
        const tripData = req.body;

        const savedTrip = await SavedTrip.create({
            user: userId,
            ...tripData,
        });

        return res.status(201).json({ success: true, data: savedTrip });
    } catch (error) {
        console.error('Erreur sauvegarde trip:', error);
        return res.status(500).json({ error: 'Erreur lors de la sauvegarde' });
    }
};

/**
 * GET /api/ai/my-trips
 * Récupère les voyages sauvegardés de l'utilisateur
 */
const getMyTrips = async (req, res) => {
    try {
        const userId = req.user._id;
        const trips = await SavedTrip.find({ user: userId }).sort({ created_at: -1 });
        return res.json({ success: true, data: trips });
    } catch (error) {
        console.error('Erreur récupération trips:', error);
        return res.status(500).json({ error: 'Erreur lors de la récupération' });
    }
};

module.exports = { generateTrip, saveTrip, getMyTrips };
