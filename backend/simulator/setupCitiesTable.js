require('dotenv').config({ path: '../.env' });
const { AWS } = require('../config/awsConfig');

const dynamodb = new AWS.DynamoDB();
const doc = new AWS.DynamoDB.DocumentClient();

const TABLE_NAME = 'OperationCities';

const citiesData = [
    {
        cityId: 'chennai',
        cityName: 'Chennai',
        driverId: 'DRV001',
        dumpStore: 'Perungudi Dump Yard',
        availableStreets: ['Guindy Main Road', 'Guindy 2nd Street', 'Saidapet West', 'Adyar 1st Avenue', 'Velachery Main Road', 'Besant Nagar Beach Road', 'OMR Toll Plaza', 'Thiruvanmiyur RTO Road', 'Taramani Link Road', 'Perungudi Estate']
    },
    {
        cityId: 'mumbai',
        cityName: 'Mumbai',
        driverId: 'DRV002',
        dumpStore: 'Dharavi Dump Yard',
        availableStreets: ['Bandra West', 'Andheri East', 'Juhu Beach', 'Dadar']
    },
    {
        cityId: 'bangalore',
        cityName: 'Bangalore',
        driverId: 'DRV003',
        dumpStore: 'Bellandur Dump Yard',
        availableStreets: ['Koramangala', 'Indiranagar', 'Whitefield', 'MG Road']
    },
    {
        cityId: 'hyderabad',
        cityName: 'Hyderabad',
        driverId: 'DRV004',
        dumpStore: 'Jawaharnagar Dump Yard',
        availableStreets: ['Banjara Hills', 'Jubilee Hills', 'Hitec City', 'Madhapur']
    }
];

async function setup() {
    console.log(`Setting up ${TABLE_NAME} Table...`);
    try {
        await dynamodb.createTable({
            TableName: TABLE_NAME,
            KeySchema: [{ AttributeName: 'cityId', KeyType: 'HASH' }],
            AttributeDefinitions: [{ AttributeName: 'cityId', AttributeType: 'S' }],
            BillingMode: 'PAY_PER_REQUEST'
        }).promise();
        console.log("Table creation initiated, waiting 5 seconds for AWS mapping...");
        await new Promise(r => setTimeout(r, 5000));
    } catch (e) {
        if (e.code === 'ResourceInUseException') {
            console.log("Table already exists. Proceeding to seed...");
        } else {
            console.error("Create table failed:", e.message);
            return;
        }
    }

    for (let city of citiesData) {
        try {
            await doc.put({ TableName: TABLE_NAME, Item: city }).promise();
            console.log(`Successfully seeded city: ${city.cityName}`);
        } catch (e) {
            console.log(`AWS Write blocked on ${city.cityName}? - `, e.message);
        }
    }
    console.log("Done!");
}

setup();
