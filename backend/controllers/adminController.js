const dynamoService = require('../services/dynamoService');

exports.addRegion = async (req, res) => {
    try {
        const { cityName, driverId, dumpStore } = req.body;
        if (!cityName || !driverId || !dumpStore) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        const cities = await dynamoService.getAllCities();
        const existingDriverCity = cities.find(c => c.driverId === driverId);

        if (existingDriverCity) {
            return res.status(400).json({ error: `Driver ID '${driverId}' is already assigned to Region: ${existingDriverCity.cityName}` });
        }

        const cityId = cityName.toLowerCase().replace(/\s+/g, '-');

        const newCity = {
            cityId,
            cityName,
            driverId,
            dumpStore,
            availableStreets: []
        };

        await dynamoService.putCity(newCity);
        res.json({ success: true, region: newCity });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.addStreetToRegion = async (req, res) => {
    try {
        const { cityId, streetName, distanceToDump, lat, lng } = req.body;

        // 1. Fetch city
        const cities = await dynamoService.getAllCities();
        const city = cities.find(c => c.cityId === cityId);
        if (!city) return res.status(404).json({ error: "City not found" });

        // 2. Update City API array
        if (!city.availableStreets) city.availableStreets = [];
        if (!city.availableStreets.includes(streetName)) {
            city.availableStreets.push(streetName);
            await dynamoService.putCity(city);
        }

        // 3. Add to RoadGraph -> mapping safely to Dumpyard initially
        const targetDumpStore = city.dumpStore || "Perungudi Dump Yard";
        const graph = await dynamoService.getRoadGraph();

        let dumpConnections = graph[targetDumpStore] || {};
        dumpConnections[streetName] = parseFloat(distanceToDump) || 5.0;

        let newStreetConnections = {};
        newStreetConnections[targetDumpStore] = parseFloat(distanceToDump) || 5.0;

        await dynamoService.putRoadGraphNode(streetName, newStreetConnections);
        await dynamoService.putRoadGraphNode(targetDumpStore, dumpConnections);

        // 4. Create an initial starting Bin for the newly spawned map path
        const binId = `BIN-${Date.now()}`;
        const bin = {
            binId,
            street: streetName,
            fillLevel: 50,
            fillRate: 1.0,
            latitude: parseFloat(lat) || 13.0,
            longitude: parseFloat(lng) || 80.0,
            lastUpdated: Date.now()
        };
        await dynamoService.putBin(bin);

        res.json({ success: true, city, bin });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
};

exports.deleteRegion = async (req, res) => {
    try {
        const { cityId } = req.params;
        await dynamoService.deleteCity(cityId);
        res.json({ success: true, message: `Region ${cityId} removed successfully` });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.deleteStreet = async (req, res) => {
    try {
        const { cityId, streetName } = req.params;

        const cities = await dynamoService.getAllCities();
        const city = cities.find(c => c.cityId === cityId);

        if (!city) return res.status(404).json({ error: "City not found" });

        // Remove from Tracking metrics
        if (city.availableStreets) {
            city.availableStreets = city.availableStreets.filter(s => s !== streetName);
            await dynamoService.putCity(city);
        }

        res.json({ success: true, message: `Street ${streetName} removed from ${cityId}` });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.updateRegionDumpStore = async (req, res) => {
    try {
        const { cityId } = req.params;
        const { dumpStore } = req.body;

        if (!dumpStore) return res.status(400).json({ error: "Missing dump store" });

        const cities = await dynamoService.getAllCities();
        const city = cities.find(c => c.cityId === cityId);

        if (!city) return res.status(404).json({ error: "City not found" });

        city.dumpStore = dumpStore;
        await dynamoService.putCity(city);

        res.json({ success: true, city });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.updateRegionDriverId = async (req, res) => {
    try {
        const { cityId } = req.params;
        const { driverId } = req.body;

        if (!driverId) return res.status(400).json({ error: "Missing driver ID" });

        const cities = await dynamoService.getAllCities();
        const city = cities.find(c => c.cityId === cityId);

        if (!city) return res.status(404).json({ error: "City not found" });

        const existingDriverCity = cities.find(c => c.driverId === driverId && c.cityId !== cityId);

        if (existingDriverCity) {
            return res.status(400).json({ error: `Driver ID '${driverId}' is already assigned to Region: ${existingDriverCity.cityName}` });
        }

        city.driverId = driverId;
        await dynamoService.putCity(city);

        res.json({ success: true, city });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};
