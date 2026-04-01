require('dotenv').config();
require('aws-sdk/lib/maintenance_mode_message').suppress = true;
const AWS = require('aws-sdk');

AWS.config.update({
    region: process.env.AWS_REGION || 'us-east-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    sessionToken: process.env.AWS_SESSION_TOKEN
});

// Avoid failing locally without real credentials by mocking if not provided. This is helpful for a student demo.
const isLocalOnly = !process.env.AWS_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID.includes('your_');
if (isLocalOnly) {
    console.warn("⚠️  Running in LOCAL MOCK mode due to empty or default AWS credentials in .env");
}

module.exports = { AWS, isLocalOnly };
