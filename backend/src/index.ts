import * as express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import vehicleRoutes from './routes/vehicles';
import aiRoutes from './routes/ai';

dotenv.config();

const app: express.Express = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: 'http://localhost:3000' // Erlaubt Anfragen vom Frontend
}));
// Erhöht das Payload-Größenlimit für Base64-Bilder
// FIX: Using express as a namespace after changing import style.
app.use(express.json({ limit: '50mb' }));

// Routen
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/ai', aiRoutes);

app.get('/', (req: express.Request, res: express.Response) => {
  res.send('Autohandel-PRO Backend is running!');
});

app.listen(port, () => {
  console.log(`Backend server listening on http://localhost:${port}`);
});