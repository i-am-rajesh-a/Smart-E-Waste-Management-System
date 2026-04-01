require('dotenv').config({ path: '../.env' });
const { AWS } = require('../config/awsConfig');
const doc = new AWS.DynamoDB.DocumentClient();

const citiesData = [
    {
        city: 'Mumbai',
        driver: {
            driverId: 'DRV002', name: 'Rahul Mumbai', phone: '+918122433687',
            assignedStreets: ['Bandra West', 'Andheri East', 'Juhu Beach', 'Dadar'],
            dumpStore: 'Dharavi Dump Yard'
        },
        bins: [
            { binId: 'MUM-01', street: 'Bandra West', latitude: 19.0596, longitude: 72.8295, fillLevel: 80, fillRate: 1.2 },
            { binId: 'MUM-02', street: 'Andheri East', latitude: 19.1136, longitude: 72.8697, fillLevel: 90, fillRate: 2.0 },
            { binId: 'MUM-03', street: 'Juhu Beach', latitude: 19.0988, longitude: 72.8268, fillLevel: 75, fillRate: 1.5 },
            { binId: 'MUM-04', street: 'Dadar', latitude: 19.0178, longitude: 72.8478, fillLevel: 40, fillRate: 0.8 },
        ],
        graph: [
            { streetName: 'Bandra West', connections: { 'Andheri East': 7.0, 'Juhu Beach': 5.0, 'Dadar': 6.0, 'Dharavi Dump Yard': 4.0 } },
            { streetName: 'Andheri East', connections: { 'Bandra West': 7.0, 'Juhu Beach': 4.0, 'Dadar': 10.0, 'Dharavi Dump Yard': 8.0 } },
            { streetName: 'Juhu Beach', connections: { 'Andheri East': 4.0, 'Bandra West': 5.0, 'Dadar': 9.0, 'Dharavi Dump Yard': 7.0 } },
            { streetName: 'Dadar', connections: { 'Bandra West': 6.0, 'Andheri East': 10.0, 'Juhu Beach': 9.0, 'Dharavi Dump Yard': 5.0 } },
            { streetName: 'Dharavi Dump Yard', connections: {} }
        ]
    },
    {
        city: 'Bangalore',
        driver: {
            driverId: 'DRV003', name: 'Kiran Bangalore', phone: '+918122433687',
            assignedStreets: ['Koramangala', 'Indiranagar', 'Whitefield', 'MG Road'],
            dumpStore: 'Bellandur Dump Yard'
        },
        bins: [
            { binId: 'BLR-01', street: 'Koramangala', latitude: 12.9352, longitude: 77.6245, fillLevel: 85, fillRate: 1.5 },
            { binId: 'BLR-02', street: 'Indiranagar', latitude: 12.9784, longitude: 77.6408, fillLevel: 95, fillRate: 2.2 },
            { binId: 'BLR-03', street: 'Whitefield', latitude: 12.9698, longitude: 77.7499, fillLevel: 60, fillRate: 1.1 },
            { binId: 'BLR-04', street: 'MG Road', latitude: 12.9716, longitude: 77.5946, fillLevel: 80, fillRate: 1.8 }
        ],
        graph: [
            { streetName: 'Koramangala', connections: { 'Indiranagar': 5.0, 'Whitefield': 12.0, 'MG Road': 6.0, 'Bellandur Dump Yard': 4.0 } },
            { streetName: 'Indiranagar', connections: { 'Koramangala': 5.0, 'Whitefield': 10.0, 'MG Road': 4.0, 'Bellandur Dump Yard': 6.0 } },
            { streetName: 'Whitefield', connections: { 'Koramangala': 12.0, 'Indiranagar': 10.0, 'MG Road': 15.0, 'Bellandur Dump Yard': 8.0 } },
            { streetName: 'MG Road', connections: { 'Koramangala': 6.0, 'Indiranagar': 4.0, 'Whitefield': 15.0, 'Bellandur Dump Yard': 10.0 } },
            { streetName: 'Bellandur Dump Yard', connections: {} }
        ]
    },
    {
        city: 'Hyderabad',
        driver: {
            driverId: 'DRV004', name: 'Ravi Hyderabad', phone: '+918122433687',
            assignedStreets: ['Banjara Hills', 'Jubilee Hills', 'Hitec City', 'Madhapur'],
            dumpStore: 'Jawaharnagar Dump Yard'
        },
        bins: [
            { binId: 'HYD-01', street: 'Banjara Hills', latitude: 17.4156, longitude: 78.4347, fillLevel: 75, fillRate: 1.2 },
            { binId: 'HYD-02', street: 'Jubilee Hills', latitude: 17.4326, longitude: 78.4071, fillLevel: 85, fillRate: 1.5 },
            { binId: 'HYD-03', street: 'Hitec City', latitude: 17.4435, longitude: 78.3772, fillLevel: 90, fillRate: 2.0 },
            { binId: 'HYD-04', street: 'Madhapur', latitude: 17.4483, longitude: 78.3915, fillLevel: 65, fillRate: 1.0 }
        ],
        graph: [
            { streetName: 'Banjara Hills', connections: { 'Jubilee Hills': 3.0, 'Hitec City': 8.0, 'Madhapur': 7.0, 'Jawaharnagar Dump Yard': 15.0 } },
            { streetName: 'Jubilee Hills', connections: { 'Banjara Hills': 3.0, 'Hitec City': 5.0, 'Madhapur': 4.0, 'Jawaharnagar Dump Yard': 14.0 } },
            { streetName: 'Hitec City', connections: { 'Banjara Hills': 8.0, 'Jubilee Hills': 5.0, 'Madhapur': 2.0, 'Jawaharnagar Dump Yard': 20.0 } },
            { streetName: 'Madhapur', connections: { 'Banjara Hills': 7.0, 'Jubilee Hills': 4.0, 'Hitec City': 2.0, 'Jawaharnagar Dump Yard': 19.0 } },
            { streetName: 'Jawaharnagar Dump Yard', connections: {} }
        ]
    }
];

async function seed() {
    console.log("Seeding new cities to AWS DynamoDB...");
    for (let data of citiesData) {
        // Driver
        await doc.put({ TableName: 'Drivers', Item: data.driver }).promise();
        console.log(`Seeded Driver ${data.driver.driverId} - ${data.city}`);

        // Bins
        for (let bin of data.bins) {
            bin.lastUpdated = Date.now();
            await doc.put({ TableName: 'BinsLatest', Item: bin }).promise();
        }
        console.log(`Seeded ${data.bins.length} bins for ${data.city}`);

        // Graph
        for (let node of data.graph) {
            await doc.put({ TableName: 'RoadGraph', Item: node }).promise();
        }
        console.log(`Seeded Graph nodes for ${data.city}`);
    }
    console.log("Seeding complete!");
}

seed().catch(console.error);
