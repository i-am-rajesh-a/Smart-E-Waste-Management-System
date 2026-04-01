const { AWS, isLocalOnly } = require('../config/awsConfig');

const sns = new AWS.SNS();

async function sendSMS(phone, message) {
    if (isLocalOnly) {
        console.log(`\n📱 [MOCK SNS SMS] to ${phone}:\n${message}\n`);
        return { MessageId: "mock-sms-id" };
    }
    const params = {
        Message: message,
        PhoneNumber: phone
    };
    return await sns.publish(params).promise();
}

async function sendEmail(email, subject, message) {
    if (isLocalOnly) {
        console.log(`\n📧 [MOCK SNS EMAIL] to ${email}:\nSubject: ${subject}\nMessage:\n${message}\n`);
        return { MessageId: "mock-email-id" };
    }

    try {
        // Dynamically create a topic just for this user so we don't spam everyone
        const topicName = 'Wasteroute_Driver_' + email.replace(/[^a-zA-Z0-9-]/g, '');
        const createTopicRes = await sns.createTopic({ Name: topicName }).promise();
        const customTopicArn = createTopicRes.TopicArn;

        let isConfirmed = false;
        let isPending = false;
        let nextToken = null;

        do {
            const subs = await sns.listSubscriptionsByTopic({ TopicArn: customTopicArn, NextToken: nextToken }).promise();
            const existing = subs.Subscriptions.find(s => s.Endpoint === email && s.Protocol === 'email' && s.SubscriptionArn !== 'Deleted');
            if (existing) {
                if (existing.SubscriptionArn !== 'PendingConfirmation') {
                    isConfirmed = true;
                } else {
                    isPending = true;
                }
                break;
            }
            nextToken = subs.NextToken;
        } while (nextToken);

        if (!isConfirmed && !isPending) {
            await sns.subscribe({ Protocol: 'email', TopicArn: customTopicArn, Endpoint: email }).promise();
            throw new Error("CONFIRMATION_REQUIRED");
        } else if (isPending) {
            throw new Error("PENDING_CONFIRMATION");
        }

        const publishParams = {
            Subject: subject.substring(0, 99),
            Message: message,
            TopicArn: customTopicArn
        };
        return await sns.publish(publishParams).promise();
    } catch (e) {
        console.error("SNS Email Send Error:", e);
        throw e;
    }
}

module.exports = { sendSMS, sendEmail };
