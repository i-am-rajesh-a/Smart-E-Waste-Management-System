const dynamoService = require('../services/dynamoService');

console.log("🚀 Starting IoT Sensor Data Generation Simulation...");

setInterval(async () => {
    try {
        // Fetch all active bins from across ALL cities
        const activeBins = await dynamoService.getAllBins();

        for (let i = 0; i < activeBins.length; i++) {
            let bin = activeBins[i];

            // Randomly simulate fill level increasing
            const increment = parseFloat((Math.random() * 5).toFixed(2));
            bin.fillLevel = parseFloat(bin.fillLevel || 0) + increment;
            bin.fillRate = parseFloat((Math.random() * 1.5).toFixed(2));

            // If > 100, truck magically cleared it or it overflowed. Reset for demo purposes.
            if (bin.fillLevel >= 105) {
                bin.fillLevel = 0;
            }

            // Put to DB (overwrites Latest)
            const updatedBin = {
                ...bin,
                lastUpdated: Date.now()
            };

            try {
                await dynamoService.putBin(updatedBin);
            } catch (e) {
                // Silently swallow any straggling simulator issues
            }
        }
        console.log(`[${new Date().toLocaleTimeString()}] System: Synced ${activeBins.length} synthetic IoT bin updates to Cloud Native / Mock Storage.`);
    } catch (err) {
        console.error("Generator loop error:", err);
    }
}, 5000); // 5 sec interval for fast demo changes
