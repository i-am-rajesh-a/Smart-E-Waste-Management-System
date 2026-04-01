const dynamoService = require('../services/dynamoService');

exports.getDriver = async (req, res) => {
    try {
        const { driverId } = req.params;
        const driver = await dynamoService.getDriverById(driverId);

        if (!driver) {
            return res.status(404).json({ error: 'Driver not found' });
        }
        res.json(driver);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
