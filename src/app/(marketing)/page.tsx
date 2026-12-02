import Image from 'next/image';
import Link from 'next/link';
import {
  ShieldCheck,
  Zap,
  ArrowRight,
  CheckCircle2,
  Activity,
  Stethoscope,
  User,
  ChevronRight,
  Package,
  Pill,
  GraduationCap,
  HeartHandshake,
  Store,
} from 'lucide-react';

/* ─── Data ─────────────────────────────────────────────────────────── */
const features = [
  {
    icon: Package,
    title: 'Medical Equipment',
    description:
      'Buy, rent by the day, or rent-to-own wheelchairs, oxygen concentrators, hospital beds and diagnostic devices from verified sellers.',
  },
  {
    icon: Pill,
    title: 'Orthodox & Native Medicines',
    description:
      'Order NAFDAC-registered drugs and traditional medicines. Scan the QR code on a pack to check that its batch is genuine and not recalled.',
  },
  {
    icon: Stethoscope,
    title: 'Healthcare Professionals',
    description:
      'Hire nurses, doctors, lab scientists and caregivers by the day or shift. Practising licences are verified before they can be hired.',
  },
  {
    icon: ShieldCheck,
    title: 'Escrow-Protected Payments',
    description:
      'Your payment is held in Stellar escrow and released to the seller when you confirm delivery, with dispute resolution if something goes wrong.',
  },
  {
    icon: GraduationCap,
    title: 'Training & Certificates',
    description:
      'Learn first aid and how to sell equipment and drugs safely. Pass the quiz to earn a certificate that employers and buyers can verify.',
  },
  {
    icon: HeartHandshake,
    title: 'Community Health Finance',
    description:
      'Save together in ajo/esusu health savings groups, or raise money for treatment with donations paid directly to the hospital.',
  },
];

const stats = [
  { value: '3–5s', label: 'Payment Settlement', sub: 'On the Stellar network' },
  { value: '3', label: 'Ways to Pay', sub: 'Naira, USDC or XLM' },
  { value: '$0.00001', label: 'Network Fee', sub: 'Per payment' },
  { value: '24/7', label: 'Drug Batch Checks', sub: 'Scan a pack to verify it' },
];

const steps = [
  {
    n: '01',
    title: 'Create your account',
    body: 'Sign in with your Stellar wallet, or create a passkey wallet with your fingerprint or face ID.',
  },
  {
    n: '02',
    title: 'Discover',
    body: 'Browse medical equipment, medicines, healthcare professionals, services and courses.',
  },
  {
    n: '03',
    title: 'Buy, rent, hire or enroll',
    body: 'Pay in naira, USDC or XLM. Your payment is held in escrow while the order progresses.',
  },
  {
    n: '04',
    title: 'Confirm and complete',
    body: 'Confirm delivery to release the payment, or open a dispute if something is wrong.',
  },
];

const roles = [
  {
    icon: User,
    title: 'Patients & Buyers',
    description:
      'Find trusted healthcare products, professionals and services, and pay with escrow protection.',
    items: [
      'Verified sellers and professionals',
      'Check drug batches before you buy',
      'Pay in naira, USDC or XLM',
      'Health savings and crowdfunding',
    ],
    cta: 'Explore the marketplace',
    href: '/marketplace',
  },
  {
    icon: Store,
    title: 'Sellers & Pharmacies',
    description:
      'Sell or rent medical equipment and eligible healthcare products to customers across Nigeria.',
    items: [
      'List equipment, orthodox and native drugs',
      'Sell, rent or rent-to-own',
      'Get paid in seconds on delivery',
      'Build trust with verification badges',
    ],
    cta: 'Start selling',
    href: '/login',
  },
  {
    icon: Stethoscope,
    title: 'Professionals & Learners',
    description:
      'Offer your services, get hired by clinics and families, and grow your skills with certified training.',
    items: [
      'Get hired by the day or shift',
      'Licence verification',
      'First aid and sales courses',
      'Certificates and rewards for top trainees',
    ],
    cta: 'Start learning',
    href: '/training',
  },
];

const categories = [
  {
    title: 'Medical Equipment',
    body: 'Ultrasound machines, oxygen concentrators, wheelchairs and hospital beds to buy or rent.',
    image: '/images/home/equipment.jpg',
    alt: 'A medical equipment specialist demonstrating an ultrasound machine to a doctor',
    href: '/marketplace',
  },
  {
    title: 'Medicines',
    body: 'Orthodox and native medicines with batch authenticity checks.',
    image: '/images/home/medicines.jpg',
    alt: 'A pharmacist handing a prescription to a customer at a pharmacy counter',
    href: '/marketplace',
  },
  {
    title: 'Healthcare Professionals',
    body: 'Hire licence-verified nurses, doctors and caregivers.',
    image: '/images/home/professionals.jpg',
    alt: 'A clinician in green scrubs talking with an older patient',
    href: '/marketplace',
  },
  {
    title: 'Training & First Aid',
    body: 'Learn first aid and safe selling, and earn a certificate.',
    image: '/images/home/training.jpg',
    alt: 'An instructor guiding trainees through CPR on a manikin',
    href: '/training',
  },
];

/* ─── Page ─────────────────────────────────────────────────────────── */
export default function HomePage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-base)' }}>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative pt-28 pb-20 overflow-hidden">
        <div className="absolute inset-0 dot-grid opacity-40 pointer-events-none" />
        <div className="absolute inset-0 hero-gradient pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left: text */}
            <div>
              <div className="badge-green mb-5 inline-flex items-center gap-1.5">
                <Activity className="w-3 h-3" />
                Powered by Stellar Blockchain
              </div>

              <h1 className="text-[2.75rem] sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.08] tracking-[-0.02em] text-text-1 mb-5">
                Healthcare, commerce & opportunity
                <br />
                <span style={{ color: '#00C896' }}>all in one place.</span>
              </h1>

              <p className="text-base sm:text-lg text-text-2 leading-relaxed mb-8 max-w-lg">
                Discover trusted healthcare products, connect with verified professionals, learn
                valuable healthcare skills, and transact securely with Iwosan.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mb-10">
                <Link href="/marketplace" className="btn-primary rounded-[10px] px-6 py-3 text-sm">
                  Explore Marketplace
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/login"
                  className="btn-ghost rounded-[10px] px-6 py-3 text-sm border"
                  style={{ borderColor: 'rgba(255,255,255,0.08)' }}
                >
                  Join Iwosan
                </Link>
              </div>

              {/* Trust badges */}
              <div className="flex flex-wrap gap-5">
                {[
                  'Verified providers',
                  'Escrow payments',
                  'Drug authenticity checks',
                  'Pay in ₦, USDC or XLM',
                ].map((badge) => (
                  <div key={badge} className="flex items-center gap-1.5 text-sm text-text-2">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: '#00C896' }} />
                    {badge}
                  </div>
                ))}
              </div>
            </div>

            {/* Right: hero photo */}
            <div className="relative">
              <div
                className="absolute -inset-8 rounded-full blur-3xl pointer-events-none"
                style={{
                  background: 'radial-gradient(ellipse, rgba(0,200,150,0.08) 0%, transparent 70%)',
                }}
              />
              <div className="relative max-w-md mx-auto lg:mr-0">
                <div
                  className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-card-lg"
                  style={{ border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  <Image
                    src="/images/home/hero.jpg"
                    alt="A smiling pharmacist holding a tablet in a pharmacy"
                    fill
                    priority
                    sizes="(min-width: 1024px) 448px, (min-width: 640px) 448px, 100vw"
                    className="object-cover"
                  />
                </div>
                {/* Floating badge */}
                <div
                  className="absolute -left-4 bottom-12 rounded-xl px-3 py-2.5 shadow-card-lg hidden sm:block"
                  style={{ background: 'var(--bg-card)', border: '1px solid rgba(0,200,150,0.2)' }}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-6 h-6 rounded-lg flex items-center justify-center"
                      style={{ background: 'rgba(0,200,150,0.12)' }}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" style={{ color: '#00C896' }} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-text-1">Held in escrow</p>
                      <p className="text-2xs text-text-3">Released on delivery</p>
                    </div>
                  </div>
                </div>
                {/* Floating badge 2 */}
                <div
                  className="absolute -right-4 top-10 rounded-xl px-3 py-2.5 shadow-card-lg hidden sm:block"
                  style={{
                    background: 'var(--bg-card)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-6 h-6 rounded-lg flex items-center justify-center"
                      style={{ background: 'rgba(0,200,150,0.12)' }}
                    >
                      <Zap className="w-3.5 h-3.5" style={{ color: '#00C896' }} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-text-1">3s settlement</p>
                      <p className="text-2xs text-text-3">Naira, USDC or XLM</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ────────────────────────────────────────────────────── */}
      <section
        id="stats"
        className="py-12"
        style={{
          borderTop: '1px solid rgba(255,255,255,0.06)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          background: 'var(--bg-raised)',
        }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div
            className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0"
            style={
              {
                '--tw-divide-opacity': '1',
                borderColor: 'rgba(255,255,255,0.06)',
              } as React.CSSProperties
            }
          >
            {stats.map((s, i) => (
              <div key={i} className="px-6 lg:px-10 py-8 text-center">
                <p
                  className="text-3xl sm:text-4xl font-bold tracking-tight mb-1"
                  style={{ color: '#00C896' }}
                >
                  {s.value}
                </p>
                <p className="text-sm font-semibold text-text-1 mb-0.5">{s.label}</p>
                <p className="text-xs text-text-3">{s.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ─────────────────────────────────────────────── */}
      <section className="pt-24 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="eyebrow mb-3">Shop by Category</p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-1">
                Everything healthcare, in one marketplace
              </h2>
            </div>
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-1.5 text-sm font-semibold"
              style={{ color: '#00C896' }}
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((c) => (
              <Link
                key={c.title}
                href={c.href}
                className="group relative block h-72 rounded-[14px] overflow-hidden"
                style={{ border: '1px solid rgba(255,255,255,0.07)' }}
              >
                <Image
                  src={c.image}
                  alt={c.alt}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.35) 55%, transparent 100%)',
                  }}
                />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <h3 className="text-base font-semibold text-white mb-1 flex items-center gap-1.5">
                    {c.title}
                    <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </h3>
                  <p className="text-sm text-white/80 leading-relaxed">{c.body}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────────── */}
      <section id="features" className="py-24 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-16">
            <p className="eyebrow mb-3">Marketplace</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-1 mb-4">
              Explore the Iwosan Marketplace
            </h2>
            <p className="text-text-2 text-base leading-relaxed">
              Healthcare products, professionals, training and community finance, with secure
              payments on the Stellar network.
            </p>
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px"
            style={{
              background: 'rgba(255,255,255,0.06)',
              borderRadius: '14px',
              overflow: 'hidden',
            }}
          >
            {features.map((f, i) => (
              <div key={i} className="hover-inset group p-7">
                <div
                  className="w-10 h-10 rounded-[10px] flex items-center justify-center mb-5"
                  style={{
                    background: 'rgba(0,200,150,0.1)',
                    border: '1px solid rgba(0,200,150,0.15)',
                  }}
                >
                  <f.icon className="w-5 h-5" style={{ color: '#00C896' }} />
                </div>
                <h3 className="text-base font-semibold text-text-1 mb-2">{f.title}</h3>
                <p className="text-sm text-text-2 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────────── */}
      <section
        id="how-it-works"
        className="py-24 px-5 sm:px-8"
        style={{
          background: 'var(--bg-raised)',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-16">
            <p className="eyebrow mb-3">Get Started</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-1 mb-4">
              How Iwosan works
            </h2>
            <p className="text-text-2 text-base">
              From discovery to delivery in four simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((step, i) => (
              <div
                key={i}
                className="relative p-6 rounded-[14px]"
                style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)' }}
              >
                {/* Step connector */}
                {i < steps.length - 1 && (
                  <div
                    className="hidden lg:block absolute top-[52px] left-full w-5 h-px z-10"
                    style={{
                      background: 'linear-gradient(to right, rgba(0,200,150,0.3), transparent)',
                    }}
                  />
                )}
                <div
                  className="text-xs font-bold font-mono mb-4 opacity-50"
                  style={{ color: '#00C896' }}
                >
                  {step.n}
                </div>
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center mb-4"
                  style={{
                    background: 'rgba(0,200,150,0.08)',
                    border: '1px solid rgba(0,200,150,0.12)',
                  }}
                >
                  <div className="w-2 h-2 rounded-full" style={{ background: '#00C896' }} />
                </div>
                <h3 className="text-sm font-semibold text-text-1 mb-2">{step.title}</h3>
                <p className="text-sm text-text-2 leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Roles ────────────────────────────────────────────────────── */}
      <section className="py-24 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-16">
            <p className="eyebrow mb-3">Who It&apos;s For</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-1 mb-4">
              Built for everyone in healthcare
            </h2>
            <p className="text-text-2 text-base">
              Patients, sellers, pharmacies, healthcare professionals and learners all meet on one
              trusted marketplace.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {roles.map((role, i) => (
              <div
                key={i}
                className="flex flex-col rounded-[14px] p-7"
                style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.07)' }}
              >
                <div
                  className="w-11 h-11 rounded-[12px] flex items-center justify-center mb-6"
                  style={{
                    background: 'rgba(0,200,150,0.1)',
                    border: '1px solid rgba(0,200,150,0.15)',
                  }}
                >
                  <role.icon className="w-5 h-5" style={{ color: '#00C896' }} />
                </div>
                <h3 className="text-lg font-bold text-text-1 mb-2">{role.title}</h3>
                <p className="text-sm text-text-2 leading-relaxed mb-6">{role.description}</p>
                <ul className="space-y-2.5 mb-8 flex-1">
                  {role.items.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-sm text-text-2">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: '#00C896' }} />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href={role.href}
                  className="btn-secondary justify-center rounded-[10px] text-sm py-2.5"
                >
                  {role.cta}
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────── */}
      <section
        className="py-20 px-5 sm:px-8"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div className="max-w-3xl mx-auto text-center">
          <div
            className="relative rounded-2xl p-12 overflow-hidden"
            style={{ background: 'var(--bg-card)', border: '1px solid rgba(0,200,150,0.15)' }}
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(0,200,150,0.07) 0%, transparent 60%)',
              }}
            />
            <div className="relative">
              <p className="eyebrow mb-4">Join Iwosan</p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-1 mb-4">
                A healthier community. A smarter marketplace.
              </h2>
              <p className="text-text-2 text-base leading-relaxed mb-8 max-w-md mx-auto">
                More opportunities for everyone: buy, sell, hire, learn and save, with every payment
                protected by Stellar escrow.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/login"
                  className="btn-primary rounded-[10px] px-7 py-3 text-sm w-full sm:w-auto"
                >
                  Get Started <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/marketplace"
                  className="btn-ghost rounded-[10px] px-7 py-3 text-sm border w-full sm:w-auto"
                  style={{ borderColor: 'rgba(255,255,255,0.08)' }}
                >
                  Explore Marketplace
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
