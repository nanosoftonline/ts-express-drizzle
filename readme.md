Setting up a TypeScript Express server from scratch involves initializing a Node.js project, installing necessary dependencies, configuring TypeScript, and creating the server file.

## Initialize Project and Install Dependencies

First, create a project folder, initialize it, and install Express, TypeScript, and the tools to run/build the project.

```bash
mkdir ts-express-server
cd ts-express-server
npm init -y

# Install production dependencies
pnpm i express

# Install development dependencies
pnpm i -D typescript @types/node @types/express
```

  * **`express`**: The web framework.
  * **`typescript`**: The TypeScript compiler.
  * **`@types/node`** & **`@types/express`**: Type definitions for Node.js and Express, which allow TypeScript to understand their structure.

-----

## Configure TypeScript

Generate a `tsconfig.json` file to configure the TypeScript compiler.

```bash
npx tsc --init
```

the only thing we need to add to our tsconfig is the src and dist folder

```json
"rootDir": "./src",
"outDir": "./dist",
```

and I prefer to set "verbatimModuleSyntax" to false as some older build tools or bundlers don't handle explicit import type syntax well, so disabling it gives you more flexibility.

## Create Server Files

Create a `src` directory and an entry file, typically `server.ts`.

```bash
mkdir src
touch src/server.ts
touch .env
```

### 1\. `src/server.ts`

Add the basic Express server code, using the imported TypeScript types (`Application`, `Request`, `Response`).

```typescript
// src/server.ts

import express, { Application, Request, Response } from 'express';

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Basic Route
app.get('/', (req: Request, res: Response) => {
  res.status(200).json({ message: 'Hello from TypeScript Express Server!' });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
```

### 2\. `.env`

Create a simple `.env` file to set your port.

```
# .env
PORT=8000
```

-----

## Add NPM Scripts

Open `package.json` and add scripts for development (`dev`) and production build/start (`build`, `start`).

```json
// package.json (add to "scripts" section)

"scripts": {
  "build": "tsc",
  "start": "node dist/server.js",
  "dev": "node --watch --env-file=.env src/server.ts"
}
```

-----

## Run the Server

You can now start your server in development mode:

```bash
npm run dev
```

The server should start (e.g., on port 8000) and restart automatically whenever you change a file in `src`.

----

## Install Drizzle and a PostgreSQL Driver

Drizzle ORM is just the ORM layer; it needs a PostgreSQL driver to handle the actual network connection. You typically use `postgres` (postgres.js).


### Using `postgres` (postgres.js)

```bash
npm install drizzle-orm postgres
```

-----

## Configure Environment Variables

Since you have the connection string, you should store it securely in your `.env` file (which you should already have from the Express setup).

**`.env`**

```
# The full PostgreSQL connection string
DATABASE_URL="postgresql://user:password@host:port/dbname"
```
-----

## Create the Drizzle DB Connection Utility

Create a file, often named `src/db/index.ts` to establish and export a single, reusable Drizzle client instance.

**`src/db/index.ts`**

```typescript
import { drizzle } from 'drizzle-orm/postgres-js';

if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set in environment variables');
}

export const db = drizzle(process.env.DATABASE_URL);

```

-----

## Define Your Database Schema

Create a schema file, e.g., **`src/db/schema.ts`**, to define your database tables using Drizzle's TypeScript DSL (Domain Specific Language).

**`src/db/schema.ts`**

```typescript
import { pgTable, serial, text, boolean } from "drizzle-orm/pg-core";

export const roles = pgTable("roles", {
    id: serial("id").primaryKey(),
    name: text("name"),
    active: boolean("active"),
});

// You will use this 'roles' object to build your queries:
// await db.select().from(roles).where(eq(roles.name, 'Admin'));
```

-----

## Test the Connection in Express

Now you can import and use the `db` client in your Express routes.

In **`src/server.ts`** (or a new route file):

```typescript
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
```

