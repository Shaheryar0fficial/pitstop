# PitStop

![Top 3 · Buildathon 01 (Developers) · GDG Kolachi 2026](https://img.shields.io/badge/%F0%9F%8F%86%20Top%203-Buildathon%2001%20(Developers)%20%C2%B7%20GDG%20Kolachi%202026-orange)

**🏆 Top 3, Buildathon 01 (Developers), GDG Kolachi 2026.** Built in one day, then pitched as a finalist on the DevFest Karachi 2026 main stage.

A community platform for heavy bike owners in Pakistan: find the right mechanic, buy parts with honest labels, and get real advice.

**Live:** https://pitstop-cyan-ten.vercel.app

## Demo (1 min)

https://github.com/user-attachments/assets/056079ed-e8fe-4fc9-8c3e-e7d97c2da7f3

---

## The problem

Heavy bike owners in Pakistan have no trusted place to find a skilled mechanic, buy genuine parts or get real advice. They choose between overpriced workshops and chaotic Facebook groups, and they often can't tell a genuine part from a copy.

## How it works

The rider picks what they need, and PitStop sends it only to the people who can help.

| Rider posts | Who sees it | What happens next |
|---|---|---|
| **Service** (with a skill, e.g. Detailing) | Mechanics with that skill **in the same city**, live in their inbox | Mechanics send offers with a price and time. The rider approves one, WhatsApp contact opens for both, and the request is marked assigned. |
| **Part** (with a part type, e.g. Headlight) | **Every parts store** | Matching products appear instantly, each labelled **New – Genuine**, **New – Copy** or **Used – Genuine**. Stores can suggest one of their products. |
| **Question** | The **community feed** | Riders and mechanics reply; upvotes bring the best answer to the top, and mechanics get a badge. |

Also included: store pages and product listings, browsing parts by bike and part type, mechanic profiles with ratings, "My requests" and "My jobs" pages, closing a request, and billing pages for mechanics and stores.

## Business model

| Who | Pays | For |
|---|---|---|
| Rider | Free | — |
| Mechanic | Rs. 150 | Each job a rider approves (offers are free) |
| Store | Rs. 2,000 / month + Rs. 50 per product | Placement and listings |

## Tech stack

- **Next.js 16** (App Router) on **Vercel**
- **Firebase**: Google sign-in, Cloud Firestore with live updates, security rules in [`firestore.rules`](firestore.rules)
- TypeScript and Tailwind CSS

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000. The app uses the shared Firebase project's public web config by default. To load demo data, put a Firebase service account in `.env.local` (see [`.env.local.example`](.env.local.example)) and run `npm run seed`.

## Coming next

- **AI Bike Assistant**: describe a problem, get likely causes and a fair price range (the page says "coming soon")
- "Someone already asked this" suggestions in the community feed
- Seller and mechanic verification (CNIC and shop visit), and a report button
- Photo uploads for products and portfolios

## Team

Shaheryar Siddiqui, Muhammad Uzair Junaid, Farjaz Kashif and Mahmood Ali Hunain.

## Licence

© 2026 the PitStop team. All rights reserved. See [LICENSE](LICENSE).
