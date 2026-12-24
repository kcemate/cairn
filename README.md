# Ground Truth

Ground Truth is an interactive mental-models studio by Kyle Cemate for practicing **First Principles**, **Second-Order Thinking**, and **Systems Thinking** in two minutes a day—and applying each model to real work and personal decisions.

## Modules

1. **First Principles** — Live 3D floating matte-clay blocks, 5 single-story interactive stones (Toyota Five Whys, Compare to the Minimum, Mark's Gym Plan, Sara's $40,000 Course, $30 Home Cake Test), a **17-Rule Field Guide**, and a **5 Assumption-Breaker** Apply workbench.
2. **Second-Order Thinking** — Live 3D floating matte-clay dominoes & ripple rings, 5 single-story stones (*Quitting on the Spot*, *Fast-Ticket Bonus*, *Wedding vs. Deadline* with 10-10-10 Dial, *Anna's +20% Raise*, *Tom's 40% Sale* with 3-Gate Check), physical **Tipping 3-Domino Clay Bar**, **15-Rule Field Guide**, and a **3-Row Chain + 10-10-10** Apply workbench.
3. **Systems Thinking** — Live 3D floating matte-clay orbital loop with orbiting flow beads, 5 single-story stones (*Tom's $600 Pay Rise*, *Credit Card Gap*, *15-Meal Kitchen Grill* with 5-Bar Bottleneck Visualizer, *Six-Step Morning Habit*, *Anna's Half-Finished Projects* with 4-Level Leverage Staircase), physical **3-Tier Clay Iceberg** stage, **17-Rule Field Guide**, and a **Redesign a System** Apply workbench.

## Stack

- **Static studio (`public/`):** Vanilla HTML/CSS/JS + compiled React Bits & Three.js WebGL matte-clay islands (`public/assets/react-bits-islands.*`)
- **3D & Motion source (`react-bits-kit/`):** Vite + React + Three.js + React Bits source bundle that compiles to `public/assets/`
- **API (`functions/api/`):** Cloudflare Pages Functions (`coach.js`, `practice.js`) using Cloudflare Workers AI (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`) and `USAGE` KV

## Run Locally

```bash
python3 -m http.server 8788 --directory public
```

Or with Wrangler for Pages + Functions:

```bash
npm install
npx wrangler pages dev public
```

To rebuild the React Bits / Three.js 3D matte-clay islands from source:

```bash
cd react-bits-kit && npm install && npm run build
```

## Deploy

```bash
npx wrangler pages deploy public --project-name ground-truth-coach
```

Replace `YOUR_KV_NAMESPACE_ID` in `wrangler.toml` with your Cloudflare KV namespace ID before deploying (do not commit real namespace IDs).

## License

MIT. See [LICENSE](LICENSE).
