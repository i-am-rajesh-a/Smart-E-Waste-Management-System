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

const RoadGraphData = [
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
];

async function seedGraph() {
    console.log("Seeding RoadGraph table in DynamoDB...");
    for (let node of RoadGraphData) {
        try {
            await doc.put({ TableName: 'RoadGraph', Item: node }).promise();
            console.log(`✅ Seeded ${node.streetName}`);
        } catch (e) {
            console.error(`❌ Failed to seed ${node.streetName}:`, e.message);
        }
    }
    console.log("Finished seeding RoadGraph!");
}

seedGraph();
