const dynamoService = require('../services/dynamoService');

exports.getBinsForDriver = async (req, res) => {
    try {
        const { driverId } = req.params;

        // Load driver to get assigned streets
        const driver = await dynamoService.getDriverById(driverId);
        if (!driver) return res.status(404).json({ error: 'Driver not found' });

        // Load all bins and filter for driver's streets
        const allBins = await dynamoService.getAllBins();
        const driverBins = allBins.filter(bin => driver.assignedStreets.includes(bin.street));

        // Sort them for consistent viewing
        driverBins.sort((a, b) => a.binId.localeCompare(b.binId));

        res.json(driverBins);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.addAdHocBin = async (req, res) => {
    try {
        const { driverId, streetName, connectedTo, distance, fillLevel, lat, lng } = req.body;

        // 1. Add Bin
        const binId = `BIN-${Date.now()}`;
        const bin = {
            binId,
            street: streetName,
            fillLevel: parseFloat(fillLevel) || 100,
            fillRate: 1.0,
            latitude: parseFloat(lat),
            longitude: parseFloat(lng),
            lastUpdated: Date.now()
        };
        await dynamoService.putBin(bin);

        // 2. Add to RoadGraph
        const graph = await dynamoService.getRoadGraph();

        let newNodeConnections = {};
        newNodeConnections[connectedTo] = parseFloat(distance);

        let existingNodeConnections = graph[connectedTo] || {};
        existingNodeConnections[streetName] = parseFloat(distance);

        await dynamoService.putRoadGraphNode(streetName, newNodeConnections);
        await dynamoService.putRoadGraphNode(connectedTo, existingNodeConnections);

        // 3. Update Driver Assigned Streets
        const driver = await dynamoService.getDriverById(driverId);
        if (driver && !driver.assignedStreets.includes(streetName)) {
            driver.assignedStreets.push(streetName);
            await dynamoService.updateDriverStreets(driverId, driver.assignedStreets);
        }

        res.json({ success: true, bin });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
