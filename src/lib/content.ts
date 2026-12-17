/**
 * ──────────────────────────────────────────────────────────────
 *  SINGLE SOURCE OF TRUTH FOR SITE CONTENT
 *  Edit this file to change services, fees, FAQs, articles, contact
 *  details and clinic hours shown across the whole website.
 *
 *  ⚠️  PLACEHOLDERS — replace before launch (never invent credentials):
 *  - qualification / registration number  → confirmed by Dr Chandra
 *  - phone / WhatsApp / email / address   → real clinic details
 *  - fees below are EXAMPLE placeholders    → set real fees
 *  - portrait photo                        → add Dr Chandra's own photo
 * ──────────────────────────────────────────────────────────────
 */

export const SITE = {
  name: "Dr Deepika Chandra Clinic",
  shortName: "Deepika Chandra",
  tagline: "A calm space to be heard",
  description:
    "Warm, confidential therapy with Dr Deepika Chandra — for anxiety, stress, relationships and the things that feel hard to say out loud. Book online or in person.",
  // TODO(launch): replace with real numbers
  phoneDisplay: "+91 99999 99999",
  phoneHref: "tel:+919999999999",
  whatsapp: "919999999999",
  email: "hello@drdeepikachandra.in",
  city: "City to be added",
  address: "Clinic address to be added before launch",
  mapsUrl: "https://maps.google.com/?q=Dr+Deepika+Chandra+Clinic",
  // TODO(launch): exact qualification + council registration number
  qualification: "Mental-health professional — registration details to be added",
  languages: ["English", "Hindi"],
  crisisNote:
    "If you are in crisis, call Tele-MANAS 14416 or emergency services on 112. Online booking is not for emergencies.",
};

export type Mode = "online" | "in_person";

export interface Service {
  id: string;
  name: string;
  description: string;
  durationMin: number;
  /** TODO(launch): replace placeholder fees with Dr Chandra's real fees */
  priceInr: number;
  mode: "online" | "in_person" | "both";
  features: string[];
}

export const SERVICES: Service[] = [
  {
    id: "individual-therapy",
    name: "Individual therapy",
    description:
      "One-to-one sessions for anxiety, low mood, stress and personal growth — at your pace, without judgement.",
    durationMin: 50,
    priceInr: 1500,
    mode: "both",
    features: ["50-minute session", "Online or in-person", "First session includes a gentle plan"],
  },
  {
    id: "intro-call",
    name: "Free intro call",
    description:
      "A short, no-pressure call to say hello, ask questions, and see if working together feels right.",
    durationMin: 15,
    priceInr: 0,
    mode: "online",
    features: ["15 minutes", "Online only", "No payment needed"],
  },
  {
    id: "couples-therapy",
    name: "Couples & relationships",
    description:
      "Support for communication, conflict, trust and reconnection — a neutral space for both voices.",
    durationMin: 60,
    priceInr: 2000,
    mode: "both",
    features: ["60-minute session", "Online or in-person", "Both partners welcome"],
  },
  {
    id: "teen-support",
    name: "Teens & parents",
    description:
      "A safe space for teenagers, and guidance for parents on supporting them through a difficult chapter.",
    durationMin: 50,
    priceInr: 1500,
    mode: "both",
    features: ["50-minute session", "Online or in-person", "Parent session available"],
  },
];

export const HELP_AREAS = [
  { icon: "anxiety", title: "Anxiety", text: "Constant worry, racing thoughts, panic — learn to calm the storm, one small step at a time." },
  { icon: "depression", title: "Low mood & depression", text: "When everything feels heavy and grey, therapy can help you find your footing again." },
  { icon: "relationships", title: "Relationships", text: "Communication breakdowns, trust, family friction — support for the people closest to you." },
  { icon: "stress", title: "Stress & burnout", text: "Work pressure, caregiving, doing it all — space to recover and set kinder boundaries." },
  { icon: "trauma", title: "Trauma & difficult memories", text: "Gentle, paced support for experiences that still affect your present, only when you are ready." },
  { icon: "teens", title: "Teens & parents", text: "Exam stress, confidence, mood changes — help for teenagers and the parents who love them." },
];

export const FAQS = [
  {
    q: "Is what I share confidential?",
    a: "Yes. What you discuss in session stays between us, within the limits required by law and professional ethics (for example, if someone is at serious risk of harm). This website itself never stores session notes, diagnoses or anything you discuss in therapy — only your booking details, so we can schedule our meetings.",
  },
  {
    q: "What happens in the first session?",
    a: "Mostly, a conversation. We talk about what brought you here, what has been hard lately, and what you would like to feel different. There are no tests to pass and no wrong answers. By the end, we sketch a gentle plan together — and you decide if and how you would like to continue.",
  },
  {
    q: "How much does a session cost?",
    a: "Fees are listed on the Services page for every session type, with no hidden charges. The 15-minute intro call is free. If cost is a worry, please mention it on the intro call — we will talk honestly about options.",
  },
  {
    q: "Are online sessions as effective as in-person?",
    a: "For most concerns, research finds online therapy works just as well. You will need a quiet, private space and a stable connection. Many clients find online sessions easier to fit around work and family. You can switch between online and in-person between sessions.",
  },
  {
    q: "How do I cancel or reschedule?",
    a: "Every confirmation email contains a private link where you can cancel or move your appointment — no phone call needed. We ask for at least 24 hours' notice where possible, so the time can be offered to someone else waiting.",
  },
  {
    q: "Do I need a referral or diagnosis?",
    a: "No. You do not need a referral, a diagnosis, or to be 'unwell enough'. People come for support with everyday stress, relationships, work and life transitions — and that is reason enough.",
  },
];

export const PROMISE =
  "My promise: you will be listened to without judgement, your privacy protected, and our work paced around what feels right for you. No quick fixes promised — just honest, steady support.";

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  readingMinutes: number;
  publishedAt: string;
  body: string[];
}

export const ARTICLES: Article[] = [
  {
    slug: "first-therapy-session",
    title: "What actually happens in your first therapy session?",
    excerpt: "Nervous about booking? Here's a calm, honest walkthrough of session one — no surprises, no what-if spirals.",
    readingMinutes: 4,
    publishedAt: "2026-12-01",
    body: [
      "Booking a first therapy session can feel like a bigger step than it actually is. Most people arrive nervous, and that is completely normal — therapists expect it, and it usually fades within minutes.",
      "Your first session is mostly a conversation. Dr Chandra will ask what brought you in, what has felt hardest lately, and what you would like to be different. You can share as much or as little as you feel able to; there is no need to prepare a speech.",
      "There is no test, no diagnosis handed out on day one, and nothing you must 'perform'. Together, you will sketch a rough plan — how often to meet, what to focus on first, and how sessions will work logistically.",
      "If it helps, book the free 15-minute intro call first. A short hello often makes the first full session feel much easier.",
    ],
  },
  {
    slug: "anxiety-small-steps",
    title: "Anxiety: small steps that actually help",
    excerpt: "When your mind won't switch off, grand advice helps less than tiny, repeatable actions. Five gentle starting points.",
    readingMinutes: 5,
    publishedAt: "2026-12-08",
    body: [
      "Anxiety thrives on vagueness — 'everything is wrong and might get worse'. Small, concrete steps work better because they give your nervous system evidence that the present moment is manageable.",
      "Start with regularity rather than intensity: sleep at a predictable time, eat something before your third coffee, and get outside light in the morning. Boring basics are genuinely powerful stabilisers.",
      "When worry loops, name it out loud — literally. 'My mind is predicting a bad outcome' creates a small gap between you and the thought. You are not your worst thought at 2 a.m.",
      "Finally, shrink the step. Sending the email, opening the document, booking the call. Anxiety shrinks when action is smaller than the fear.",
      "If anxiety is interfering with work, sleep or relationships most days, professional support can help untangle the patterns underneath. You do not have to wait until it is 'bad enough'.",
    ],
  },
  {
    slug: "online-vs-in-person-therapy",
    title: "Online vs in-person therapy: which is right for you?",
    excerpt: "Both work. The 'right' format is mostly about privacy, comfort and routine — here's how to choose.",
    readingMinutes: 4,
    publishedAt: "2026-12-10",
    body: [
      "Research consistently finds that online therapy is as effective as in-person therapy for most common concerns — anxiety, depression, stress and relationship issues included.",
      "Choose online if travel eats your energy, if you need privacy from your own household's schedule, or if a familiar space helps you open up. Choose in-person if you find being physically in a calm room makes it easier to focus and feel held by the setting.",
      "Whichever you pick, privacy matters most: a closed door, headphones, and a spot where you will not be overheard. Many clients mix formats — in-person when possible, online on busy weeks.",
      "The best format is the one you will actually keep showing up to. Consistency beats setting, every time.",
    ],
  },
  {
    slug: "supporting-a-teenager",
    title: "Supporting a teenager going through a hard time",
    excerpt: "For parents: how to listen so your teen keeps talking, and when extra support can help.",
    readingMinutes: 5,
    publishedAt: "2026-12-12",
    body: [
      "Teenagers often communicate sideways — through mood, silence, or short answers. It does not mean the door is closed. Keep yours open with low-pressure invitations: a drive, a walk, a snack run.",
      "When they do talk, resist fixing first. Reflect what you heard ('sounds like school has been brutal this term') before offering solutions. Feeling understood is usually what they need most.",
      "Watch for sustained changes — withdrawn weeks, sleep or appetite shifts, dropping activities they loved. Occasional bad weeks are normal; persistent changes deserve support.",
      "Therapy gives teens a space that is theirs alone, with an adult who is not their parent. Many parents are surprised how quickly that helps — for the teen, and for the whole family's stress levels.",
    ],
  },
];

/** Weekday labels, JS convention: 0 = Sunday … 6 = Saturday */
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const STEPS = [
  { title: "Book in under a minute", text: "Choose a service, pick a time that suits you, and add your details. Confirmation lands in your inbox instantly." },
  { title: "A first conversation", text: "We talk about what brought you here. No tests, no pressure — just being heard, properly." },
  { title: "A plan that fits you", text: "Together we agree how and how often to meet, online or in-person, around your life." },
];

export function formatINR(n: number): string {
  if (n === 0) return "Free";
  return "₹" + n.toLocaleString("en-IN");
}
