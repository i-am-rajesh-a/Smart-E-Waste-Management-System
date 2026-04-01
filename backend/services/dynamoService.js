const { AWS, isLocalOnly } = require('../config/awsConfig');

const dynamodb = new AWS.DynamoDB.DocumentClient();

let forceMockReads = false;

// In-Memory mock database for student demo running without AWS credentials
let mockDB = {
    Drivers: [
        {
            driverId: "DRV001", name: "Sabthagiri", phone: "+918122433687",
            assignedStreets: ["Guindy Main Road", "Guindy 2nd Street", "Saidapet West"],
            dumpStore: "Perungudi Dump Yard"
        },
        {
            driverId: 'DRV002', name: 'Rahul Mumbai', phone: '+918122433687',
            assignedStreets: ['Bandra West', 'Andheri East', 'Juhu Beach', 'Dadar'],
            dumpStore: 'Dharavi Dump Yard'
        },
        {
            driverId: 'DRV003', name: 'Kiran Bangalore', phone: '+918122433687',
            assignedStreets: ['Koramangala', 'Indiranagar', 'Whitefield', 'MG Road'],
            dumpStore: 'Bellandur Dump Yard'
        },
        {
            driverId: 'DRV004', name: 'Ravi Hyderabad', phone: '+918122433687',
            assignedStreets: ['Banjara Hills', 'Jubilee Hills', 'Hitec City', 'Madhapur'],
            dumpStore: 'Jawaharnagar Dump Yard'
        }
    ],
    BinsLatest: [
        { binId: "BIN-01", street: "Guindy Main Road", latitude: 13.0067, longitude: 80.2206, fillLevel: 45, fillRate: 0.5 },
        { binId: "BIN-02", street: "Guindy Main Road", latitude: 13.0070, longitude: 80.2210, fillLevel: 65, fillRate: 1.2 },
        { binId: "BIN-03", street: "Guindy 2nd Street", latitude: 13.0080, longitude: 80.2220, fillLevel: 85, fillRate: 0.8 },
        { binId: "BIN-04", street: "Guindy 2nd Street", latitude: 13.0085, longitude: 80.2225, fillLevel: 20, fillRate: 0.2 },
        { binId: "BIN-05", street: "Saidapet West", latitude: 13.0100, longitude: 80.2250, fillLevel: 95, fillRate: 2.0 },
        { binId: "BIN-06", street: "Saidapet West", latitude: 13.0110, longitude: 80.2260, fillLevel: 50, fillRate: 0.7 },
        { binId: "BIN-07", street: "Adyar 1st Avenue", latitude: 13.0011, longitude: 80.2501, fillLevel: 75, fillRate: 1.1 },
        { binId: "BIN-08", street: "Velachery Main Road", latitude: 12.9801, longitude: 80.2221, fillLevel: 90, fillRate: 1.8 },
        { binId: "BIN-09", street: "Besant Nagar Beach Road", latitude: 12.9951, longitude: 80.2651, fillLevel: 30, fillRate: 0.5 },
        { binId: "BIN-10", street: "Perungudi Estate", latitude: 12.9551, longitude: 80.2351, fillLevel: 80, fillRate: 1.0 },
        { binId: 'MUM-01', street: 'Bandra West', latitude: 19.0596, longitude: 72.8295, fillLevel: 80, fillRate: 1.2 },
        { binId: 'MUM-02', street: 'Andheri East', latitude: 19.1136, longitude: 72.8697, fillLevel: 90, fillRate: 2.0 },
        { binId: 'MUM-03', street: 'Juhu Beach', latitude: 19.0988, longitude: 72.8268, fillLevel: 75, fillRate: 1.5 },
        { binId: 'MUM-04', street: 'Dadar', latitude: 19.0178, longitude: 72.8478, fillLevel: 40, fillRate: 0.8 },
        { binId: 'MUM-05', street: 'Dadar', latitude: 19.0185, longitude: 72.8485, fillLevel: 88, fillRate: 1.3 },
        { binId: 'MUM-06', street: 'Bandra West', latitude: 19.0601, longitude: 72.8300, fillLevel: 60, fillRate: 0.9 },
        { binId: 'BLR-01', street: 'Koramangala', latitude: 12.9352, longitude: 77.6245, fillLevel: 85, fillRate: 1.5 },
        { binId: 'BLR-02', street: 'Indiranagar', latitude: 12.9784, longitude: 77.6408, fillLevel: 95, fillRate: 2.2 },
        { binId: 'BLR-03', street: 'Whitefield', latitude: 12.9698, longitude: 77.7499, fillLevel: 60, fillRate: 1.1 },
        { binId: 'BLR-04', street: 'MG Road', latitude: 12.9716, longitude: 77.5946, fillLevel: 80, fillRate: 1.8 },
        { binId: 'BLR-05', street: 'Koramangala', latitude: 12.9360, longitude: 77.6250, fillLevel: 72, fillRate: 1.2 },
        { binId: 'BLR-06', street: 'Indiranagar', latitude: 12.9790, longitude: 77.6415, fillLevel: 45, fillRate: 0.8 },
        { binId: 'HYD-01', street: 'Banjara Hills', latitude: 17.4156, longitude: 78.4347, fillLevel: 75, fillRate: 1.2 },
        { binId: 'HYD-02', street: 'Jubilee Hills', latitude: 17.4326, longitude: 78.4071, fillLevel: 85, fillRate: 1.5 },
        { binId: 'HYD-03', street: 'Hitec City', latitude: 17.4435, longitude: 78.3772, fillLevel: 90, fillRate: 2.0 },
        { binId: 'HYD-04', street: 'Madhapur', latitude: 17.4483, longitude: 78.3915, fillLevel: 65, fillRate: 1.0 },
        { binId: 'HYD-05', street: 'Banjara Hills', latitude: 17.4165, longitude: 78.4355, fillLevel: 88, fillRate: 1.6 },
        { binId: 'HYD-06', street: 'Hitec City', latitude: 17.4445, longitude: 78.3780, fillLevel: 50, fillRate: 0.9 }
    ],
    RoadGraph: [
        { streetName: "Driver Start", connections: { "Guindy Main Road": 1.0, "Guindy 2nd Street": 1.5, "Saidapet West": 2.0 } },
        { streetName: "Guindy Main Road", connections: { "Guindy 2nd Street": 2.5, "Saidapet West": 4.0, "Taramani Link Road": 3.5, "Perungudi Dump Yard": 10.0 } },
        { streetName: "Guindy 2nd Street", connections: { "Guindy Main Road": 2.5, "Saidapet West": 1.2, "Perungudi Dump Yard": 9.5 } },
        { streetName: "Saidapet West", connections: { "Guindy Main Road": 4.0, "Guindy 2nd Street": 1.2, "Adyar 1st Avenue": 2.0, "Perungudi Dump Yard": 8.0 } },
        { streetName: "Adyar 1st Avenue", connections: { "Saidapet West": 2.0, "Besant Nagar Beach Road": 1.5, "OMR Toll Plaza": 5.0, "Perungudi Dump Yard": 7.0 } },
        { streetName: "Besant Nagar Beach Road", connections: { "Adyar 1st Avenue": 1.5, "Velachery Main Road": 4.0, "Perungudi Dump Yard": 6.5 } },
        { streetName: "Velachery Main Road", connections: { "Besant Nagar Beach Road": 4.0, "Thiruvanmiyur RTO Road": 2.5, "Perungudi Dump Yard": 8.0 } },
        { streetName: "Thiruvanmiyur RTO Road", connections: { "Velachery Main Road": 2.5, "OMR Toll Plaza": 3.0, "Perungudi Dump Yard": 5.0 } },
        { streetName: "OMR Toll Plaza", connections: { "Thiruvanmiyur RTO Road": 3.0, "Adyar 1st Avenue": 5.0, "Perungudi Estate": 1.5, "Perungudi Dump Yard": 4.0 } },
        { streetName: "Perungudi Estate", connections: { "OMR Toll Plaza": 1.5, "Taramani Link Road": 2.0, "Perungudi Dump Yard": 3.0 } },
        { streetName: "Taramani Link Road", connections: { "Perungudi Estate": 2.0, "Guindy Main Road": 3.5, "Perungudi Dump Yard": 4.5 } },
        { streetName: "Perungudi Dump Yard", connections: {} },
        { streetName: 'Bandra West', connections: { 'Andheri East': 7.0, 'Juhu Beach': 5.0, 'Dadar': 6.0, 'Dharavi Dump Yard': 4.0 } },
        { streetName: 'Andheri East', connections: { 'Bandra West': 7.0, 'Juhu Beach': 4.0, 'Dadar': 10.0, 'Dharavi Dump Yard': 8.0 } },
        { streetName: 'Juhu Beach', connections: { 'Andheri East': 4.0, 'Bandra West': 5.0, 'Dadar': 9.0, 'Dharavi Dump Yard': 7.0 } },
        { streetName: 'Dadar', connections: { 'Bandra West': 6.0, 'Andheri East': 10.0, 'Juhu Beach': 9.0, 'Dharavi Dump Yard': 5.0 } },
        { streetName: 'Dharavi Dump Yard', connections: {} },
        { streetName: 'Koramangala', connections: { 'Indiranagar': 5.0, 'Whitefield': 12.0, 'MG Road': 6.0, 'Bellandur Dump Yard': 4.0 } },
        { streetName: 'Indiranagar', connections: { 'Koramangala': 5.0, 'Whitefield': 10.0, 'MG Road': 4.0, 'Bellandur Dump Yard': 6.0 } },
        { streetName: 'Whitefield', connections: { 'Koramangala': 12.0, 'Indiranagar': 10.0, 'MG Road': 15.0, 'Bellandur Dump Yard': 8.0 } },
        { streetName: 'MG Road', connections: { 'Koramangala': 6.0, 'Indiranagar': 4.0, 'Whitefield': 15.0, 'Bellandur Dump Yard': 10.0 } },
        { streetName: 'Bellandur Dump Yard', connections: {} },
        { streetName: 'Banjara Hills', connections: { 'Jubilee Hills': 3.0, 'Hitec City': 8.0, 'Madhapur': 7.0, 'Jawaharnagar Dump Yard': 15.0 } },
        { streetName: 'Jubilee Hills', connections: { 'Banjara Hills': 3.0, 'Hitec City': 5.0, 'Madhapur': 4.0, 'Jawaharnagar Dump Yard': 14.0 } },
        { streetName: 'Hitec City', connections: { 'Banjara Hills': 8.0, 'Jubilee Hills': 5.0, 'Madhapur': 2.0, 'Jawaharnagar Dump Yard': 20.0 } },
        { streetName: 'Madhapur', connections: { 'Banjara Hills': 7.0, 'Jubilee Hills': 4.0, 'Hitec City': 2.0, 'Jawaharnagar Dump Yard': 19.0 } },
        { streetName: 'Jawaharnagar Dump Yard', connections: {} }
    ]
};

async function getDriverById(driverId) {
    try {
        const cities = await getAllCities();
        const city = cities.find(c => c.driverId === driverId);

        if (city) {
            return {
                driverId: city.driverId,
                name: city.cityName + " Driver",
                phone: "+918122433687",
                assignedStreets: city.availableStreets || [],
                dumpStore: city.dumpStore
            };
        }
    } catch (e) { }

    // Fallback if not mapped
    const fallback = mockDB.Drivers.find(d => d.driverId === driverId);
    return fallback || {
        driverId: driverId,
        name: "Unknown Driver",
        phone: "+910000000000",
        assignedStreets: [],
        dumpStore: "Unknown Dump Yard"
    };
}

async function getAllBins() {
    if (isLocalOnly) return mockDB.BinsLatest;

    try {
        const data = await dynamodb.scan({ TableName: 'BinsLatest' }).promise();
        if (data.Items && data.Items.length > 0) {
            mockDB.BinsLatest = data.Items; // maintain local mock just in case
            return data.Items;
        }
        return mockDB.BinsLatest;
    } catch (e) {
        return mockDB.BinsLatest;
    }
}

async function putBin(bin) {
    // ALWAYS update mockDB just in case we fall back locally
    const index = mockDB.BinsLatest.findIndex(b => b.binId === bin.binId);
    if (index !== -1) mockDB.BinsLatest[index] = bin;
    else mockDB.BinsLatest.push(bin);

    if (isLocalOnly) return bin;

    try {
        await dynamodb.put({ TableName: 'BinsLatest', Item: bin }).promise();
    } catch (e) {
        // Silently failover
    }
    return bin;
}

async function getRoadGraph() {
    if (isLocalOnly) {
        let graph = {};
        mockDB.RoadGraph.forEach(r => { graph[r.streetName] = r.connections; });
        return graph;
    }
    try {
        const data = await dynamodb.scan({ TableName: 'RoadGraph' }).promise();
        let graph = {};
        if (data.Items && data.Items.length > 0) {
            data.Items.forEach(item => { graph[item.streetName] = item.connections; });
            return graph;
        }
        // Fallback initialization
        mockDB.RoadGraph.forEach(r => { graph[r.streetName] = r.connections; });
        return graph;
    } catch (e) {
        let graph = {};
        mockDB.RoadGraph.forEach(r => { graph[r.streetName] = r.connections; });
        return graph;
    }
}

async function putRoadGraphNode(streetName, connections) {
    let existing = mockDB.RoadGraph.find(r => r.streetName === streetName);
    if (existing) existing.connections = connections;
    else mockDB.RoadGraph.push({ streetName, connections });

    if (isLocalOnly) return;

    try {
        await dynamodb.put({ TableName: 'RoadGraph', Item: { streetName, connections } }).promise();
    } catch (e) {
        // Failover
    }
}

async function updateDriverStreets(driverId, assignedStreets) {
    let driver = mockDB.Drivers.find(d => d.driverId === driverId);
    if (driver) driver.assignedStreets = assignedStreets;

    if (isLocalOnly) return;

    try {
        await dynamodb.update({
            TableName: 'Drivers',
            Key: { driverId },
            UpdateExpression: 'set assignedStreets = :s',
            ExpressionAttributeValues: { ':s': assignedStreets }
        }).promise();
    } catch (e) {
        // Failover
    }
}

let mockCities = [
    { cityId: 'chennai', cityName: 'Chennai', driverId: 'DRV001', dumpStore: 'Perungudi Dump Yard', availableStreets: ['Guindy Main Road', 'Guindy 2nd Street', 'Saidapet West', 'Adyar 1st Avenue', 'Velachery Main Road', 'Besant Nagar Beach Road', 'OMR Toll Plaza', 'Thiruvanmiyur RTO Road', 'Taramani Link Road', 'Perungudi Estate'] },
    { cityId: 'mumbai', cityName: 'Mumbai', driverId: 'DRV002', dumpStore: 'Dharavi Dump Yard', availableStreets: ['Bandra West', 'Andheri East', 'Juhu Beach', 'Dadar'] },
    { cityId: 'bangalore', cityName: 'Bangalore', driverId: 'DRV003', dumpStore: 'Bellandur Dump Yard', availableStreets: ['Koramangala', 'Indiranagar', 'Whitefield', 'MG Road'] },
    { cityId: 'hyderabad', cityName: 'Hyderabad', driverId: 'DRV004', dumpStore: 'Jawaharnagar Dump Yard', availableStreets: ['Banjara Hills', 'Jubilee Hills', 'Hitec City', 'Madhapur'] }
];

async function getAllCities() {
    if (isLocalOnly) {
        return mockCities; // Offline local system mock data
    }
    try {
        // ALWAYS attempt to fetch the live AWS schema
        const data = await dynamodb.scan({ TableName: 'OperationCities' }).promise();
        if (data.Items && data.Items.length > 0) {
            // Update our mock fallback array behind the scenes just in case it drops later
            mockCities = data.Items;
            return data.Items;
        }
        return mockCities;
    } catch (e) {
        console.error("⚠️ DynamoDB OperationCities Sync Failed (using cache):", e.message);
        return mockCities;
    }
}

async function putCity(city) {
    const existingIndex = mockCities.findIndex(c => c.cityId === city.cityId);
    if (existingIndex > -1) mockCities[existingIndex] = city;
    else mockCities.push(city);

    // Auto-generate or update the Auth account for this driver if assigned
    if (city.driverId) {
        const uIdx = mockUsers.findIndex(u => u.username === city.driverId);
        const newUser = { username: city.driverId, password: "driverpassword", role: "driver", name: city.cityName + " Driver", driverId: city.driverId };
        if (uIdx > -1) mockUsers[uIdx] = newUser;
        else mockUsers.push(newUser);

        if (!isLocalOnly) {
            try {
                await dynamodb.put({ TableName: 'AuthUsers', Item: newUser }).promise();
            } catch (e) {
                console.error("DynamoDB AuthUsers save failed:", e.message);
            }
        }
    }

    if (isLocalOnly) return city;

    try {
        await dynamodb.put({ TableName: 'OperationCities', Item: city }).promise();
    } catch (e) {
        console.error("DynamoDB putCity Failed:", e);
        forceMockReads = true;
    }
    return city;
}

async function deleteCity(cityId) {
    mockCities = mockCities.filter(c => c.cityId !== cityId);

    if (isLocalOnly) return;

    try {
        await dynamodb.delete({ TableName: 'OperationCities', Key: { cityId } }).promise();
    } catch (e) {
        forceMockReads = true;
    }
}
let mockUsers = [
    { username: "admin", password: "adminpassword", role: "admin", name: "System Admin" },
    { username: "DRV001", password: "driverpassword", role: "driver", name: "Chennai Driver", driverId: "DRV001" },
    { username: "DRV002", password: "driverpassword", role: "driver", name: "Mumbai Driver", driverId: "DRV002" },
    { username: "DRV003", password: "driverpassword", role: "driver", name: "Bangalore Driver", driverId: "DRV003" },
    { username: "DRV004", password: "driverpassword", role: "driver", name: "Hyderabad Driver", driverId: "DRV004" }
];

async function authUser(username, password) {
    if (isLocalOnly) {
        return mockUsers.find(u => u.username === username && u.password === password) || null;
    }

    try {
        const data = await dynamodb.get({ TableName: 'AuthUsers', Key: { username } }).promise();
        if (data.Item && data.Item.password === password) {
            return data.Item;
        }
        return null;
    } catch (e) {
        return mockUsers.find(u => u.username === username && u.password === password) || null;
    }
}

async function updateUserPassword(username, newPassword) {
    const user = mockUsers.find(u => u.username === username);
    if (user) {
        user.password = newPassword;
    }

    if (isLocalOnly) return;

    try {
        await dynamodb.update({
            TableName: 'AuthUsers',
            Key: { username },
            UpdateExpression: 'set password = :p',
            ExpressionAttributeValues: { ':p': newPassword }
        }).promise();
    } catch (e) {
        console.error("DynamoDB AuthUsers password update failed:", e.message);
    }
}

// Internal Self-Sustaining IoT Simulator
// This routine runs internally inside the api server to guarantee continuous realtime UI updates natively.
// It uses putBin to ensure both AWS DynamoDB and the local mockDB are kept in perfect sync.
setInterval(async () => {
    for (let i = 0; i < mockDB.BinsLatest.length; i++) {
        let bin = mockDB.BinsLatest[i];
        const increment = parseFloat((Math.random() * 5).toFixed(2));
        bin.fillLevel = parseFloat(bin.fillLevel || 0) + increment;
        bin.fillRate = parseFloat((Math.random() * 1.5).toFixed(2));
        if (bin.fillLevel >= 105) bin.fillLevel = 0;
        bin.lastUpdated = Date.now();

        // Push securely to AWS if active, otherwise saves to mock local state
        await putBin(bin).catch(() => { });
    }
}, 4000);

module.exports = {
    getDriverById,
    getAllBins,
    putBin,
    getRoadGraph,
    putRoadGraphNode,
    updateDriverStreets,
    getAllCities,
    putCity,
    deleteCity,
    authUser,
    updateUserPassword,
    mockUsers
};
