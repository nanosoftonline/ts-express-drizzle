import express, { type Application, type Request, type Response } from 'express';
import { db } from './db/index.ts';
import { roles } from './db/schema.ts';
import { eq } from 'drizzle-orm';


const app: Application = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());


app.get("/", (req: Request, res: Response) => {
    res.send("Hello World!");
})

app.get('/roles', async (req: Request, res: Response) => {
    const data = await db.select().from(roles);
    res.status(200).json(data);
});

app.post('/roles', async (req: Request, res: Response) => {
    const { name, active } = req.body;
    const data = await db.insert(roles).values({ name, active }).returning();
    res.status(200).json(data);
});

app.get('/roles/:id', async (req: Request, res: Response) => {
    if (req.params.id === undefined) {
        res.status(404).json({ error: "Role not found" });
        return;
    }
    const id = parseInt(req.params.id, 10);
    const data = await db.select().from(roles).where(eq(roles.id, id)).limit(1);
    res.status(200).json(data.length > 0 ? data[0] : null);
});

app.put('/roles/:id', async (req: Request, res: Response) => {
    if (req.params.id === undefined) {
        res.status(404).json({ error: "Role not found" });
        return;
    }
    const id = parseInt(req.params.id, 10);
    const data = await db.update(roles).set({ name: req.body.name, active: req.body.active }).where(eq(roles.id, id)).returning();
    res.status(200).json(data);
});

app.delete('/roles/:id', async (req: Request, res: Response) => {
    if (req.params.id === undefined) {
        res.status(404).json({ error: "Role not found" });
        return;
    }
    const id = parseInt(req.params.id, 10);
    const data = await db.delete(roles).where(eq(roles.id, id)).returning();
    res.status(200).json(data);
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});