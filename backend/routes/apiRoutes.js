const express = require('express');
const router = express.Router();

const driverController = require('../controllers/driverController');
const binController = require('../controllers/binController');
const routeController = require('../controllers/routeController');
const adminController = require('../controllers/adminController');

// Define REST API endpoints
router.get('/cities', async (req, res) => {
    try {
        const dynamoService = require('../services/dynamoService');
        const cities = await dynamoService.getAllCities();
        res.json(cities);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});
router.get('/drivers/:driverId', driverController.getDriver);
router.get('/bins/:driverId', binController.getBinsForDriver);
router.post('/route', routeController.computeRoute);
router.post('/route/email', routeController.emailRoute);
router.post('/bins/add', binController.addAdHocBin);

// Location Proxy endpoint to bypass OpenStreetMap 403 browser blocks
const axios = require('axios');
router.get('/location/search', async (req, res) => {
    try {
        const { q, limit } = req.query;
        if (!q) return res.json([]);

        const response = await axios.get('https://nominatim.openstreetmap.org/search', {
            params: { format: 'json', q, limit: limit || 5 },
            headers: { 'User-Agent': 'WasteRoute-Application/1.0.0 (admin@wasteroute.local)' }
        });
        res.json(response.data);
    } catch (e) {
        console.error("Nominatim Proxy Error:", e.response?.status || e.message);
        res.status(500).json({ error: 'Location lookup failed' });
    }
});

// Auth Routes
const authController = require('../controllers/authController');
router.post('/auth/login', authController.login);
router.post('/auth/forgot-password', authController.forgotPassword);

// Admin Routes
router.post('/admin/region', adminController.addRegion);
router.post('/admin/street', adminController.addStreetToRegion);
router.delete('/admin/region/:cityId', adminController.deleteRegion);
router.delete('/admin/street/:cityId/:streetName', adminController.deleteStreet);
router.put('/admin/region/:cityId/dump', adminController.updateRegionDumpStore);
router.put('/admin/region/:cityId/driver', adminController.updateRegionDriverId);

module.exports = router;
