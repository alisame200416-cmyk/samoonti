# SAMOONTI | صمونتي

**Your Bakery. Your Time. Your Way.** · خبزك ومخبوزاتك، أقرب وأسهل.

A nationwide Iraqi bakery ordering, reservation, and delivery ecosystem connecting customers with local bakeries across all 18 governorates (including the Kurdistan Region) in **Arabic (RTL)**, **English (LTR)**, and **Kurdish Sorani (RTL)**.

## Architecture
- **Frontend**: React 19, TypeScript, Tailwind CSS, Lucide Icons, Leaflet + OpenStreetMap
- **Backend**: Node.js + Express (`server.ts`) with Vite dev middleware
- **Database**: Cloud SQL for PostgreSQL + Drizzle ORM (`src/db/schema.ts`)
- **Authentication**: Firebase Google Sign-In (`firebase-admin` token verification) + HMAC-signed demo/email sessions (`crypto.scrypt` password hashing)
- **AI Features**: Pure forecasting/scheduling engine (`src/utils/bakeryLogic.ts`) + server-side Gemini operations brief (`src/lib/gemini.ts` via `@google/genai` Interactions API)

## Demonstration Accounts
Use the **Sign In** dialog and click any one-click **Quick Demo Explorer** role button:
- **Customer** (`customer.demo@samoonti.iq`): Discover bakeries, compare prices, schedule reservations, place cash or demo electronic orders, track simulated deliveries, submit reviews and complaints.
- **Bakery Owner** (`owner.demo@samoonti.iq`): Manage Al-Rasheed Stone Oven orders, products, independent prices, categories, opening hours, and AI demand forecasts.
- **Platform Admin** (`admin.demo@samoonti.iq`): Approve/verify pending bakeries, manage all 18 Iraqi governorates, resolve complaints, and inspect audit logs.

## Important Demonstration Notices
- Displayed bakeries, prices, electronic payment checkout (`electronic_demo`), and delivery courier GPS tracking are clearly labeled demonstration flows.
- Electronic payments do not charge real cards or store sensitive card credentials.
- Live map courier movement smoothly animates along a simulated OpenStreetMap route between the bakery and customer destination.

## Scripts
- `npm run dev` — Start Express + Vite full-stack server on port `3000`
- `npm run build` — Build frontend bundle with Vite
- `npm run lint` — TypeScript type check (`tsc --noEmit`)
- `npx --yes tsx --test src/utils/bakeryLogic.test.ts` — Run pure business logic unit tests
