const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');

router.post('/add', employeeController.addEmployee);
router.get('/all', employeeController.getAllEmployees);

module.exports = router;
