const dynamoService = require('../services/dynamoService');
const snsService = require('../services/snsService');
const { filterAndPrioritizeBins } = require('../utils/optimizationEngine');
const { computeShortestPath } = require('../utils/dijkstra');

exports.computeRoute = async (req, res) => {
    try {
        const { driverId, currentStreet, optionalStreet } = req.body;
        if (!driverId || !currentStreet) {
            return res.status(400).json({ error: "Missing driverId or currentStreet" });
        }

        // 1. Fetch data
        const driver = await dynamoService.getDriverById(driverId);
        if (!driver) return res.status(404).json({ error: "Driver not found" });

        const allBins = await dynamoService.getAllBins();
        const roadGraph = await dynamoService.getRoadGraph();

        // 2. Optimization Engine: Filter by street and threshold, then prioritize
        let priorityBins = filterAndPrioritizeBins(allBins, driver.assignedStreets, 70);

        // Optional Street Addition logic: If input exists in the Road Graph network, force visit
        if (optionalStreet && roadGraph[optionalStreet]) {
            priorityBins.push({
                binId: "ADHOC-BIN",
                street: optionalStreet,
                fillLevel: 100,
                fillRate: 1.0,
                isAdhoc: true
            });
        }

        if (priorityBins.length === 0) {
            return res.json({
                message: "No bins require collection in your assigned streets.",
                selectedBins: [],
                orderedRoute: [],
                estimatedDistance: 0,
                smsStatus: "Not sent"
            });
        }

        // 3. Routing Algorithm (Nearest Neighbor Spatial Approach)
        let orderedRoute = [currentStreet]; // Start from current street
        let selectedBinsStr = [];
        let totalDistance = 0;
        let currentNode = currentStreet;

        let unvisitedBins = [...priorityBins];
        let visitOrder = [];

        while (unvisitedBins.length > 0) {
            let nearestBin = null;
            let shortestDist = Infinity;
            let bestPath = null;
            let nearestIndex = -1;

            for (let i = 0; i < unvisitedBins.length; i++) {
                const bin = unvisitedBins[i];

                // If the next bin is on the exact same street, distance is 0.
                if (currentNode === bin.street) {
                    nearestBin = bin;
                    shortestDist = 0;
                    bestPath = [];
                    nearestIndex = i;
                    break; // Immediate skip to this bin
                }

                const { path, distance } = computeShortestPath(roadGraph, currentNode, bin.street);
                if (distance < shortestDist) {
                    shortestDist = distance;
                    nearestBin = bin;
                    bestPath = path;
                    nearestIndex = i;
                }
            }

            // Safety check: if no reachable bin was found (isolated graph node)
            if (!nearestBin) {
                console.warn(`Routing Warning: Cannot find any road path from '${currentNode}' to remaining bins:`, unvisitedBins.map(b => b.street));
                break;
            }

            // Committing to the nearest bin found
            selectedBinsStr.push(nearestBin.binId);
            visitOrder.push(nearestBin);

            // Append path steps if we had to move to a new street
            // (Exclude first node of bestPath since it is already the end of our orderedRoute)
            if (shortestDist > 0 && bestPath && bestPath.length > 1) {
                orderedRoute = orderedRoute.concat(bestPath.slice(1));
                totalDistance += shortestDist;
            }

            currentNode = nearestBin.street;
            unvisitedBins.splice(nearestIndex, 1);
        }

        const targetDumpStore = driver.dumpStore || "Perungudi Dump Yard";

        // Final leg: Go to Dump Store
        if (currentNode !== targetDumpStore) {
            const finalLeg = computeShortestPath(roadGraph, currentNode, targetDumpStore);
            if (finalLeg.path && finalLeg.path.length > 1) {
                orderedRoute = orderedRoute.concat(finalLeg.path.slice(1));
                totalDistance += finalLeg.distance;
            }
        }

        // 4. Send SMS
        let smsMessage = "Smart Waste Route:\nCollect from:\n";
        visitOrder.forEach((b, i) => {
            smsMessage += `${i + 1}. ${b.street} (${b.binId})\n`;
        });
        smsMessage += `\nThen deposit at ${targetDumpStore}. Driver: ${driver.name || 'Sabthagiri'}.`;

        let smsStatus = "Failed";
        try {
            await snsService.sendSMS(driver.phone, smsMessage);
            smsStatus = "Sent successfully";
        } catch (e) {
            console.error("SNS Error:", e);
            smsStatus = "Error sending SMS";
        }

        // Build coordinate map dynamically
        let routeCoordinates = {
            // Chennai Master
            "Driver Start": [13.0101, 80.2156],
            "Guindy Main Road": [13.0101, 80.2156],
            "Guindy 2nd Street": [13.0085, 80.2225],
            "Saidapet West": [13.0211, 80.2211],
            "Adyar 1st Avenue": [13.0011, 80.2501],
            "Besant Nagar Beach Road": [12.9951, 80.2651],
            "Velachery Main Road": [12.9801, 80.2221],
            "Thiruvanmiyur RTO Road": [12.9821, 80.2581],
            "OMR Toll Plaza": [12.9651, 80.2401],
            "Taramani Link Road": [12.9851, 80.2351],
            "Perungudi Estate": [12.9551, 80.2351],
            "Perungudi Dump Yard": [12.9150, 80.2320],
            // Mumbai Master
            "Bandra West": [19.0596, 72.8295],
            "Andheri East": [19.1136, 72.8697],
            "Juhu Beach": [19.0988, 72.8268],
            "Dadar": [19.0178, 72.8478],
            "Dharavi Dump Yard": [19.0380, 72.8538],
            // Bangalore Master
            "Koramangala": [12.9352, 77.6245],
            "Indiranagar": [12.9784, 77.6408],
            "Whitefield": [12.9698, 77.7499],
            "MG Road": [12.9716, 77.5946],
            "Bellandur Dump Yard": [12.9285, 77.6653],
            // Hyderabad Master
            "Banjara Hills": [17.4156, 78.4347],
            "Jubilee Hills": [17.4326, 78.4071],
            "Hitec City": [17.4435, 78.3772],
            "Madhapur": [17.4483, 78.3915],
            "Jawaharnagar Dump Yard": [17.5144, 78.5866]
        };

        // Merge runtime bins over defaults 
        allBins.forEach(b => {
            if (b.latitude && b.longitude) {
                routeCoordinates[b.street] = [b.latitude, b.longitude];
            }
        });

        // 5. Respond
        res.json({
            selectedBins: selectedBinsStr,
            collectionStreets: visitOrder.map(b => b.street),
            orderedRoute: orderedRoute,
            estimatedDistance: parseFloat(totalDistance.toFixed(2)),
            smsStatus,
            routeCoordinates
        });

    } catch (error) {
        console.error("Route Error:", error);
        res.status(500).json({ error: error.message });
    }
};

exports.emailRoute = async (req, res) => {
    try {
        const { email, driverId, routeResult } = req.body;
        if (!email || !routeResult) {
            return res.status(400).json({ error: "Missing email or route data" });
        }

        const driver = await dynamoService.getDriverById(driverId);
        const driverName = driver ? driver.name : "Driver";

        const subject = `Optimized Waste Route for ${driverName}`;
        const message = `
Hello ${driverName},

Here is your optimized electronic waste routing path generated by the Smart Waste System.

Estimated Total Distance: ${routeResult.estimatedDistance} km
Total Bins to Service: ${routeResult.selectedBins?.length || 0}

📍 ROUTE NAVIGATION:
${routeResult.orderedRoute?.join(' ➔ ') || 'No route generated'}

Detailed Bins:
${routeResult.selectedBins?.join('\n') || 'None'}

Drive safely!
Smart Waste Management System
        `.trim();

        await snsService.sendEmail(email, subject, message);

        res.json({ success: true, message: "Route payload sent successfully via SNS" });
    } catch (e) {
        if (e.message === "CONFIRMATION_REQUIRED") {
            return res.status(202).json({ success: false, message: "Subscription link sent! Please check your inbox to confirm, then click Send Email again." });
        } else if (e.message === "PENDING_CONFIRMATION") {
            return res.status(202).json({ success: false, message: "Awaiting confirmation. Please click the link in your email and then click Send Email again." });
        }

        console.error("Email Route Error:", e);
        res.status(500).json({ error: e.message });
    }
};
