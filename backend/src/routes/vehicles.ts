import { Router } from 'express';
import prisma from '../db';
import { Vehicle } from '../types';

const router = Router();

// GET alle Fahrzeuge
router.get('/', async (req, res) => {
    try {
        const vehicles = await prisma.vehicle.findMany({
            orderBy: { createdAt: 'desc' },
            include: { todos: true, documents: true },
        });
        res.json(vehicles);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch vehicles' });
    }
});

// GET einzelnes Fahrzeug nach ID
router.get('/:id', async (req, res) => {
    try {
        const vehicle = await prisma.vehicle.findUnique({
            where: { id: req.params.id },
            include: { todos: true, documents: true },
        });
        if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
        res.json(vehicle);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch vehicle' });
    }
});

// POST neues Fahrzeug erstellen
router.post('/', async (req, res) => {
    try {
        const { todos, documents, ...vehicleData } = req.body as Vehicle;
        const newVehicle = await prisma.vehicle.create({
            data: vehicleData,
        });
        res.status(201).json(newVehicle);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create vehicle' });
    }
});

// PUT Fahrzeug aktualisieren
router.put('/:id', async (req, res) => {
    try {
        // FIX: Removed `as Vehicle` type assertion to allow destructuring properties not present in the Vehicle type, like createdAt and updatedAt.
        const { id, todos, documents, createdAt, updatedAt, ...vehicleData } = req.body;
        const updatedVehicle = await prisma.vehicle.update({
            where: { id: req.params.id },
            data: vehicleData,
        });
        res.json(updatedVehicle);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update vehicle' });
    }
});

// DELETE Fahrzeug
router.delete('/:id', async (req, res) => {
    try {
        await prisma.vehicle.delete({
            where: { id: req.params.id },
        });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete vehicle' });
    }
});

export default router;