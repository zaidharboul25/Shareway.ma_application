const express = require('express');
const router = express.Router();

// ===== Cache en mémoire pour les routes (évite les appels répétitifs à OSRM) =====
const routeCache = new Map();
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

function getCacheKey(startLat, startLng, endLat, endLng) {
    // Arrondir à 3 décimales pour regrouper les requêtes proches
    return `${Number(startLat).toFixed(3)},${Number(startLng).toFixed(3)}-${Number(endLat).toFixed(3)},${Number(endLng).toFixed(3)}`;
}

/**
 * Fetch avec retry et timeout
 */
async function fetchWithRetry(url, options = {}, retries = 2, timeoutMs = 15000) {
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), timeoutMs);

            const response = await fetch(url, {
                ...options,
                signal: controller.signal,
            });

            clearTimeout(timeout);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            return response;
        } catch (error) {
            console.warn(`⚠️ Tentative ${attempt + 1}/${retries + 1} échouée: ${error.message}`);

            if (attempt === retries) throw error;

            // Attendre avant de réessayer (backoff exponentiel)
            await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
        }
    }
}

/**
 * GET /api/map/route?startLat=...&startLng=...&endLat=...&endLng=...
 * Proxy vers OSRM avec cache et retry
 */
router.get('/route', async (req, res) => {
    try {
        const { startLat, startLng, endLat, endLng } = req.query;

        if (!startLat || !startLng || !endLat || !endLng) {
            return res.status(400).json({ error: 'Paramètres manquants: startLat, startLng, endLat, endLng' });
        }

        // Vérifier le cache
        const cacheKey = getCacheKey(startLat, startLng, endLat, endLng);
        const cached = routeCache.get(cacheKey);

        if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
            console.log(`📦 Route en cache: ${cacheKey}`);
            return res.json(cached.data);
        }

        const url = `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson&steps=true`;

        const response = await fetchWithRetry(url);
        const data = await response.json();

        // Mettre en cache
        routeCache.set(cacheKey, { data, timestamp: Date.now() });
        console.log(`✅ Route OSRM mise en cache: ${cacheKey} (${Math.round(JSON.stringify(data).length / 1024)} Ko)`);

        // Nettoyage du cache ancien
        if (routeCache.size > 50) {
            const now = Date.now();
            for (const [key, val] of routeCache) {
                if (now - val.timestamp > CACHE_TTL) routeCache.delete(key);
            }
        }

        return res.json(data);
    } catch (error) {
        console.error('❌ Erreur proxy OSRM après retries:', error.message);
        return res.status(502).json({ error: 'Impossible de récupérer l\'itinéraire', details: error.message });
    }
});

// ===== Cache pour les stations de repos =====
const stopsCache = new Map();

/**
 * GET /api/map/rest-stops?startLat=...&startLng=...&endLat=...&endLng=...
 * Proxy vers Overpass API avec cache et retry
 */
router.get('/rest-stops', async (req, res) => {
    try {
        const { startLat, startLng, endLat, endLng } = req.query;

        if (!startLat || !startLng || !endLat || !endLng) {
            return res.status(400).json({ error: 'Paramètres manquants' });
        }

        // Vérifier le cache
        const cacheKey = getCacheKey(startLat, startLng, endLat, endLng);
        const cached = stopsCache.get(cacheKey);

        if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
            console.log(`📦 Stations en cache: ${cacheKey}`);
            return res.json(cached.data);
        }

        const sLat = Number(startLat);
        const sLng = Number(startLng);
        const eLat = Number(endLat);
        const eLng = Number(endLng);

        // Créer des points intermédiaires le long de la route
        const numPoints = 5;
        const waypoints = [];
        for (let i = 0; i <= numPoints; i++) {
            const t = i / numPoints;
            waypoints.push({
                lat: sLat + t * (eLat - sLat),
                lng: sLng + t * (eLng - sLng),
            });
        }

        const coordsStr = waypoints.map((p) => `${p.lat},${p.lng}`).join(',');

        // Requête avec rayon de 15km autour des waypoints
        const query = `
            [out:json][timeout:25];
            (
                node["amenity"="fuel"](around:15000,${coordsStr});
                node["highway"="rest_area"](around:15000,${coordsStr});
                node["highway"="services"](around:15000,${coordsStr});
            );
            out body 60;
        `;

        const response = await fetchWithRetry(
            'https://overpass-api.de/api/interpreter',
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: `data=${encodeURIComponent(query)}`,
            },
            1, // 1 seul retry pour Overpass (plus lent)
            30000 // 30s timeout
        );

        const data = await response.json();

        // Mettre en cache
        stopsCache.set(cacheKey, { data, timestamp: Date.now() });
        console.log(`✅ Overpass: ${data.elements?.length || 0} stations trouvées et mises en cache`);

        return res.json(data);
    } catch (error) {
        console.error('❌ Erreur proxy Overpass après retries:', error.message);
        return res.status(502).json({ error: 'Impossible de récupérer les stations', details: error.message });
    }
});

module.exports = router;
