# Iwosan Web

Next.js frontend for Iwosan.

**Iwosan** (Yoruba: *healing*) is a healthcare marketplace on the Stellar network. It lets hospitals, clinics, pharmacies, traditional medicine practitioners and patients:

- **Buy, sell and rent medical equipment**: wheelchairs, oxygen concentrators, hospital beds, diagnostic devices.
- **Buy orthodox and native drugs**: pharmaceutical drugs and traditional/herbal medicine, each listed with its regulatory number (e.g. NAFDAC).
- **Hire medical personnel**: nurses, doctors, lab scientists and caregivers, by the day or shift, with licences verified.
- **Train personnel**: short courses with a quiz and a certificate in selling medical equipment, selling orthodox and native drugs safely, and first aid for common diseases and emergencies.

Payments are held in a Soroban escrow contract and released to the seller only when the buyer confirms delivery or service. Disputes are resolved by the Iwosan verification desk.

### Gaps Iwosan addresses

| Problem | How Iwosan handles it |
|---|---|
| Counterfeit and unregistered drugs | Drug listings must be verified (regulatory number checked) before they can be ordered |
| Traditional medicine has no trusted channel | Native drugs are a first-class category, with the same verification as orthodox drugs |
| Expensive equipment sits idle or is out of reach | Equipment can be rented by the day as well as sold |
| Hard to find vetted medical staff quickly | Personnel listings are hire-only and need a verified practising licence |
| Paying strangers upfront is risky | Stellar escrow: funds release only on confirmation, refund otherwise |
| Slow, costly cross-border payment | Settlement in USDC/XLM on Stellar in seconds, at low fees |
| Sellers and staff without training put patients at risk | Training courses and expiring certificates in equipment sales, drug sales and first aid, recorded on Stellar |

The existing clinical modules (records, appointments, pharmacy, lab, telemedicine) remain and support the marketplace.

### Training of personnel

Iwosan trains sellers and medical personnel through short courses. Each course ends with a quiz; passing earns a certificate that expires and is renewed with a refresher course. Certificates are recorded on Stellar, so buyers, employers and the marketplace can check them.

| Track | What it covers |
|---|---|
| **Selling medical equipment** | Registered devices only; honesty about used and refurbished items; recording serial numbers; oxygen and electrical safety; showing buyers safe use; cleaning, inspecting and repairing rental equipment |
| **Selling orthodox and native drugs** | NAFDAC numbers, expiry dates and signs of fake packs; correct storage (including 2–8 °C for insulin); prescription-only medicines such as antibiotics; dose advice; honest claims for native medicine; reporting side effects to NAFDAC |
| **First aid for common diseases and emergencies** | Scene safety and calling 112; severe bleeding; burns; choking; dehydration from diarrhoea and cholera (oral rehydration solution); malaria fever and its danger signs; seizures; snakebite; asthma attacks |

Web: `/training` lists the courses by track and `/training/[id]` has the lessons, the quiz and the certificate.

Course content must be reviewed by a doctor, a pharmacist and a first-aid instructor before it is published ([Iwosan_api#51](https://github.com/Iwosan/Iwosan_api/issues/51)).

#### Rewards, competitions and tuition on Stellar

Training payments run on Stellar from start to finish:

| What | How it works on Stellar |
|---|---|
| **Rewards for the best trainees** | At the end of each training cohort, the overall best performers (highest quiz scores) are rewarded in **USDC, XLM or another Stellar token**, paid straight to their wallet in seconds for a fraction of a cent. |
| **Competitions** | Regular competitions, such as first-aid quizzes and safe-dispensing challenges, with the prize pool held in a Soroban contract. Winners are paid from the pool automatically once results are final. |
| **Tuition fees** | Trainees pay tuition in USDC, XLM or a naira stablecoin (path payments convert it to the asset the trainer accepts), or cash in through a local anchor (SEP-24). Fees can be held in escrow and released to the trainer when the course has been delivered. |
| **Scholarships and sponsors** | NGOs, employers and diaspora sponsors can pay a trainee's tuition directly, or fund scholarships through the existing `scholarship-fund` contract. |
| **Verifiable results** | Certificates, competition results and reward payouts are recorded on Stellar, so anyone can check who won and that they were paid. |

Courses, quizzes and certificates are available now; rewards, competitions and tuition payments are planned next.

### Stellar roadmap

Planned frontend work (full plan in [docs/STELLAR_ROADMAP.md](docs/STELLAR_ROADMAP.md)):

- **Onboarding:** passkey smart-wallet sign-in with no seed phrase ([#2](https://github.com/Iwosan/Iwosan_web/issues/2))
- **Marketplace:** listing detail with escrow checkout ([#3](https://github.com/Iwosan/Iwosan_web/issues/3)), my orders with confirm/refund/dispute ([#4](https://github.com/Iwosan/Iwosan_web/issues/4)), seller dashboard ([#10](https://github.com/Iwosan/Iwosan_web/issues/10))
- **Payments:** pay in local currency through path payments ([#5](https://github.com/Iwosan/Iwosan_web/issues/5)), cash in/out with a SEP-24 anchor ([#7](https://github.com/Iwosan/Iwosan_web/issues/7))
- **Drug safety:** scan-to-verify drug batch page ([#6](https://github.com/Iwosan/Iwosan_web/issues/6))
- **Funding care:** treatment crowdfunding ([#8](https://github.com/Iwosan/Iwosan_web/issues/8)), ajo/esusu savings groups ([#9](https://github.com/Iwosan/Iwosan_web/issues/9))
- **Local experience:** prices in NGN/USDC/XLM, plus Yoruba, Hausa and Igbo ([#11](https://github.com/Iwosan/Iwosan_web/issues/11))
- **Training:** course catalogue, lessons and quiz ([#42](https://github.com/Iwosan/Iwosan_web/issues/42)), shareable certificate pages ([#43](https://github.com/Iwosan/Iwosan_web/issues/43)), trainer course editor ([#44](https://github.com/Iwosan/Iwosan_web/issues/44)), "trained" badges on listings ([#45](https://github.com/Iwosan/Iwosan_web/issues/45)), offline lessons and local languages ([#46](https://github.com/Iwosan/Iwosan_web/issues/46))

The marketplace UI lives at `/marketplace` (`src/app/marketplace/page.tsx`).

Prerequisites

Before you begin, ensure you have installed:

Node.js (version 16.x or higher)
npm (comes with Node.js)

Getting Started

To get a local copy up and running, follow these steps:

Clone the repository:

git clone https://github.com/Iwosan/Iwosan_web.git

Navigate to the project directory:

cd Iwosan_web

Install dependencies:

npm install

Set up environment variables:

cp .env.example .env.local

Edit `.env.local` and fill in the required values (see [Environment Variables](#environment-variables) below).

Run the development server:

npm run dev

Your application will be available at http://localhost:3000.

## Environment Variables

Copy `.env.example` to `.env.local` before running the app. Each variable is described below.

| Variable                      | Required | Default                               | Description                                                             |
| ----------------------------- | -------- | ------------------------------------- | ----------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`         | **Yes**  | —                                     | Backend REST API base URL. Provided by the backend team.                |
| `NEXT_PUBLIC_STELLAR_NETWORK` | No       | `testnet`                             | Stellar network to connect to. Accepted values: `testnet` \| `mainnet`. |
| `NEXT_PUBLIC_HORIZON_URL`     | No       | `https://horizon-testnet.stellar.org` | Horizon API endpoint used to submit transactions and query the ledger.  |
| `NEXT_PUBLIC_SOROBAN_RPC_URL` | No       | `https://soroban-testnet.stellar.org` | Soroban RPC endpoint for marketplace escrow transactions.               |
| `NEXT_PUBLIC_MARKETPLACE_CONTRACT_ID` | **Yes** | —                             | Contract id of the deployed `iwosan-marketplace` escrow contract.       |

### How to obtain each value

- **`NEXT_PUBLIC_API_URL`** — Contact the backend team. For local development the backend defaults to `http://localhost:3000/api/v1`.
- **`NEXT_PUBLIC_STELLAR_NETWORK`** — Use `testnet` for development and staging. Use `mainnet` only for production deployments.
- **`NEXT_PUBLIC_HORIZON_URL`** — Provided by the [Stellar Foundation](https://developers.stellar.org/docs/data/horizon). Testnet: `https://horizon-testnet.stellar.org`. Mainnet: `https://horizon.stellar.org`. You may also run a self-hosted Horizon instance.

### Secrets that must NOT be committed

The following files are already listed in `.gitignore` and must never be committed to version control:

- `.env.local` — contains your real environment values
- `.env` — any plain `.env` file
- `*.pem` — private key files

If you accidentally commit a secret, rotate it immediately and rewrite git history.

## API Documentation

Full API reference documenting all endpoints, request/response shapes, and authentication is available at:

📄 [`docs/api.md`](./docs/api.md)

### Quick Overview

| Endpoint Group      | Base Path       | Auth           |
| ------------------- | --------------- | -------------- |
| Medical Records     | `/records`      | Public key     |
| Doctors & Slots     | `/doctors`      | Public key     |
| Appointments        | `/appointments` | Public key     |
| Hospital Management | `/hospital`     | Role: HOSPITAL |
| Users               | `/users`        | Public key     |

## Switching to Mainnet

To point the frontend at the Stellar mainnet, update these variables in `.env.local`:

```
NEXT_PUBLIC_STELLAR_NETWORK=mainnet
NEXT_PUBLIC_HORIZON_URL=https://horizon.stellar.org
NEXT_PUBLIC_API_URL=https://api.iwosan.io/v1
```

**Security implications:**

- Mainnet transactions use **real XLM**. Mistakes cannot be reversed.
- Ensure the backend API URL also points to the production environment.
- Never expose private keys or mnemonics in environment variables or source code.
- Review all smart contract interactions before deploying to mainnet.
- Use a secrets manager (e.g., Vercel Environment Variables, AWS Secrets Manager) to inject production values — do not store them in any committed file.

Publish your first package
Footer
