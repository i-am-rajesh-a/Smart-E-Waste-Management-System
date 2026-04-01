require('dotenv').config({ path: '.env' });
require('aws-sdk/lib/maintenance_mode_message').suppress = true;
const AWS = require('aws-sdk');

AWS.config.update({
    region: process.env.AWS_REGION || 'us-east-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    sessionToken: process.env.AWS_SESSION_TOKEN
});

const doc = new AWS.DynamoDB.DocumentClient();

const binsToSeed = [
    // CHENNAI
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

    // MUMBAI
    { binId: 'MUM-01', street: 'Bandra West', latitude: 19.0596, longitude: 72.8295, fillLevel: 80, fillRate: 1.2 },
    { binId: 'MUM-02', street: 'Andheri East', latitude: 19.1136, longitude: 72.8697, fillLevel: 90, fillRate: 2.0 },
    { binId: 'MUM-03', street: 'Juhu Beach', latitude: 19.0988, longitude: 72.8268, fillLevel: 75, fillRate: 1.5 },
    { binId: 'MUM-04', street: 'Dadar', latitude: 19.0178, longitude: 72.8478, fillLevel: 40, fillRate: 0.8 },
    { binId: 'MUM-05', street: 'Dadar', latitude: 19.0185, longitude: 72.8485, fillLevel: 88, fillRate: 1.3 },
    { binId: 'MUM-06', street: 'Bandra West', latitude: 19.0601, longitude: 72.8300, fillLevel: 60, fillRate: 0.9 },

    // BANGALORE
    { binId: 'BLR-01', street: 'Koramangala', latitude: 12.9352, longitude: 77.6245, fillLevel: 85, fillRate: 1.5 },
    { binId: 'BLR-02', street: 'Indiranagar', latitude: 12.9784, longitude: 77.6408, fillLevel: 95, fillRate: 2.2 },
    { binId: 'BLR-03', street: 'Whitefield', latitude: 12.9698, longitude: 77.7499, fillLevel: 60, fillRate: 1.1 },
    { binId: 'BLR-04', street: 'MG Road', latitude: 12.9716, longitude: 77.5946, fillLevel: 80, fillRate: 1.8 },
    { binId: 'BLR-05', street: 'Koramangala', latitude: 12.9360, longitude: 77.6250, fillLevel: 72, fillRate: 1.2 },
    { binId: 'BLR-06', street: 'Indiranagar', latitude: 12.9790, longitude: 77.6415, fillLevel: 45, fillRate: 0.8 },

    // HYDERABAD
    { binId: 'HYD-01', street: 'Banjara Hills', latitude: 17.4156, longitude: 78.4347, fillLevel: 75, fillRate: 1.2 },
    { binId: 'HYD-02', street: 'Jubilee Hills', latitude: 17.4326, longitude: 78.4071, fillLevel: 85, fillRate: 1.5 },
    { binId: 'HYD-03', street: 'Hitec City', latitude: 17.4435, longitude: 78.3772, fillLevel: 90, fillRate: 2.0 },
    { binId: 'HYD-04', street: 'Madhapur', latitude: 17.4483, longitude: 78.3915, fillLevel: 65, fillRate: 1.0 },
    { binId: 'HYD-05', street: 'Banjara Hills', latitude: 17.4165, longitude: 78.4355, fillLevel: 88, fillRate: 1.6 },
    { binId: 'HYD-06', street: 'Hitec City', latitude: 17.4445, longitude: 78.3780, fillLevel: 50, fillRate: 0.9 }
].map(b => ({ ...b, lastUpdated: Date.now() }));

async function seedBins() {
    console.log("Seeding BinsLatest table in DynamoDB...");
    for (let bin of binsToSeed) {
        try {
            await doc.put({ TableName: 'BinsLatest', Item: bin }).promise();
            console.log(`✅ Seeded ${bin.binId} (${bin.street})`);
        } catch (e) {
            console.error(`❌ Failed to seed ${bin.binId}:`, e.message);
        }
    }
    console.log("Finished seeding bins!");
}

seedBins();
