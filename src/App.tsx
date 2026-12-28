import {
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from "react";

/* Theme tokens: mapped to CSS custom properties (light/dark via prefers-color-scheme). */
const theme = {
  bg: { base: "var(--bg-base)", subtle: "var(--bg-subtle)" },
  border: {
    default: "var(--border-default)",
    subtle: "var(--border-subtle)",
    strong: "var(--border-strong)",
  },
  text: {
    primary: "var(--text-primary)",
    secondary: "var(--text-secondary)",
    tertiary: "var(--text-tertiary)",
    onPrimary: "var(--text-on-primary)",
  },
  fill: { primary: "var(--fill-primary)", accentSubtle: "var(--fill-accent-subtle)" },
  dataviz: {
    categorical: ["var(--dv-0)", "var(--dv-1)", "var(--dv-2)"],
    other: "var(--dv-other)",
    singleSeriesRest: "var(--dv-rest)",
  },
  radius: { full: "999px" },
  weight: { regular: 400, medium: 500, semibold: 600 },
  font: {
    family: "var(--font-family)",
    caption: { fontSize: "12px" },
    label: { fontSize: "13px" },
    subtext: { fontSize: "14px", lineHeight: "1.45" },
    heading2: { fontSize: "22px", lineHeight: "1.25" },
  },
} as const;

function useGrokTheme() {
  return theme;
}

function Button({
  label,
  variant = "primary",
  icon,
  onClick,
}: {
  label: string;
  variant?: "primary" | "quiet";
  icon?: "play";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={variant === "quiet" ? "mp-btn mp-btn-quiet" : "mp-btn mp-btn-primary"}
      onClick={onClick}
    >
      {icon === "play" && (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M7 4.5v15l12-7.5z" />
        </svg>
      )}
      <span>{label}</span>
    </button>
  );
}

function Image({
  src,
  alt,
  width,
  height,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  ratio?: string;
  fit?: string;
}) {
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      draggable={false}
      style={{ width, height, objectFit: "contain", display: "block" }}
    />
  );
}


type AgeGroup =
  | "0-9"
  | "10-19"
  | "20-29"
  | "30-39"
  | "40-49"
  | "50-59"
  | "60-69"
  | "70-79"
  | "80-89"
  | "90+";
type Gender = "Man" | "Vrouw" | "X";
type CountryCode = "BE" | "NL";
type PoliticalLeaning =
  | "Extreemlinks"
  | "Links"
  | "Centrum"
  | "Rechts"
  | "Extreemrechts";

type AgeDecade =
  | "0+"
  | "10+"
  | "20+"
  | "30+"
  | "40+"
  | "50+"
  | "60+"
  | "70+"
  | "80+"
  | "90+";

const AGE_DECADES: AgeDecade[] = [
  "0+",
  "10+",
  "20+",
  "30+",
  "40+",
  "50+",
  "60+",
  "70+",
  "80+",
  "90+",
];

type PoliticalChoice = PoliticalLeaning | "Geen";
type OnboardingStep = "none" | "intro" | "asl";

const POLITICS_ITEMS: Array<{
  key: PoliticalLeaning;
  emoji: string;
  shortLabel: string;
}> = [
  { key: "Extreemlinks", emoji: "🚩", shortLabel: "Alles gratis" },
  { key: "Links", emoji: "🤝", shortLabel: "Samen delen" },
  { key: "Centrum", emoji: "🧇", shortLabel: "Half & half" },
  { key: "Rechts", emoji: "💼", shortLabel: "Eigen boontjes" },
  { key: "Extreemrechts", emoji: "🧱", shortLabel: "Deur op slot" },
];

const POLITICS_LABELS: Record<PoliticalLeaning, string> = {
  Extreemlinks: "🚩 Alles gratis",
  Links: "🤝 Samen delen",
  Centrum: "🧇 Half & half",
  Rechts: "💼 Eigen boontjes",
  Extreemrechts: "🧱 Deur op slot",
};

const APOLITICAL_OPTIONS = [
  "🙈 Liever niet",
  "🍿 Ik kijk toe",
  "🥱 Saai",
  "🧘 Zen, geen mening",
];

function decadeToGroup(decade: AgeDecade | null): AgeGroup {
  if (!decade) return "30-39";
  if (decade === "90+") return "90+";
  const start = parseInt(decade, 10);
  return `${start}-${start + 9}` as AgeGroup;
}

type ReactionId = string;

type PaperId = "vrtnws" | "standaard" | "hln" | "demorgen" | "nieuwsblad";
type ChartBreakdown = "totaal" | "leeftijd" | "geslacht" | "locatie" | "politiek";
type HeaderTab = "koppen" | "reactie" | "themas" | "mijn";
type KoppenSubtab = "lokaal" | "buurlanden" | "betrokkenen";

interface ReactionOption {
  id: ReactionId;
  emoji: string;
  label: string;
  votes: number;
}

interface PaperMeta {
  id: PaperId;
  name: string;
  short: string;
  logo: string;
}

interface NewspaperCoverage {
  paperId: PaperId;
  headline: string;
  angle: string;
  href: string;
}

interface NeighborCoverage {
  country: string;
  outlet: string;
  headline: string;
  angle: string;
  href: string;
}

interface SocialSource {
  platform: "X";
  name: string;
  handle: string;
  text: string;
  date: string;
  href: string;
}

interface NewsStory {
  id: string;
  theme: string;
  regions: string[];
  featuredPaperId: PaperId;
  headline: string;
  context: string;
  reactions: ReactionOption[];
  coverage: NewspaperCoverage[];
  neighbors: NeighborCoverage[];
  involved: SocialSource[];
}

const PAPERS: Record<PaperId, PaperMeta> = {
  vrtnws: { id: "vrtnws", name: "VRT NWS", short: "VRT", logo: import.meta.env.BASE_URL + "logos/logo-vrtnws.png" },
  standaard: { id: "standaard", name: "De Standaard", short: "DS", logo: import.meta.env.BASE_URL + "logos/logo-standaard.png" },
  hln: { id: "hln", name: "HLN", short: "HLN", logo: import.meta.env.BASE_URL + "logos/logo-hln.png" },
  demorgen: { id: "demorgen", name: "De Morgen", short: "DM", logo: import.meta.env.BASE_URL + "logos/logo-demorgen.png" },
  nieuwsblad: { id: "nieuwsblad", name: "Nieuwsblad", short: "NB", logo: import.meta.env.BASE_URL + "logos/logo-nieuwsblad.png" },
};

const AGE_GROUPS: AgeGroup[] = [
  "0-9",
  "10-19",
  "20-29",
  "30-39",
  "40-49",
  "50-59",
  "60-69",
  "70-79",
  "80-89",
  "90+",
];
const GENDERS: Gender[] = ["Man", "Vrouw", "X"];
const POLITICAL_LEANINGS: PoliticalLeaning[] = [
  "Extreemlinks",
  "Links",
  "Centrum",
  "Rechts",
  "Extreemrechts",
];

const COUNTRIES: Array<{ code: CountryCode; label: string }> = [
  { code: "BE", label: "België" },
  { code: "NL", label: "Nederland" },
];

interface RegionSpec {
  name: string;
  weight: number;
  skew: number;
}

const COUNTRY_REGIONS: Record<CountryCode, RegionSpec[]> = {
  BE: [
    { name: "Limburg", weight: 0.11, skew: 0 },
    { name: "Antwerpen", weight: 0.17, skew: 1 },
    { name: "Oost-Vlaanderen", weight: 0.14, skew: 2 },
    { name: "West-Vlaanderen", weight: 0.11, skew: 3 },
    { name: "Vlaams-Brabant", weight: 0.11, skew: 4 },
    { name: "Brussel", weight: 0.09, skew: 5 },
    { name: "Henegouwen", weight: 0.08, skew: 1 },
    { name: "Luik", weight: 0.07, skew: 2 },
    { name: "Waals-Brabant", weight: 0.05, skew: 3 },
    { name: "Namen", weight: 0.04, skew: 4 },
    { name: "Luxemburg", weight: 0.03, skew: 5 },
  ],
  NL: [
    { name: "Noord-Holland", weight: 0.16, skew: 0 },
    { name: "Zuid-Holland", weight: 0.18, skew: 1 },
    { name: "Utrecht", weight: 0.09, skew: 2 },
    { name: "Noord-Brabant", weight: 0.14, skew: 3 },
    { name: "Gelderland", weight: 0.11, skew: 4 },
    { name: "Limburg", weight: 0.07, skew: 5 },
    { name: "Overijssel", weight: 0.07, skew: 1 },
    { name: "Groningen", weight: 0.04, skew: 2 },
    { name: "Friesland", weight: 0.04, skew: 3 },
    { name: "Drenthe", weight: 0.03, skew: 4 },
    { name: "Flevoland", weight: 0.04, skew: 5 },
    { name: "Zeeland", weight: 0.03, skew: 0 },
  ],
};

const AGE_SPECS: Record<AgeGroup, { weight: number; skew: number }> = {
  "0-9": { weight: 0.01, skew: 5 },
  "10-19": { weight: 0.09, skew: 3 },
  "20-29": { weight: 0.18, skew: 0 },
  "30-39": { weight: 0.2, skew: 1 },
  "40-49": { weight: 0.18, skew: 2 },
  "50-59": { weight: 0.15, skew: 1 },
  "60-69": { weight: 0.11, skew: 4 },
  "70-79": { weight: 0.06, skew: 2 },
  "80-89": { weight: 0.015, skew: 3 },
  "90+": { weight: 0.005, skew: 5 },
};

const GENDER_SPECS: Record<Gender, { weight: number; skew: number }> = {
  Man: { weight: 0.52, skew: 0 },
  Vrouw: { weight: 0.44, skew: 2 },
  X: { weight: 0.04, skew: 3 },
};

const POLITICS_SPECS: Record<PoliticalLeaning, { weight: number; skew: number }> = {
  Extreemlinks: { weight: 0.1, skew: 1 },
  Links: { weight: 0.25, skew: 0 },
  Centrum: { weight: 0.3, skew: 2 },
  Rechts: { weight: 0.25, skew: 5 },
  Extreemrechts: { weight: 0.1, skew: 6 },
};

function computeGroupCounts(
  reactions: ReactionOption[],
  weight: number,
  skew: number
): Record<ReactionId, number> {
  const result: Record<ReactionId, number> = {};
  const n = reactions.length;
  reactions.forEach((r, idx) => {
    const tilt =
      idx === skew % n
        ? 1.32
        : idx === (skew + 1) % n
        ? 1.12
        : idx === (skew + 3) % n
        ? 0.78
        : 0.96;
    result[r.id] = Math.max(1, Math.round(r.votes * weight * tilt));
  });
  return result;
}

interface RubriekItem {
  id: string;
  label: string;
  storyId?: string;
}

const RUBRIEKEN: RubriekItem[] = [
  { id: "politiek", label: "Politiek", storyId: "cyberaanval-mr" },
  { id: "veiligheid", label: "Veiligheid", storyId: "dreiging-defensiebedrijven" },
  { id: "koningshuis", label: "Koningshuis", storyId: "kersttoespraak-koning" },
  { id: "economie", label: "Economie", storyId: "record-faillissementen" },
  { id: "sport", label: "Sport", storyId: "van-aert-namen" },
  { id: "buitenland", label: "Buitenland", storyId: "aanval-cuba" },
  { id: "klimaat", label: "Klimaat", storyId: "warmste-jaar-belgie" },
  { id: "tech", label: "Tech", storyId: "blackboard-cyberaanval" },
];

function storyThemeId(story: NewsStory): string {
  const hit = RUBRIEKEN.find(
    (r) => r.storyId === story.id || r.label === story.theme
  );
  return hit ? hit.id : "";
}

function RubriekIcon({ id, color }: { id: string; color: string }) {
  const p = {
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (id) {
    case "politiek":
      return (
        <svg {...p}>
          <path d="M3 20h18" />
          <path d="M4 10h16" />
          <path d="M12 3L4 8v2h16V8l-8-5z" />
          <path d="M6 10v10M10 10v10M14 10v10M18 10v10" />
        </svg>
      );
    case "veiligheid":
      return (
        <svg {...p}>
          <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
          <path d="M9.5 12l1.8 1.8L15 10" />
        </svg>
      );
    case "koningshuis":
      return (
        <svg {...p}>
          <path d="M3 18h18l-2-10-4 4-3-6-3 6-4-4-2 10z" />
          <path d="M5 21h14" />
        </svg>
      );
    case "economie":
      return (
        <svg {...p}>
          <path d="M3 17l6-6 4 4 8-8" />
          <path d="M15 7h6v6" />
        </svg>
      );
    case "sport":
      return (
        <svg {...p}>
          <path d="M8 21h8M12 17v4" />
          <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
          <path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3" />
        </svg>
      );
    case "buitenland":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" />
          <path d="M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18" />
        </svg>
      );
    case "klimaat":
      return (
        <svg {...p}>
          <path d="M5 20c8 0 14-6 14-14V4h-2C9 4 4 9 4 17v3h1z" />
          <path d="M5 19l8-8" />
        </svg>
      );
    default:
      return (
        <svg {...p}>
          <rect x="7" y="7" width="10" height="10" rx="2" />
          <path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4" />
        </svg>
      );
  }
}

const STORIES: NewsStory[] = [
  {
    id: "cyberaanval-mr",
    theme: "Politiek",
    regions: ["Brussel", "Vlaams-Brabant", "Antwerpen", "Waals-Brabant"],
    featuredPaperId: "hln",
    headline:
      "MR-voorzitter Georges-Louis Bouchez beweert de hackers te kunnen identificeren en verzekert dat ze zullen worden vervolgd: “Ik heb genoeg bewijs”",
    context: "25/12/2026",
    reactions: [
      { id: "sherlock", emoji: "🕵️", label: "Sherlock Bouchez", votes: 296 },
      { id: "goed-gereageerd", emoji: "👏", label: "Goed gereageerd", votes: 248 },
      { id: "wachtwoord", emoji: "🔓", label: "Wachtwoord 1234", votes: 214 },
      { id: "genant", emoji: "😬", label: "Wat gênant", votes: 168 },
      { id: "bluf", emoji: "🎭", label: "Pure bluf", votes: 124 },
      { id: "clickbait", emoji: "🎣", label: "Clickbait alert", votes: 98 },
    ],
    coverage: [
      {
        paperId: "hln",
        headline: "MR-voorzitter Georges-Louis Bouchez beweert de hackers te kunnen identificeren en verzekert dat ze zullen worden vervolgd: “Ik heb genoeg bewijs”",
        angle: "Bouchez over de daders",
        href: "https://www.hln.be/binnenland/mr-voorzitter-georges-louis-bouchez-beweert-de-hackers-te-kunnen-identificeren-en-verzekert-dat-ze-zullen-worden-vervolgd-ik-heb-genoeg-bewijs~aa69e000/",
      },
      {
        paperId: "vrtnws",
        headline: "Hackers versturen bericht vanaf officieel e-mailadres MR, voorzitter Bouchez verzekert dat daders vervolgd zullen worden",
        angle: "Liveblog",
        href: "https://www.vrt.be/vrtnws/nl/liveblog/hackers-versturen-bericht-vanaf-officieel-emailadres-mr-voorzi~1797748508936/",
      },
      {
        paperId: "standaard",
        headline: "MR slachtoffer van cyberaanval",
        angle: "Wat er gebeurde",
        href: "https://www.standaard.be/politiek/mr-slachtoffer-van-cyberaanval/166744103.html",
      },
      {
        paperId: "demorgen",
        headline: "MR-voorzitter Georges-Louis Bouchez beweert hackers te kunnen identificeren na cyberaanval: ‘Ik heb genoeg bewijs’",
        angle: "Reactie van de voorzitter",
        href: "https://www.demorgen.be/snelnieuws/mr-voorzitter-georges-louis-bouchez-beweert-hackers-te-kunnen-identificeren-na-cyberaanval-ik-heb-genoeg-bewijs~ba69e000/",
      },
      {
        paperId: "nieuwsblad",
        headline: "MR-voorzitter Bouchez: “Daders van cyberaanval tegen partij zullen worden vervolgd”",
        angle: "Vervolging van de daders",
        href: "https://www.nieuwsblad.be/nieuws/mr-voorzitter-bouchez-daders-van-cyberaanval-tegen-partij-zullen-worden-vervolgd/166748386.html",
      },
    ],
    neighbors: [],
    involved: [
      {
        platform: "X",
        name: "Georges-L. Bouchez",
        handle: "@GLBouchez",
        text: "“Depuis 9h00 ce matin, le site du MR a fait l’objet d’une cyberattaque. Elle a été maîtrisée très rapidement et nous relevons les éléments qui permettent l’identification de l’auteur.”",
        date: "25/12/2026",
        href: "https://x.com/GLBouchez/status/2136505056513949796",
      },
      {
        platform: "X",
        name: "MR",
        handle: "@MR_officiel",
        text: "Deelde het officiële statement van voorzitter Bouchez over de cyberaanval op de partijwebsite.",
        date: "25/12/2026",
        href: "https://x.com/MR_officiel/status/2136505814789877817",
      },
    ],
  },
  {
    id: "dreiging-defensiebedrijven",
    theme: "Veiligheid",
    regions: ["Limburg", "Antwerpen", "Oost-Vlaanderen", "Luik"],
    featuredPaperId: "vrtnws",
    headline:
      "Verhoogd dreigingsniveau defensiebedrijven blijft van kracht, Francken: \"Geweld zal nog toenemen\"",
    context: "25/12/2026",
    reactions: [
      { id: "goed-bewaakt", emoji: "🛡️", label: "Goed bewaakt", votes: 318 },
      { id: "terecht-alert", emoji: "👀", label: "Terecht alert", votes: 242 },
      { id: "beetje-eng", emoji: "😰", label: "Beetje eng", votes: 196 },
      { id: "koude-oorlog", emoji: "🥶", label: "Koude oorlog", votes: 164 },
      { id: "bangmakerij", emoji: "📣", label: "Bangmakerij", votes: 128 },
      { id: "alweer-rusland", emoji: "🔁", label: "Alweer Rusland", votes: 96 },
    ],
    coverage: [
      {
        paperId: "vrtnws",
        headline: "Verhoogd dreigingsniveau defensiebedrijven blijft van kracht, Francken: \"Geweld zal nog toenemen\"",
        angle: "Stand van de dreiging",
        href: "https://www.vrt.be/vrtnws/nl/2026/12/25/defensiebedrijven-dreiging-rusland-extreemlinks-francken/",
      },
      {
        paperId: "standaard",
        headline: "Verhoogd dreigingsniveau bij Belgische defensiebedrijven blijft van kracht, Theo Francken wijst naar Rusland",
        angle: "Francken wijst naar Rusland",
        href: "https://www.standaard.be/binnenland/verhoogd-dreigingsniveau-bij-belgische-defensiebedrijven-blijft-van-kracht-theo-francken-wijst-naar-rusland/166733209.html",
      },
      {
        paperId: "hln",
        headline: "“Front van Poetin is geopend, dit zal alleen maar intensiveren”: defensieminister Theo Francken over dreiging tegen defensiebedrijven",
        angle: "Interview met de minister",
        href: "https://www.hln.be/binnenland/front-van-poetin-is-geopend-dit-zal-alleen-maar-intensiveren-defensieminister-theo-francken-over-dreiging-tegen-defensiebedrijven~a8aab98f/",
      },
      {
        paperId: "demorgen",
        headline: "Mogelijke droneaanvallen, een verhoogd dreigingsniveau en bedrijven die hun beveiliging opvoeren: wat is er aan de hand in de defensie-industrie?",
        angle: "Uitleg en context",
        href: "https://www.demorgen.be/nieuws/mogelijke-droneaanvallen-een-verhoogd-dreigingsniveau-en-bedrijven-die-hun-beveiliging-opvoeren-wat-is-er-aan-de-hand-in-de-defensie-industrie~bcb4016e/",
      },
      {
        paperId: "nieuwsblad",
        headline: "Francken over dreiging tegen defensiebedrijven: “Grote kans dat ze gaan opschalen”",
        angle: "Wat volgt er",
        href: "https://www.nieuwsblad.be/binnenland/francken-over-dreiging-tegen-defensiebedrijven-grote-kans-dat-ze-gaan-opschalen/166740920.html",
      },
    ],
    neighbors: [
      {
        country: "NL",
        outlet: "NOS",
        headline: "Belgische inlichtingendiensten waarschuwen voor mogelijke sabotage bij defensiebedrijven",
        angle: "Nederlandse blik",
        href: "https://nos.nl/artikel/2645285-belgische-inlichtingendiensten-waarschuwen-voor-mogelijke-sabotage-bij-defensiebedrijven",
      },
      {
        country: "FR",
        outlet: "Le Monde",
        headline: "En Belgique, la décision de reporter l’achat de F-35 exaspère l’ambassadeur américain",
        angle: "Defensiedossier in Frankrijk",
        href: "https://www.lemonde.fr/international/article/2026/12/24/en-belgique-la-decision-de-reporter-l-achat-de-f-35-exaspere-l-ambassadeur-americain_6825053_3210.html",
      },
    ],
    involved: [
      {
        platform: "X",
        name: "Theo Francken",
        handle: "@FranckenTheo",
        text: "“Wat een hetze de laatste dagen… enkele puntjes op de Kerst-i. Defensie staat sterker dan de laatste 30 jaar.”",
        date: "25/12/2026",
        href: "https://x.com/FranckenTheo/status/2136332382202446124",
      },
      {
        platform: "X",
        name: "Theo Francken",
        handle: "@FranckenTheo",
        text: "“Just signed the transfer of 10 F16 fighter jets to our friends from the East.”",
        date: "24/12/2026",
        href: "https://x.com/FranckenTheo/status/2136068675606327707",
      },
      {
        platform: "X",
        name: "Volodymyr Zelenskyy",
        handle: "@ZelenskyyUa",
        text: "“We thank our Belgian partners for taking another step toward strengthening Ukraine’s combat aviation capabilities.”",
        date: "24/12/2026",
        href: "https://x.com/ZelenskyyUa/status/2136122312801882567",
      },
    ],
  },
  {
    id: "kersttoespraak-koning",
    theme: "Koningshuis",
    regions: ["West-Vlaanderen", "Limburg", "Oost-Vlaanderen", "Brussel"],
    featuredPaperId: "standaard",
    headline:
      "Koning Filip is ongewoon scherp in kerstboodschap: “Dit collectieve falen had vermeden kunnen worden”",
    context: "24/12/2026",
    reactions: [
      { id: "raak-gezegd", emoji: "🎯", label: "Raak gezegd", votes: 356 },
      { id: "eindelijk-duidelijk", emoji: "👏", label: "Eindelijk duidelijk", votes: 264 },
      { id: "holle-woorden", emoji: "🙄", label: "Holle woorden", votes: 188 },
      { id: "te-laat", emoji: "⏰", label: "Te laat", votes: 154 },
      { id: "media-smullen", emoji: "🗞️", label: "Media smullen", votes: 132 },
      { id: "overgeanalyseerd", emoji: "🔍", label: "Overgeanalyseerd", votes: 88 },
    ],
    coverage: [
      {
        paperId: "standaard",
        headline: "Koning Filip is ongewoon scherp in kerstboodschap: “Dit collectieve falen had vermeden kunnen worden”",
        angle: "De toespraak gewikt",
        href: "https://www.standaard.be/politiek/koning-filip-is-ongewoon-scherp-in-kerstboodschap-dit-collectieve-falen-had-vermeden-kunnen-worden/166690437.html",
      },
      {
        paperId: "vrtnws",
        headline: "Koning spaart kritiek op politici niet na mislukking begrotingsgesprekken: \"Collectief falen had vermeden kunnen worden\"",
        angle: "Verslag van de toespraak",
        href: "https://www.vrt.be/vrtnws/nl/2026/12/24/kersttoespraak-koning-filip/",
      },
      {
        paperId: "hln",
        headline: "“Geen glimlach, geen gebaren, maar diepe ontgoocheling”: hoe koning Filip in 420 woorden genadeloos uithaalt naar de Belgische politici",
        angle: "Analyse van de toon",
        href: "https://www.hln.be/binnenland/geen-glimlach-geen-gebaren-maar-diepe-ontgoocheling-hoe-koning-filip-in-420-woorden-genadeloos-uithaalt-naar-de-belgische-politici~a03e8c16/",
      },
      {
        paperId: "demorgen",
        headline: "Koning Filip waarschuwt in kersttoespraak voor ‘brutale heerszucht’ in Oekraïne en politieke stilstand in Brussel",
        angle: "Oekraïne en Brussel",
        href: "https://www.demorgen.be/snelnieuws/koning-filip-waarschuwt-in-kersttoespraak-voor-brutale-heerszucht-in-oekraine-en-politieke-stilstand-in-brussel~bbbb7b97/",
      },
      {
        paperId: "nieuwsblad",
        headline: "Koning haalt in toespraak keihard uit naar politiek en hekelt “persoonlijke conflicten en misplaatste uitlatingen”",
        angle: "Kritiek op de politiek",
        href: "https://www.nieuwsblad.be/binnenland/koning-haalt-in-toespraak-keihard-uit-naar-politiek-en-hekelt-persoonlijke-conflicten-en-misplaatste-uitlatingen/166717379.html",
      },
    ],
    neighbors: [
      {
        country: "NL",
        outlet: "NOS",
        headline: "Koning Filip gebruikt kersttoespraak voor uithaal naar ruziënde Belgische politici",
        angle: "Nederlandse verslaggeving",
        href: "https://nos.nl/artikel/2645242-koning-filip-gebruikt-kersttoespraak-voor-uithaal-naar-ruziende-belgische-politici",
      },
      {
        country: "NL",
        outlet: "NOS Video",
        headline: "Koning Filip over politiek: 'Collectief falen had vermeden kunnen worden'",
        angle: "Fragment uit de toespraak",
        href: "https://nos.nl/video/2645247-koning-filip-over-politiek-collectief-falen-had-vermeden-kunnen-worden",
      },
      {
        country: "NL",
        outlet: "NRC",
        headline: "Scherpe woorden van Belgische koning Filip (naast kersttoespraak Willem-Alexander)",
        angle: "Vergelijking BE vs. NL",
        href: "https://www.nrc.nl/nieuws/2026/12/25/koning-willem-alexander-spreekt-zich-in-kersttoespraak-uit-over-ai-een-uitgestoken-hand-doet-meer-dan-duizend-digitale-duimpjes-a4944618",
      },
    ],
    involved: [
      {
        platform: "X",
        name: "Belgian Royal Palace",
        handle: "@MonarchieBe",
        text: "“Toespraak van de Koning ter gelegenheid van Kerstmis en Nieuwjaar. Bekijk zijn volledige toespraak hier.”",
        date: "24/12/2026",
        href: "https://x.com/MonarchieBe/status/2136069382719640051",
      },
      {
        platform: "X",
        name: "Belgian Royal Palace (FR)",
        handle: "@MonarchieBe",
        text: "“Discours du Roi à l’occasion de Noël et du Nouvel An. Regardez-le en intégralité ici.”",
        date: "24/12/2026",
        href: "https://x.com/MonarchieBe/status/2136069401007030350",
      },
    ],
  },
  {
    id: "record-faillissementen",
    theme: "Economie",
    regions: ["Limburg", "Antwerpen", "Oost-Vlaanderen", "West-Vlaanderen", "Vlaams-Brabant"],
    featuredPaperId: "vrtnws",
    headline:
      "“Faillissementsgolf groeit uit tot tsunami”: bijna 11.800 bedrijven gaan dit jaar failliet",
    context: "26/12/2026",
    reactions: [
      { id: "steun-lokaal", emoji: "🤝", label: "Steun lokaal", votes: 312 },
      { id: "nieuwe-kansen", emoji: "🌱", label: "Nieuwe kansen", votes: 236 },
      { id: "zwaar-jaar", emoji: "😟", label: "Zwaar jaar", votes: 198 },
      { id: "beleid-faalt", emoji: "😡", label: "Beleid faalt", votes: 152 },
      { id: "voorspelbaar", emoji: "🔮", label: "Voorspelbaar", votes: 121 },
      { id: "woordtsunami", emoji: "🌊", label: "Woordtsunami", votes: 72 },
    ],
    coverage: [
      {
        paperId: "vrtnws",
        headline: "“Faillissementsgolf groeit uit tot tsunami”: bijna 11.800 bedrijven gaan dit jaar failliet",
        angle: "Analyse van Unizo",
        href: "https://www.vrt.be/vrtnws/nl/2026/12/24/unizo/",
      },
      {
        paperId: "hln",
        headline: "2026 wordt recordjaar voor aantal faillissementen, verwacht Unizo",
        angle: "Recordjaar verwacht",
        href: "https://www.hln.be/binnenland/2026-wordt-recordjaar-voor-aantal-faillissementen-verwacht-unizo~a3bee162/",
      },
      {
        paperId: "demorgen",
        headline: "Unizo verwacht recordaantal van 11.800 faillissementen voor 2026",
        angle: "Cijfers van Unizo",
        href: "https://www.demorgen.be/nieuws/unizo-verwacht-recordaantal-van-11-800-faillissementen-voor-2026~be15549e/",
      },
      {
        paperId: "nieuwsblad",
        headline: "Unizo verwacht recordaantal faillissementen in 2026",
        angle: "Verwachting voor 2026",
        href: "https://www.nieuwsblad.be/economie/unizo-verwacht-recordaantal-faillissementen-in-2026/166751859.html",
      },
    ],
    neighbors: [],
    involved: [],
  },
  {
    id: "van-aert-namen",
    theme: "Sport",
    regions: ["Namen", "Antwerpen", "Limburg", "West-Vlaanderen"],
    featuredPaperId: "standaard",
    headline:
      "Wout van Aert boekt in Namen zijn eerste crosszege in twee jaar: “Het publiek heeft me naar de finish gedragen”",
    context: "27/12/2026",
    reactions: [
      { id: "kippenvel", emoji: "🥹", label: "Kippenvel", votes: 341 },
      { id: "eindelijk-wout", emoji: "🎉", label: "Eindelijk Wout!", votes: 287 },
      { id: "foei-boe", emoji: "🙉", label: "Foei, boe!", votes: 176 },
      { id: "cross-saai", emoji: "😐", label: "Cross? Saai", votes: 98 },
      { id: "woutmania", emoji: "🧈", label: "Woutmania", votes: 133 },
      { id: "alweer-wout", emoji: "🔁", label: "Alweer Wout", votes: 61 },
    ],
    coverage: [
      {
        paperId: "standaard",
        headline: "Wout van Aert boekt in Namen zijn eerste crosszege in twee jaar: “Het publiek heeft me naar de finish gedragen”",
        angle: "Van Aert over het publiek",
        href: "https://www.standaard.be/sport/wout-van-aert-boekt-in-namen-zijn-eerste-crosszege-in-twee-jaar-het-publiek-heeft-me-naar-de-finish-gedragen/166777111.html",
      },
      {
        paperId: "nieuwsblad",
        headline: "Publiek in Namen droeg Wout van Aert bijna tot de finish, maar dat had ook een keerzijde: “De eerste keer dat er zo hard boe naar mij werd geroepen”",
        angle: "Applaus en boegeroep",
        href: "https://www.nieuwsblad.be/sport/wielrennen/veldrijden/publiek-in-namen-droeg-wout-van-aert-bijna-tot-de-finish-maar-dat-had-ook-een-keerzijde-de-eerste-keer-dat-er-zo-hard-boe-naar-mij-werd-geroepen/166738983.html",
      },
      {
        paperId: "hln",
        headline: "Ervaring en verstand van ‘chouchou’ Wout van Aert bleken maatje groter dan durf en techniek: “Het deed letterlijk pijn aan mijn oren”",
        angle: "Nabeschouwing",
        href: "https://www.hln.be/veldrijden/ervaring-en-verstand-van-chouchou-wout-van-aert-bleken-maatje-groter-dan-durf-en-techniek-het-deed-letterlijk-pijn-aan-mijn-oren~acda0cec/",
      },
      {
        paperId: "demorgen",
        headline: "Ervaring en verstand van ‘chouchou’ Wout van Aert bleken maatje groter dan durf en techniek",
        angle: "Analyse van de cross",
        href: "https://www.demorgen.be/sport/ervaring-en-verstand-van-chouchou-wout-van-aert-bleken-maatje-groter-dan-durf-en-techniek~bcda0cec/",
      },
    ],
    neighbors: [],
    involved: [],
  },
  {
    id: "aanval-cuba",
    theme: "Buitenland",
    regions: ["Brussel", "Antwerpen", "Limburg", "Luik", "Oost-Vlaanderen"],
    featuredPaperId: "vrtnws",
    headline:
      "“Prikactie om regime weg te krijgen”: 5 vragen over “volledig illegale” Amerikaanse aanval op Cuba",
    context: "28/12/2026",
    reactions: [
      { id: "viva-cuba", emoji: "🇨🇺", label: "Viva Cuba", votes: 183 },
      { id: "regime-weg", emoji: "🤨", label: "Regime weg", votes: 112 },
      { id: "geschokt", emoji: "😱", label: "Geschokt", votes: 334 },
      { id: "volledig-illegaal", emoji: "⚖️", label: "Volledig illegaal", votes: 276 },
      { id: "liveblogmoe", emoji: "🍿", label: "Liveblogmoe", votes: 97 },
      { id: "ver-weg", emoji: "🌍", label: "Ver weg", votes: 68 },
    ],
    coverage: [
      {
        paperId: "vrtnws",
        headline: "“Prikactie om regime weg te krijgen”: 5 vragen over “volledig illegale” Amerikaanse aanval op Cuba",
        angle: "Vraag en antwoord",
        href: "https://www.vrt.be/vrtnws/nl/2026/12/28/cuba-aanval-vs-vraag-en-antwoord/",
      },
      {
        paperId: "standaard",
        headline: "“Dit is Cuba en dit is ons volk”: Cubaanse president spreekt duizenden betogers toe aan Amerikaanse ambassade in Havana",
        angle: "Protest in Havana",
        href: "https://www.standaard.be/buitenland/dit-is-cuba-en-dit-is-ons-volk-cubaanse-president-spreekt-duizenden-betogers-toe-aan-amerikaanse-ambassade-in-havana/35131945.html",
      },
      {
        paperId: "hln",
        headline: "Democraten willen beperking bevoegdheid Trump na aanval op Cuba - Demonstraties in verschillende landen",
        angle: "Reacties in de VS en elders",
        href: "https://www.hln.be/buitenland/democraten-willen-beperking-bevoegdheid-trump-na-aanval-op-cuba-demonstraties-in-verschillende-landen~a79c6d94/",
      },
      {
        paperId: "demorgen",
        headline: "Live - Cuba zal niet ‘onder druk’ van VS in dialoog gaan • VN-Veiligheidsraad houdt dinsdag spoedzitting over Cuba",
        angle: "Liveblog",
        href: "https://www.demorgen.be/nieuws/live-cuba-zal-niet-onder-druk-van-vs-in-dialoog-gaan-vn-veiligheidsraad-houdt-dinsdag-spoedzitting-over-cuba~b4378a07/",
      },
      {
        paperId: "nieuwsblad",
        headline: "LIVE CUBA. Democraten willen Trumps militaire bevoegdheden beperken - VN-Veiligheidsraad dinsdag bijeen voor spoedzitting",
        angle: "Liveblog",
        href: "https://www.nieuwsblad.be/nieuws/live-cuba.-democraten-willen-trumps-militaire-bevoegdheden-beperken-vn-veiligheidsraad-dinsdag-bijeen-voor-spoedzitting/166787510.html",
      },
    ],
    neighbors: [
      {
        country: "NL",
        outlet: "NOS",
        headline: "Trump: VS valt Cuba aan, militaire doelen in haven van Havana geraakt",
        angle: "Nederlandse verslaggeving",
        href: "https://nos.nl/artikel/2645580-trump-vs-valt-cuba-aan-militaire-doelen-in-haven-van-havana-geraakt",
      },
      {
        country: "DE",
        outlet: "tagesschau",
        headline: "US-Militär hat Ziele in Kuba angegriffen - Militärische Anlagen getroffen",
        angle: "Duitse verslaggeving",
        href: "https://www.tagesschau.de/ausland/amerika/usa-kuba-angriff-100.html",
      },
      {
        country: "FR",
        outlet: "Le Monde",
        headline: "Ce que l’on sait des frappes américaines à Cuba",
        angle: "Franse verslaggeving",
        href: "https://www.lemonde.fr/international/article/2026/12/28/ce-que-l-on-sait-des-frappes-americaines-a-cuba_6826068_3210.html",
      },
    ],
    involved: [],
  },
  {
    id: "warmste-jaar-belgie",
    theme: "Klimaat",
    regions: ["Limburg", "Antwerpen", "Oost-Vlaanderen", "West-Vlaanderen", "Vlaams-Brabant", "Brussel"],
    featuredPaperId: "vrtnws",
    headline:
      "2026 warmste jaar ooit gemeten in België: “3 graden warmer dan de tijd van de grootouders van mijn grootouders”",
    context: "18/12/2026",
    reactions: [
      { id: "lekker-toch", emoji: "😎", label: "Lekker toch?", votes: 189 },
      { id: "belgische-wijn", emoji: "🍷", label: "Belgische wijn", votes: 118 },
      { id: "te-heet", emoji: "🥵", label: "Te heet", votes: 327 },
      { id: "arme-ijsbeer", emoji: "😢", label: "Arme ijsbeer", votes: 251 },
      { id: "overgrootouders", emoji: "🧓", label: "Overgrootouders", votes: 86 },
      { id: "elk-jaar", emoji: "📈", label: "Elk jaar", votes: 64 },
    ],
    coverage: [
      {
        paperId: "vrtnws",
        headline: "2026 warmste jaar ooit gemeten in België: “3 graden warmer dan de tijd van de grootouders van mijn grootouders”",
        angle: "Cijfers van het KMI",
        href: "https://www.vrt.be/vrtnws/nl/2026/12/18/2026-wordt-warmste-jaar-ooit-gemeten-in-belgie/",
      },
      {
        paperId: "hln",
        headline: "HLN-weerman David Dehenauw: “2026 warmste jaar ooit gemeten in België”",
        angle: "Weerman Dehenauw",
        href: "https://www.hln.be/weernieuws/hln-weerman-david-dehenauw-2026-warmste-jaar-ooit-gemeten-in-belgie~ab2766d24/",
      },
      {
        paperId: "nieuwsblad",
        headline: "2026 wordt zeer waarschijnlijk het warmste jaar ooit in ons land",
        angle: "Verwachting voor het jaar",
        href: "https://www.nieuwsblad.be/natuur-en-wetenschap/2026-wordt-zeer-waarschijnlijk-het-warmste-jaar-ooit-in-ons-land/166454301.html",
      },
    ],
    neighbors: [],
    involved: [],
  },
  {
    id: "blackboard-cyberaanval",
    theme: "Tech",
    regions: ["Limburg", "Antwerpen", "Vlaams-Brabant", "Brussel", "Oost-Vlaanderen"],
    featuredPaperId: "standaard",
    headline:
      "Blackboard weer volledig online voor studenten van UAntwerpen en KU Leuven",
    context: "28/12/2026",
    reactions: [
      { id: "oef-online", emoji: "😮‍💨", label: "Oef, online", votes: 298 },
      { id: "examens-gered", emoji: "🎓", label: "Examens gered", votes: 207 },
      { id: "weer-hackers", emoji: "😡", label: "Weer hackers", votes: 241 },
      { id: "excuus-kwijt", emoji: "🐶", label: "Excuus kwijt", votes: 124 },
      { id: "echt-veilig", emoji: "🤨", label: "Echt veilig?", votes: 91 },
      { id: "liveblog-overkill", emoji: "📡", label: "Liveblog overkill", votes: 57 },
    ],
    coverage: [
      {
        paperId: "standaard",
        headline: "Blackboard weer volledig online voor studenten van UAntwerpen en KU Leuven",
        angle: "Platform weer online",
        href: "https://www.standaard.be/binnenland/blackboard-weer-volledig-online-voor-studenten-van-uantwerpen-en-ku-leuven/166793389.html",
      },
      {
        paperId: "hln",
        headline: "Blackboard bij UAntwerpen opnieuw online: geen gegevens van studenten of docenten gestolen",
        angle: "Geen gegevens gestolen",
        href: "https://www.hln.be/binnenland/blackboard-bij-uantwerpen-opnieuw-online-geen-gegevens-van-studenten-of-docenten-gestolen~a2c440ea/",
      },
      {
        paperId: "nieuwsblad",
        headline: "LIVE CYBERAANVALLEN. Blackboard terug volledig online bij KU Leuven, UHasselt, PXL en UCLL: “Geen gebruikersdata gecompromitteerd”",
        angle: "Liveblog",
        href: "https://www.nieuwsblad.be/binnenland/live-cyberaanvallen.-blackboard-terug-volledig-online-bij-ku-leuven-uhasselt-pxl-en-ucll-geen-gebruikersdata-gecompromitteerd/166553645.html",
      },
      {
        paperId: "demorgen",
        headline: "Live - Digitaal leerplatform Blackboard weer volledig online bij KU Leuven, UHasselt, PXL en UCLL, nog onbeschikbaar bij UAntwerpen",
        angle: "Liveblog",
        href: "https://www.demorgen.be/nieuws/live-digitaal-leerplatform-blackboard-weer-volledig-online-bij-ku-leuven-uhasselt-pxl-en-ucll-nog-onbeschikbaar-bij-uantwerpen~be0a0519/",
      },
      {
        paperId: "vrtnws",
        headline: "Ook bij UAntwerpen is Blackboard weer actief: geen gegevens van studenten of docenten gestolen",
        angle: "Liveblog",
        href: "https://www.vrt.be/vrtnws/nl/liveblog/ook-bij-uantwerpen-is-blackboard-weer-actief-geen-gegevens-van-~1797748508936",
      },
    ],
    neighbors: [],
    involved: [],
  },
];

function CountryFlagIcon({ country, size = 34 }: { country: string; size?: number }) {
  const theme = useGrokTheme();
  const renderSvg = () => {
    switch (country) {
      case "NL":
        return (
          <svg width={24} height={18} viewBox="0 0 24 18" aria-label="Nederland">
            <rect width="24" height="6" y="0" fill="#AE1C28" />
            <rect width="24" height="6" y="6" fill="#FFFFFF" />
            <rect width="24" height="6" y="12" fill="#21468B" />
          </svg>
        );
      case "FR":
        return (
          <svg width={24} height={18} viewBox="0 0 24 18" aria-label="Frankrijk">
            <rect width="8" height="18" x="0" fill="#002395" />
            <rect width="8" height="18" x="8" fill="#FFFFFF" />
            <rect width="8" height="18" x="16" fill="#ED2939" />
          </svg>
        );
      case "DE":
        return (
          <svg width={24} height={18} viewBox="0 0 24 18" aria-label="Duitsland">
            <rect width="24" height="6" y="0" fill="#000000" />
            <rect width="24" height="6" y="6" fill="#DD0000" />
            <rect width="24" height="6" y="12" fill="#FFCE00" />
          </svg>
        );
      case "LU":
        return (
          <svg width={24} height={18} viewBox="0 0 24 18" aria-label="Luxemburg">
            <rect width="24" height="6" y="0" fill="#ED2939" />
            <rect width="24" height="6" y="6" fill="#FFFFFF" />
            <rect width="24" height="6" y="12" fill="#00A1DE" />
          </svg>
        );
      default:
        return (
          <svg width={24} height={18} viewBox="0 0 24 18" aria-label={country}>
            <rect width="8" height="18" x="0" fill="#000000" />
            <rect width="8" height="18" x="8" fill="#FAE042" />
            <rect width="8" height="18" x="16" fill="#ED2939" />
          </svg>
        );
    }
  };

  return (
    <div
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: 8,
        border: `1px solid ${theme.border.subtle}`,
        background: theme.bg.subtle,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: 24,
          height: 18,
          borderRadius: 3,
          overflow: "hidden",
          boxShadow: "0 0 0 1px rgba(0,0,0,0.08)",
          display: "flex",
        }}
      >
        {renderSvg()}
      </div>
    </div>
  );
}

function PaperIcon({ paperId, size = 34 }: { paperId: PaperId; size?: number }) {
  const theme = useGrokTheme();
  const meta = PAPERS[paperId];
  return (
    <div
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: 8,
        overflow: "hidden",
        border: `1px solid ${theme.border.subtle}`,
        background: theme.bg.base,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Image
        src={meta.logo}
        alt={`Logo van ${meta.name}`}
        width={size}
        height={size}
        ratio="1/1"
        fit="contain"
      />
    </div>
  );
}

function ChoiceChip({
  label,
  selected,
  onClick,
  compact = false,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  compact?: boolean;
}) {
  const theme = useGrokTheme();
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: compact ? "6px 10px" : "8px 12px",
        borderRadius: theme.radius.full,
        border: `1px solid ${
          selected ? theme.fill.primary : theme.border.default
        }`,
        background: selected ? theme.fill.primary : theme.bg.base,
        color: selected ? theme.text.onPrimary : theme.text.primary,
        fontSize: compact ? "12px" : "13px",
        fontWeight: selected ? theme.weight.semibold : theme.weight.medium,
        fontFamily: theme.font.family,
        cursor: "pointer",
        lineHeight: 1.2,
      }}
    >
      {label}
    </button>
  );
}

export default function App() {
  const theme = useGrokTheme();
  const brandColor = theme.dataviz.categorical[0];

  const [country, setCountry] = useState<CountryCode>("BE");
  const [ageDecade, setAgeDecade] = useState<AgeDecade | null>(null);
  const [gender, setGender] = useState<Gender | null>(null);
  const [region, setRegion] = useState<string>("Limburg");
  const [locationMenuOpen, setLocationMenuOpen] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [themes, setThemes] = useState<string[]>(RUBRIEKEN.map((r) => r.id));
  const [themeDraft, setThemeDraft] = useState<string[]>(RUBRIEKEN.map((r) => r.id));
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);
  const [politics, setPolitics] = useState<PoliticalChoice | null>(null);
  const [aslDone, setAslDone] = useState<boolean>(false);
  const [onboardingStep, setOnboardingStep] = useState<OnboardingStep>("none");

  const age: AgeGroup = decadeToGroup(ageDecade);
  const isOnboarding = onboardingStep !== "none";

  const [storyIndex, setStoryIndex] = useState<number>(0);
  const [feedDone, setFeedDone] = useState<boolean>(false);
  const [votesByStory, setVotesByStory] = useState<
    Partial<Record<string, ReactionId>>
  >({});
  const [changingVote, setChangingVote] = useState<boolean>(false);
  const [chartView, setChartView] = useState<ChartBreakdown>("totaal");
  const [apoliticalChoice, setApoliticalChoice] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<HeaderTab>("reactie");
  const [koppenSubtab, setKoppenSubtab] = useState<KoppenSubtab>("lokaal");

  // Swipe-left gesture state
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const [dragX, setDragX] = useState<number>(0);

  const countryRegions = COUNTRY_REGIONS[country];

  const handleCountryChange = (next: CountryCode) => {
    setCountry(next);
    const firstRegion = COUNTRY_REGIONS[next][0].name;
    setRegion(firstRegion);
    setStoryIndex(0);
  };

  const orderedStories = useMemo(() => {
    const pool = STORIES.filter((s) => themes.includes(storyThemeId(s)));
    const list = pool.length > 0 ? pool : STORIES;
    if (shuffleSeed === 0) {
      const matching = list.filter((s) => s.regions.includes(region));
      const others = list.filter((s) => !s.regions.includes(region));
      return [...matching, ...others];
    }
    let seed = shuffleSeed * 9301 + 49297;
    const rand = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [region, themes, shuffleSeed]);

  const currentStory = orderedStories[storyIndex % orderedStories.length];
  const storyReactions = currentStory.reactions;
  const featuredPaper = PAPERS[currentStory.featuredPaperId];
  const userVote = votesByStory[currentStory.id];
  const showResults = Boolean(userVote) && !changingVote;

  const liveTotals = useMemo(() => {
    const counts: Record<ReactionId, number> = {};
    storyReactions.forEach((r) => {
      counts[r.id] = r.votes + (userVote === r.id ? 1 : 0);
    });
    return counts;
  }, [storyReactions, userVote]);

  const totalVoteCount = useMemo(() => {
    return storyReactions.reduce((sum, r) => sum + (liveTotals[r.id] || 0), 0);
  }, [storyReactions, liveTotals]);

  const sortedReactionBars = useMemo(() => {
    return [...storyReactions]
      .map((r) => {
        const count = liveTotals[r.id] || 0;
        const pct = Math.round((count / totalVoteCount) * 100);
        return {
          id: r.id,
          label: `${r.emoji} ${r.label}`,
          value: count,
          display: `${pct}%`,
          meta: `${count}`,
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [storyReactions, liveTotals, totalVoteCount]);

  const topThreeIds = useMemo(() => {
    return sortedReactionBars.map((b) => b.id);
  }, [sortedReactionBars]);

  const breakdownLegend = useMemo(() => {
    const topNames = topThreeIds.map((rid) => {
      const opt = storyReactions.find((r) => r.id === rid)!;
      return `${opt.emoji} ${opt.label}`;
    });
    return topNames;
  }, [storyReactions, topThreeIds]);

  const buildBreakdownRows = (
    keys: readonly string[],
    getLabel: (k: string) => string,
    getCounts: (k: string) => Record<ReactionId, number>,
    activeKey: string | null
  ) => {
    return keys.map((k) => {
      const counts = getCounts(k);
      const isActive = activeKey !== null && k === activeKey;
      const topVals = topThreeIds.map(
        (rid) => (counts[rid] || 0) + (isActive && userVote === rid ? 1 : 0)
      );
      const otherVal = storyReactions
        .filter((r) => !topThreeIds.includes(r.id))
        .reduce(
          (sum, r) =>
            sum + (counts[r.id] || 0) + (isActive && userVote === r.id ? 1 : 0),
          0
        );
      const values = otherVal > 0 ? [...topVals, otherVal] : topVals;
      const total = values.reduce((a, b) => a + b, 0);
      return {
        key: k,
        label: getLabel(k),
        values,
        total,
        isActive,
      };
    });
  };

  const ageRows = useMemo(
    () =>
      buildBreakdownRows(
        AGE_GROUPS,
        (ag) => ag,
        (ag) => {
          const spec = AGE_SPECS[ag as AgeGroup];
          return computeGroupCounts(storyReactions, spec.weight, spec.skew);
        },
        age
      ),
    [storyReactions, topThreeIds, userVote, age]
  );

  const genderRows = useMemo(
    () =>
      buildBreakdownRows(
        GENDERS,
        (g) => g,
        (g) => {
          const spec = GENDER_SPECS[g as Gender];
          return computeGroupCounts(storyReactions, spec.weight, spec.skew);
        },
        gender
      ),
    [storyReactions, topThreeIds, userVote, gender]
  );

  const regionRows = useMemo(
    () =>
      buildBreakdownRows(
        countryRegions.map((r) => r.name),
        (name) => name,
        (name) => {
          const spec =
            countryRegions.find((r) => r.name === name) || countryRegions[0];
          return computeGroupCounts(storyReactions, spec.weight, spec.skew);
        },
        region
      ),
    [storyReactions, topThreeIds, userVote, region, countryRegions]
  );

  const politicsRows = useMemo(
    () =>
      buildBreakdownRows(
        [...POLITICAL_LEANINGS, "Geen"],
        (p) =>
          p === "Geen"
            ? "🧘 Zen, geen mening"
            : POLITICS_LABELS[p as PoliticalLeaning],
        (p) => {
          const spec =
            p === "Geen"
              ? { weight: 0.15, skew: 3 }
              : POLITICS_SPECS[p as PoliticalLeaning];
          return computeGroupCounts(storyReactions, spec.weight, spec.skew);
        },
        politics
      ),
    [storyReactions, topThreeIds, userVote, politics]
  );

  const handleVote = (reactionId: ReactionId) => {
    setVotesByStory((prev) => ({
      ...prev,
      [currentStory.id]: reactionId,
    }));
    setChangingVote(false);
    setActiveTab("reactie");
    setChartView("totaal");
  };

  const advanceStory = () => {
    if (storyIndex + 1 >= orderedStories.length) {
      setFeedDone(true);
    } else {
      setStoryIndex((prev) => prev + 1);
      setFeedDone(false);
    }
    setChangingVote(false);
    setActiveTab("reactie");
    setKoppenSubtab("lokaal");
    setChartView("totaal");
    setDragX(0);
  };

  const handleNextStory = () => {
    if (!aslDone) {
      setOnboardingStep("intro");
      setDragX(0);
      return;
    }
    advanceStory();
  };

  const nextButton = (
    <button
      type="button"
      onClick={() => {
        setMenuOpen(false);
        handleNextStory();
      }}
      style={{
        marginLeft: "auto",
        background: theme.fill.primary,
        color: theme.text.onPrimary,
        border: "none",
        borderRadius: theme.radius.full,
        padding: "6px 12px",
        fontSize: "12px",
        fontWeight: theme.weight.medium,
        fontFamily: theme.font.family,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: 4,
        flexShrink: 0,
        whiteSpace: "nowrap",
      }}
    >
      <span>{storyIndex + 1 >= orderedStories.length ? "Afronden" : "Volgende"}</span>
      <span aria-hidden="true">→</span>
    </button>
  );

  const finishOnboardingIfComplete = (
    nextAge: AgeDecade | null,
    nextGender: Gender | null,
    nextRegion: string,
    nextPolitics: PoliticalChoice | null,
    menuOpen: boolean
  ) => {
    if (menuOpen) return;
    if (nextAge && nextGender && nextRegion && nextPolitics) {
      const wasFirstTime = !aslDone;
      setTimeout(() => {
        setAslDone(true);
        setOnboardingStep("none");
        setLocationMenuOpen(false);
        if (wasFirstTime) {
          advanceStory();
        }
      }, 220);
    }
  };

  const handleResetAll = () => {
    setCountry("BE");
    setAgeDecade(null);
    setGender(null);
    setRegion("Limburg");
    setLocationMenuOpen(false);
    setPolitics(null);
    setAslDone(false);
    setOnboardingStep("none");
    setVotesByStory({});
    setStoryIndex(0);
    setFeedDone(false);
    setChangingVote(false);
    setChartView("totaal");
    setActiveTab("reactie");
    setKoppenSubtab("lokaal");
    setDragX(0);
    setThemes(RUBRIEKEN.map((r) => r.id));
    setThemeDraft(RUBRIEKEN.map((r) => r.id));
    setShuffleSeed(0);
  };

  const handleRestartFresh = () => {
    setVotesByStory({});
    setStoryIndex(0);
    setFeedDone(false);
    setChangingVote(false);
    setActiveTab("reactie");
    setKoppenSubtab("lokaal");
    setChartView("totaal");
    setDragX(0);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (isOnboarding || feedDone) return;
    const target = e.target as HTMLElement | null;
    if (target && typeof target.closest === "function" && target.closest("button, a, input")) {
      return;
    }
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (isOnboarding || feedDone || !pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    if (dx < -10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      setDragX(Math.max(dx, -90));
    }
  };

  const handlePointerEnd = () => {
    if (isOnboarding || feedDone || !pointerStartRef.current) return;
    if (dragX <= -55) {
      handleNextStory();
    } else {
      setDragX(0);
    }
    pointerStartRef.current = null;
  };

  const screenKey = [onboardingStep, feedDone, activeTab, storyIndex, showResults, koppenSubtab].join("|");
  const lastKeyRef = useRef(screenKey);
  const lastStoryRef = useRef(storyIndex);
  const motionRef = useRef<"fade" | "slide">("fade");
  if (screenKey !== lastKeyRef.current) {
    motionRef.current = storyIndex !== lastStoryRef.current ? "slide" : "fade";
    lastKeyRef.current = screenKey;
    lastStoryRef.current = storyIndex;
  }
  const screenAnim =
    motionRef.current === "slide"
      ? "mpSlideIn 320ms cubic-bezier(0.22, 1, 0.36, 1) backwards"
      : "mpFadeUp 260ms cubic-bezier(0.22, 1, 0.36, 1) backwards";

  return (
    <div
      className="mp-root mp-page"
      style={{
        minHeight: "100vh",
        background: theme.bg.subtle,
        color: theme.text.primary,
        fontFamily: theme.font.family,
        padding: "16px 12px 32px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        boxSizing: "border-box",
      }}
    >
      {/* Mobile viewport container (393px) */}
      <div
        className="mp-frame"
        style={{
          width: "100%",
          maxWidth: 393,
          minHeight: 740,
          background: theme.bg.base,
          border: `1px solid ${theme.border.default}`,
          borderRadius: 24,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          userSelect: "none",
          boxSizing: "border-box",
        }}
      >
        {/* Top Mobile App Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "12px 16px",
            borderBottom: `1px solid ${theme.border.subtle}`,
            gap: 8,
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, flex: "1 1 auto" }}>
            <button
              type="button"
              aria-label="Terug naar het begin"
              onClick={() => {
                setMenuOpen(false);
                handleResetAll();
              }}
              style={{
                background: "transparent",
                border: "none",
                padding: 0,
                cursor: "pointer",
                fontFamily: theme.font.family,
                fontSize: "16px",
                fontWeight: theme.weight.semibold,
                letterSpacing: "-0.015em",
                color: brandColor,
              }}
            >
              metapolly
            </button>
            {!isOnboarding && !feedDone && (
              <span
                style={{
                  fontSize: theme.font.caption.fontSize,
                  color: theme.text.tertiary,
                }}
              >
                {storyIndex + 1}/{orderedStories.length}
              </span>
            )}
          </div>

          {!isOnboarding && (
            <button
              type="button"
              aria-label="Mijn reacties"
              onClick={() => {
                setMenuOpen(false);
                setChangingVote(false);
                setFeedDone(false);
                setActiveTab(activeTab === "mijn" ? "reactie" : "mijn");
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                height: 34,
                padding: "0 10px",
                borderRadius: 10,
                border: `1px solid ${activeTab === "mijn" ? brandColor : theme.border.default}`,
                background: activeTab === "mijn" ? brandColor : theme.bg.base,
                color: activeTab === "mijn" ? "#fff" : theme.text.primary,
                fontSize: "12px",
                fontWeight: theme.weight.semibold,
                fontFamily: theme.font.family,
                cursor: "pointer",
                flexShrink: 0,
                whiteSpace: "nowrap",
              }}
            >
              <span>Mijn reacties</span>
            </button>
          )}

          {onboardingStep === "asl" && aslDone ? (
            <button
              type="button"
              aria-label="Sluiten"
              onClick={() => {
                setLocationMenuOpen(false);
                setOnboardingStep("none");
              }}
              style={{
                width: 34,
                height: 34,
                borderRadius: theme.radius.full,
                border: `1px solid ${theme.border.default}`,
                background: theme.bg.base,
                color: theme.text.primary,
                fontSize: "16px",
                cursor: "pointer",
                fontFamily: theme.font.family,
                flexShrink: 0,
              }}
            >
              ✕
            </button>
          ) : (
            <button
              type="button"
              aria-label="Menu"
              onClick={() => setMenuOpen((prev) => !prev)}
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                border: `1px solid ${menuOpen ? brandColor : theme.border.default}`,
                background: menuOpen ? brandColor : theme.bg.base,
                color: menuOpen ? "#fff" : theme.text.primary,
                fontSize: "18px",
                lineHeight: 1,
                cursor: "pointer",
                fontFamily: theme.font.family,
                flexShrink: 0,
              }}
            >
              ☰
            </button>
          )}

          {menuOpen && (
            <div
              style={{
                position: "absolute",
                top: 56,
                right: 12,
                zIndex: 20,
                minWidth: 220,
                background: theme.bg.base,
                border: `1px solid ${theme.border.default}`,
                borderRadius: 14,
                boxShadow: "0 8px 24px rgba(0,0,0,0.14)",
                padding: 6,
                display: "flex",
                flexDirection: "column",
              }}
            >
              {(
                [
                  {
                    key: "aslp",
                    icon: "🎂",
                    label: "Mijn ASL+P",
                    sub: aslDone
                      ? `${ageDecade} · ${gender} · ${region}`
                      : "Nog niet ingevuld",
                    action: () => {
                      setLocationMenuOpen(false);
                      setOnboardingStep("asl");
                    },
                  },
                  {
                    key: "themas",
                    icon: "🗂️",
                    label: "Thema's",
                    sub: currentStory.theme,
                    action: () => {
                      setChangingVote(false);
                      setFeedDone(false);
                      setOnboardingStep("none");
                      setActiveTab("themas");
                    },
                  },
                  {
                    key: "reset",
                    icon: "↺",
                    label: "Opnieuw beginnen",
                    sub: "Alles wissen",
                    action: handleResetAll,
                  },
                ] as Array<{ key: string; icon: string; label: string; sub: string; action: () => void }>
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    item.action();
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 10px",
                    borderRadius: 10,
                    border: "none",
                    background: "transparent",
                    textAlign: "left",
                    cursor: "pointer",
                    fontFamily: theme.font.family,
                    color: theme.text.primary,
                  }}
                >
                  <span style={{ fontSize: "16px", width: 22, textAlign: "center", color: brandColor }}>
                    {item.icon}
                  </span>
                  <span style={{ display: "flex", flexDirection: "column", gap: 1, minWidth: 0 }}>
                    <span style={{ fontSize: "14px", fontWeight: theme.weight.semibold }}>
                      {item.label}
                    </span>
                    <span style={{ fontSize: "11px", color: theme.text.tertiary }}>
                      {item.sub}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Header Tabs (after vote) or compact Meta Bar (before vote) */}
        {!isOnboarding && !feedDone && (
          userVote ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                paddingRight: 12,
                borderBottom: `1px solid ${theme.border.subtle}`,
                background: theme.bg.base,
              }}
            >
              {(
                [
                  { id: "reactie", label: "Reactie" },
                  { id: "koppen", label: "Koppen" },
                ] as Array<{ id: HeaderTab; label: string }>
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      if (tab.id !== "reactie") setChangingVote(false);
                    }}
                    style={{
                      flex: "1 1 0",
                      background: "transparent",
                      border: "none",
                      borderBottom: isActive
                        ? `2px solid ${theme.text.primary}`
                        : "2px solid transparent",
                      padding: "11px 8px",
                      fontSize: "13px",
                      fontWeight: isActive
                        ? theme.weight.semibold
                        : theme.weight.medium,
                      color: isActive
                        ? theme.text.primary
                        : theme.text.tertiary,
                      fontFamily: theme.font.family,
                      cursor: "pointer",
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
              {nextButton}
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "8px 12px",
                borderBottom: `1px solid ${theme.border.subtle}`,
                background: theme.bg.subtle,
                fontSize: "12px",
                color: theme.text.secondary,
                gap: 8,
              }}
            >
              <span style={{ fontWeight: theme.weight.medium, color: theme.text.primary }}>
                {totalVoteCount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")} reacties
              </span>
              <span>
                {currentStory.coverage.length +
                  currentStory.neighbors.length +
                  currentStory.involved.length}{" "}
                bronnen
              </span>
              <button
                type="button"
                onClick={() =>
                  setActiveTab(activeTab === "themas" ? "reactie" : "themas")
                }
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  padding: "5px 10px",
                  borderRadius: theme.radius.full,
                  border: `1px solid ${brandColor}`,
                  background: activeTab === "themas" ? brandColor : theme.bg.base,
                  color: activeTab === "themas" ? "#fff" : brandColor,
                  fontSize: "12px",
                  fontWeight: theme.weight.semibold,
                  fontFamily: theme.font.family,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {currentStory.theme}
                <span style={{ fontSize: "10px" }}>
                  {activeTab === "themas" ? "▲" : "▼"}
                </span>
              </button>
            </div>
          )
        )}

        <style>{`
          @keyframes mpFadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
          @keyframes mpSlideIn { from { opacity: 0; transform: translateX(36px); } to { opacity: 1; transform: none; } }
          .mp-root button { transition: background-color 200ms ease, color 200ms ease, border-color 200ms ease, opacity 200ms ease, transform 120ms ease; -webkit-tap-highlight-color: transparent; }
          .mp-root button:active { transform: scale(0.97); }
          @media (prefers-reduced-motion: reduce) {
            .mp-root *, .mp-root *::before, .mp-root *::after { animation: none !important; transition: none !important; }
          }
        `}</style>
        {/* Main Mobile Flow Body */}
        <div
          key={screenKey}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          style={{
            flex: 1,
            padding: "18px 16px 24px",
            display: "flex",
            flexDirection: "column",
            gap: 18,
            touchAction: "pan-y",
            transform: dragX !== 0 ? `translateX(${dragX}px)` : undefined,
            transition: dragX === 0 ? "transform 160ms ease" : undefined,
            animation: screenAnim,
          }}
        >
          {/* INTERSTITIAL: shown on 1st click of Volgende */}
          {onboardingStep === "intro" && (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 28,
                padding: "24px 12px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  fontSize: "26px",
                  lineHeight: "1.25",
                  fontWeight: theme.weight.semibold,
                  letterSpacing: "-0.02em",
                  color: theme.text.primary,
                }}
              >
                <div
                  style={{
                    fontSize: "15px",
                    lineHeight: "1.35",
                    fontWeight: theme.weight.medium,
                    letterSpacing: "0",
                    color: theme.text.secondary,
                    marginBottom: 14,
                  }}
                >
                  <span style={{ color: brandColor, fontWeight: theme.weight.semibold }}>
                    metapolly
                  </span>
                  <br />
                  the news, as we feel it
                </div>
                <div>no login</div>
                <div>no cookies</div>
                <div>no ads</div>
                <div style={{ color: brandColor }}>only asl+p</div>
              </div>

              <div style={{ width: "100%", maxWidth: 220 }}>
                <Button
                  label="I got it"
                  variant="primary"
                  onClick={() => setOnboardingStep("asl")}
                />
              </div>
            </div>
          )}

          {/* COMPACT OPTIONS SCREEN: bigger ASL+P titles in brandColor, lighter lower candles, L->R politics spectrum */}
          {onboardingStep === "asl" && (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                gap: 24,
              }}
            >
              {/* A — Age (per 10 jaar, lagere in lichtere kleur) */}
              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                <div
                  style={{
                    fontSize: "15px",
                    fontWeight: theme.weight.semibold,
                    color: theme.text.primary,
                    letterSpacing: "-0.01em",
                  }}
                >
                  <span style={{ color: brandColor }}>A</span> · Hoeveel kaarsjes?
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(5, 1fr)",
                    gap: 6,
                  }}
                >
                  {AGE_DECADES.map((dec, idx) => {
                    const selectedIdx = ageDecade
                      ? AGE_DECADES.indexOf(ageDecade)
                      : -1;
                    const isExact = idx === selectedIdx;
                    const isLower = selectedIdx >= 0 && idx < selectedIdx;
                    return (
                      <button
                        key={dec}
                        type="button"
                        onClick={() => {
                          setAgeDecade(dec);
                          finishOnboardingIfComplete(
                            dec,
                            gender,
                            region,
                            politics,
                            locationMenuOpen
                          );
                        }}
                        style={{
                          padding: "8px 4px",
                          borderRadius: 12,
                          border: `1px solid ${
                            isExact
                              ? brandColor
                              : isLower
                              ? theme.fill.accentSubtle
                              : theme.border.default
                          }`,
                          background: isExact
                            ? brandColor
                            : isLower
                            ? theme.fill.accentSubtle
                            : theme.bg.base,
                          color: isExact
                            ? "#FFFFFF"
                            : isLower
                            ? brandColor
                            : theme.text.primary,
                          fontSize: "12px",
                          fontWeight: isExact
                            ? theme.weight.semibold
                            : theme.weight.medium,
                          fontFamily: theme.font.family,
                          cursor: "pointer",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {dec}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* S — Sex */}
              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                <div
                  style={{
                    fontSize: "15px",
                    fontWeight: theme.weight.semibold,
                    color: theme.text.primary,
                    letterSpacing: "-0.01em",
                  }}
                >
                  <span style={{ color: brandColor }}>S</span> · Jij bent...
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: 8,
                  }}
                >
                  {GENDERS.map((g) => {
                    const selected = gender === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          setGender(g);
                          finishOnboardingIfComplete(
                            ageDecade,
                            g,
                            region,
                            politics,
                            locationMenuOpen
                          );
                        }}
                        style={{
                          padding: "9px 8px",
                          borderRadius: theme.radius.full,
                          border: `1px solid ${
                            selected ? brandColor : theme.border.default
                          }`,
                          background: selected ? brandColor : theme.bg.base,
                          color: selected ? "#FFFFFF" : theme.text.primary,
                          fontSize: "13px",
                          fontWeight: selected
                            ? theme.weight.semibold
                            : theme.weight.medium,
                          fontFamily: theme.font.family,
                          cursor: "pointer",
                        }}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* L — Location */}
              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                <div
                  style={{
                    fontSize: "15px",
                    fontWeight: theme.weight.semibold,
                    color: theme.text.primary,
                    letterSpacing: "-0.01em",
                  }}
                >
                  <span style={{ color: brandColor }}>L</span> · Waar zit je?
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "8px 14px",
                      borderRadius: theme.radius.full,
                      background: brandColor,
                      color: "#FFFFFF",
                      fontSize: "13px",
                      fontWeight: theme.weight.semibold,
                    }}
                  >
                    <span aria-hidden="true">📍</span>
                    <span>{region}</span>
                  </div>
                  <button
                    type="button"
                    aria-label="Andere locatie kiezen"
                    onClick={() => setLocationMenuOpen((prev) => !prev)}
                    style={{
                      padding: "8px 13px",
                      borderRadius: theme.radius.full,
                      border: `1px solid ${
                        locationMenuOpen
                          ? theme.border.strong
                          : theme.border.default
                      }`,
                      background: locationMenuOpen
                        ? theme.bg.subtle
                        : theme.bg.base,
                      color: theme.text.primary,
                      fontSize: "13px",
                      fontWeight: theme.weight.semibold,
                      fontFamily: theme.font.family,
                      cursor: "pointer",
                      letterSpacing: "0.08em",
                    }}
                  >
                    ...
                  </button>
                </div>

                {locationMenuOpen && (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                      padding: "10px",
                      borderRadius: 14,
                      border: `1px solid ${theme.border.default}`,
                      background: theme.bg.subtle,
                    }}
                  >
                    <div style={{ display: "flex", gap: 6 }}>
                      {COUNTRIES.map((c) => {
                        const isSelected = country === c.code;
                        return (
                          <button
                            key={c.code}
                            type="button"
                            onClick={() => handleCountryChange(c.code)}
                            style={{
                              padding: "4px 10px",
                              borderRadius: theme.radius.full,
                              border: `1px solid ${
                                isSelected
                                  ? theme.border.strong
                                  : theme.border.subtle
                              }`,
                              background: isSelected
                                ? theme.bg.base
                                : "transparent",
                              color: isSelected
                                ? theme.text.primary
                                : theme.text.tertiary,
                              fontSize: "11px",
                              fontWeight: isSelected
                                ? theme.weight.semibold
                                : theme.weight.medium,
                              fontFamily: theme.font.family,
                              cursor: "pointer",
                            }}
                          >
                            {c.label}
                          </button>
                        );
                      })}
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                      {countryRegions.map((rg) => (
                        <ChoiceChip
                          key={rg.name}
                          label={rg.name}
                          selected={region === rg.name}
                          compact
                          onClick={() => {
                            setRegion(rg.name);
                            setLocationMenuOpen(false);
                            finishOnboardingIfComplete(
                              ageDecade,
                              gender,
                              rg.name,
                              politics,
                              false
                            );
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* P — Politics: 5-column left-to-right spectrum + separate Saai! pill */}
              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                <div
                  style={{
                    fontSize: "15px",
                    fontWeight: theme.weight.semibold,
                    color: theme.text.primary,
                    letterSpacing: "-0.01em",
                  }}
                >
                  <span style={{ color: brandColor }}>P</span> · En politiek?
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(5, 1fr)",
                    gap: 5,
                  }}
                >
                  {POLITICS_ITEMS.map((item) => {
                    const selected = politics === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => {
                          setPolitics(item.key);
                          finishOnboardingIfComplete(
                            ageDecade,
                            gender,
                            region,
                            item.key,
                            locationMenuOpen
                          );
                        }}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "flex-start",
                          gap: 4,
                          padding: "8px 3px",
                          borderRadius: 12,
                          border: `1px solid ${
                            selected ? brandColor : theme.border.default
                          }`,
                          background: selected ? brandColor : theme.bg.base,
                          color: selected ? "#FFFFFF" : theme.text.primary,
                          fontFamily: theme.font.family,
                          cursor: "pointer",
                          textAlign: "center",
                        }}
                      >
                        <span style={{ fontSize: "18px", lineHeight: 1 }}>
                          {item.emoji}
                        </span>
                        <span
                          style={{
                            fontSize: "10px",
                            lineHeight: "1.15",
                            fontWeight: selected
                              ? theme.weight.semibold
                              : theme.weight.medium,
                          }}
                        >
                          {item.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontSize: "10px",
                    color: theme.text.tertiary,
                    padding: "0 2px",
                    marginTop: -4,
                  }}
                >
                  <span>← links</span>
                  <span>rechts →</span>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  {APOLITICAL_OPTIONS.map((apoLabel, apoIdx) => {
                  const apoSelected =
                    politics === "Geen" && apoliticalChoice === apoIdx;
                  return (
                  <button
                    key={apoLabel}
                    type="button"
                    onClick={() => {
                      setApoliticalChoice(apoIdx);
                      setPolitics("Geen");
                      finishOnboardingIfComplete(
                        ageDecade,
                        gender,
                        region,
                        "Geen",
                        locationMenuOpen
                      );
                    }}
                    style={{
                      padding: "6px 12px",
                      borderRadius: theme.radius.full,
                      border: `1px solid ${
                        apoSelected ? brandColor : theme.border.default
                      }`,
                      background: apoSelected ? brandColor : theme.bg.base,
                      color: apoSelected ? "#FFFFFF" : theme.text.secondary,
                      fontSize: "12px",
                      fontWeight: apoSelected
                        ? theme.weight.semibold
                        : theme.weight.medium,
                      fontFamily: theme.font.family,
                      cursor: "pointer",
                    }}
                  >
                    {apoLabel}
                  </button>
                  );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* END OF FEED SCREEN (after last story) */}
          {!isOnboarding && feedDone && (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 18,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <div
                    style={{
                      fontSize: theme.font.heading2.fontSize,
                      lineHeight: theme.font.heading2.lineHeight,
                      fontWeight: theme.weight.semibold,
                      color: theme.text.primary,
                    }}
                  >
                    Je bent helemaal bij
                  </div>
                  <div
                    style={{
                      fontSize: theme.font.subtext.fontSize,
                      lineHeight: theme.font.subtext.lineHeight,
                      color: theme.text.secondary,
                    }}
                  >
                    Alle {orderedStories.length} koppen in dit prototype zijn bekeken.
                  </div>
                </div>

                <div
                  style={{
                    border: `1px solid ${theme.border.default}`,
                    borderRadius: 16,
                    overflow: "hidden",
                    background: theme.bg.base,
                  }}
                >
                  {orderedStories.map((st, idx) => {
                    const voteId = votesByStory[st.id];
                    const reaction = st.reactions.find((r) => r.id === voteId);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setStoryIndex(idx);
                          setFeedDone(false);
                          setChangingVote(false);
                          setActiveTab("reactie");
                        }}
                        style={{
                          width: "100%",
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          padding: "12px 14px",
                          background: "transparent",
                          border: "none",
                          borderTop:
                            idx > 0
                              ? `1px solid ${theme.border.subtle}`
                              : undefined,
                          textAlign: "left",
                          fontFamily: theme.font.family,
                          cursor: "pointer",
                        }}
                      >
                        <PaperIcon paperId={st.featuredPaperId} size={30} />
                        <div
                          style={{
                            flex: 1,
                            minWidth: 0,
                            display: "flex",
                            flexDirection: "column",
                            gap: 2,
                          }}
                        >
                          <div
                            style={{
                              fontSize: "13px",
                              fontWeight: theme.weight.medium,
                              color: theme.text.primary,
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {st.headline}
                          </div>
                          <div
                            style={{
                              fontSize: "12px",
                              color: theme.text.tertiary,
                            }}
                          >
                            {st.theme} · {st.context}
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: "13px",
                            fontWeight: theme.weight.medium,
                            color: reaction
                              ? theme.text.primary
                              : theme.text.tertiary,
                            whiteSpace: "nowrap",
                            flexShrink: 0,
                          }}
                        >
                          {reaction ? `${reaction.emoji} ${reaction.label}` : "Overgeslagen"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <Button
                  label="Opnieuw stemmen"
                  variant="primary"
                  onClick={handleRestartFresh}
                />
                <Button
                  label="Resultaten opnieuw bekijken"
                  variant="quiet"
                  onClick={() => {
                    setStoryIndex(0);
                    setFeedDone(false);
                    setActiveTab("reactie");
                  }}
                />
              </div>
            </div>
          )}

          {/* STEP 2: NEWS HEADLINE + POLL (before voting or while editing vote) */}
          {!isOnboarding && !feedDone && activeTab === "reactie" && !showResults && (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-start",
                gap: 16,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <PaperIcon paperId={currentStory.featuredPaperId} size={32} />
                    <span
                      style={{
                        fontSize: "14px",
                        fontWeight: theme.weight.semibold,
                        color: theme.text.primary,
                      }}
                    >
                      {featuredPaper.name}
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: "12px",
                      color: theme.text.tertiary,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {currentStory.context}
                  </span>
                </div>

                <a
                  href={
                    (currentStory.coverage.find((c) => c.paperId === currentStory.featuredPaperId) ??
                      currentStory.coverage[0])?.href
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Lees het artikel in een nieuw tabblad"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                    textDecoration: "none",
                    padding: "16px",
                    background: theme.bg.subtle,
                    border: `1px solid ${theme.border.default}`,
                    borderRadius: 16,
                    cursor: "pointer",
                  }}
                >
                  <span
                    style={{
                      fontSize: "20px",
                      lineHeight: "1.32",
                      fontWeight: theme.weight.semibold,
                      letterSpacing: "-0.015em",
                      color: theme.text.primary,
                    }}
                  >
                    {currentStory.headline}
                  </span>
                  <span
                    style={{
                      alignSelf: "flex-start",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "5px 10px",
                      borderRadius: theme.radius.full,
                      background: theme.bg.base,
                      border: `1px solid ${brandColor}`,
                      color: brandColor,
                      fontSize: "12px",
                      fontWeight: theme.weight.medium,
                    }}
                  >
                    📖 Lees eerst het artikel ↗
                  </span>
                </a>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, 1fr)",
                    gap: 8,
                  }}
                >
                  {storyReactions.map((reaction) => {
                    const isSelected = userVote === reaction.id;
                    return (
                      <button
                        key={reaction.id}
                        type="button"
                        onClick={() => handleVote(reaction.id)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 9,
                          padding: "11px 11px",
                          borderRadius: 14,
                          border: `1px solid ${
                            isSelected ? theme.border.strong : theme.border.default
                          }`,
                          background: isSelected
                            ? theme.fill.primary
                            : theme.bg.base,
                          color: isSelected
                            ? theme.text.onPrimary
                            : theme.text.primary,
                          fontFamily: theme.font.family,
                          fontSize: "13px",
                          fontWeight: theme.weight.medium,
                          cursor: "pointer",
                          textAlign: "left",
                        }}
                      >
                        <span style={{ fontSize: "18px", lineHeight: 1 }}>
                          {reaction.emoji}
                        </span>
                        <span
                          style={{
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {reaction.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3A: TAB KOPPEN — NEWSPAPER LIST WITH ICONS */}
          {!isOnboarding && !feedDone && activeTab === "koppen" && (
            !userVote ? (
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                  padding: "32px 12px",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontSize: "14px",
                    color: theme.text.secondary,
                  }}
                >
                  Kies eerst een reactie op de kop.
                </div>
                <Button
                  label="Naar reactie"
                  variant="primary"
                  onClick={() => setActiveTab("reactie")}
                />
              </div>
            ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {/* Subtabs: België · Buurlanden · Betrokkenen */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                <ChoiceChip
                  label={`België (${currentStory.coverage.length})`}
                  selected={koppenSubtab === "lokaal"}
                  compact
                  onClick={() => setKoppenSubtab("lokaal")}
                />
                <ChoiceChip
                  label={`Buurlanden (${currentStory.neighbors.length})`}
                  selected={koppenSubtab === "buurlanden"}
                  compact
                  onClick={() => setKoppenSubtab("buurlanden")}
                />
                <ChoiceChip
                  label={`Betrokkenen (${currentStory.involved.length})`}
                  selected={koppenSubtab === "betrokkenen"}
                  compact
                  onClick={() => setKoppenSubtab("betrokkenen")}
                />
              </div>

              {koppenSubtab === "lokaal" && (
                <div
                  style={{
                    border: `1px solid ${theme.border.default}`,
                    borderRadius: 16,
                    overflow: "hidden",
                    background: theme.bg.base,
                  }}
                >
                  {currentStory.coverage.map((item, idx) => {
                    const paper = PAPERS[item.paperId];
                    return (
                      <a
                        key={`${item.paperId}-${idx}`}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 12,
                          padding: "12px 14px",
                          textDecoration: "none",
                          color: "inherit",
                          borderTop:
                            idx > 0
                              ? `1px solid ${theme.border.subtle}`
                              : undefined,
                        }}
                      >
                        <PaperIcon paperId={item.paperId} size={34} />
                        <div
                          style={{
                            flex: 1,
                            minWidth: 0,
                            display: "flex",
                            flexDirection: "column",
                            gap: 3,
                          }}
                        >
                          <div
                            style={{
                              fontSize: "13px",
                              lineHeight: "1.35",
                              fontWeight: theme.weight.medium,
                              color: theme.text.primary,
                            }}
                          >
                            {item.headline}
                          </div>
                          <div
                            style={{
                              fontSize: "12px",
                              color: theme.text.tertiary,
                            }}
                          >
                            {paper.name} · {item.angle}
                          </div>
                        </div>
                        <span
                          aria-hidden="true"
                          style={{
                            fontSize: "13px",
                            color: theme.text.tertiary,
                            paddingTop: 2,
                          }}
                        >
                          ↗
                        </span>
                      </a>
                    );
                  })}
                </div>
              )}

              {koppenSubtab === "buurlanden" && (
                currentStory.neighbors.length === 0 ? (
                  <div
                    style={{
                      border: `1px solid ${theme.border.default}`,
                      borderRadius: 16,
                      padding: "20px 14px",
                      background: theme.bg.base,
                      fontSize: "13px",
                      color: theme.text.secondary,
                      textAlign: "center",
                    }}
                  >
                    Nog geen verslaggeving gevonden in de buurlanden voor dit onderwerp.
                  </div>
                ) : (
                  <div
                    style={{
                      border: `1px solid ${theme.border.default}`,
                      borderRadius: 16,
                      overflow: "hidden",
                      background: theme.bg.base,
                    }}
                  >
                    {currentStory.neighbors.map((item, idx) => (
                      <a
                        key={`${item.outlet}-${idx}`}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 12,
                          padding: "12px 14px",
                          textDecoration: "none",
                          color: "inherit",
                          borderTop:
                            idx > 0
                              ? `1px solid ${theme.border.subtle}`
                              : undefined,
                        }}
                      >
                        <CountryFlagIcon country={item.country} size={34} />
                        <div
                          style={{
                            flex: 1,
                            minWidth: 0,
                            display: "flex",
                            flexDirection: "column",
                            gap: 3,
                          }}
                        >
                          <div
                            style={{
                              fontSize: "13px",
                              lineHeight: "1.35",
                              fontWeight: theme.weight.medium,
                              color: theme.text.primary,
                            }}
                          >
                            {item.headline}
                          </div>
                          <div
                            style={{
                              fontSize: "12px",
                              color: theme.text.tertiary,
                            }}
                          >
                            {item.outlet} · {item.angle}
                          </div>
                        </div>
                        <span
                          aria-hidden="true"
                          style={{
                            fontSize: "13px",
                            color: theme.text.tertiary,
                            paddingTop: 2,
                          }}
                        >
                          ↗
                        </span>
                      </a>
                    ))}
                  </div>
                )
              )}

              {koppenSubtab === "betrokkenen" && currentStory.involved.length === 0 && (
                <div
                  style={{
                    border: `1px solid ${theme.border.default}`,
                    borderRadius: 16,
                    padding: "20px 14px",
                    background: theme.bg.base,
                    fontSize: "13px",
                    color: theme.text.secondary,
                    textAlign: "center",
                  }}
                >
                  Nog geen reacties van betrokkenen gevonden.
                </div>
              )}

              {koppenSubtab === "betrokkenen" && currentStory.involved.length > 0 && (
                <div
                  style={{
                    border: `1px solid ${theme.border.default}`,
                    borderRadius: 16,
                    overflow: "hidden",
                    background: theme.bg.base,
                  }}
                >
                  {currentStory.involved.map((post, idx) => (
                    <a
                      key={`${post.handle}-${idx}`}
                      href={post.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 12,
                        padding: "12px 14px",
                        textDecoration: "none",
                        color: "inherit",
                        borderTop:
                          idx > 0
                            ? `1px solid ${theme.border.subtle}`
                            : undefined,
                      }}
                    >
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          flexShrink: 0,
                          borderRadius: 8,
                          background: theme.fill.primary,
                          color: theme.text.onPrimary,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "15px",
                          fontWeight: theme.weight.semibold,
                        }}
                      >
                        𝕏
                      </div>
                      <div
                        style={{
                          flex: 1,
                          minWidth: 0,
                          display: "flex",
                          flexDirection: "column",
                          gap: 3,
                        }}
                      >
                        <div
                          style={{
                            fontSize: "12px",
                            fontWeight: theme.weight.semibold,
                            color: theme.text.primary,
                          }}
                        >
                          {post.name}{" "}
                          <span
                            style={{
                              fontWeight: theme.weight.regular,
                              color: theme.text.tertiary,
                            }}
                          >
                            {post.handle} · {post.date}
                          </span>
                        </div>
                        <div
                          style={{
                            fontSize: "13px",
                            lineHeight: "1.35",
                            color: theme.text.primary,
                          }}
                        >
                          {post.text}
                        </div>
                      </div>
                      <span
                        aria-hidden="true"
                        style={{
                          fontSize: "13px",
                          color: theme.text.tertiary,
                          paddingTop: 2,
                        }}
                      >
                        ↗
                      </span>
                    </a>
                  ))}
                </div>
              )}
            </div>
            )
          )}

          {/* STEP 3B: TAB REACTIE — CHARTS OVERVIEW */}
          {!isOnboarding && !feedDone && activeTab === "reactie" && showResults && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {/* Reacties + A S L P breakdown buttons */}
                <div style={{ display: "flex", gap: 6 }}>
                  {(
                    [
                      { value: "totaal", icon: "#", label: `${totalVoteCount}`, grow: 1.6 },
                      { value: "leeftijd", icon: "🎂", label: "A", grow: 1 },
                      { value: "geslacht", icon: "🚻", label: "S", grow: 1 },
                      { value: "locatie", icon: "📍", label: "L", grow: 1 },
                      { value: "politiek", icon: "⚖️", label: "P", grow: 1 },
                    ] as Array<{ value: ChartBreakdown; icon: string; label: string; grow: number }>
                  ).map((opt) => {
                    const sel = chartView === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setChartView(opt.value)}
                        style={{
                          flex: `${opt.grow} 1 0`,
                          minWidth: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 3,
                          padding: "5px 4px",
                          borderRadius: theme.radius.full,
                          border: `1px solid ${sel ? brandColor : theme.border.default}`,
                          background: sel ? brandColor : theme.bg.base,
                          color: sel ? "#fff" : theme.text.primary,
                          fontSize: "13px",
                          fontWeight: theme.weight.semibold,
                          fontFamily: theme.font.family,
                          whiteSpace: "nowrap",
                          cursor: "pointer",
                          lineHeight: 1.2,
                        }}
                      >
                        {opt.icon && (
                          <span
                            style={{
                              fontSize: "16px",
                              lineHeight: 1,
                              fontWeight: theme.weight.semibold,
                              color: sel ? "#fff" : brandColor,
                            }}
                          >
                            {opt.icon}
                          </span>
                        )}
                        <span style={{ color: sel ? "#fff" : opt.value === "totaal" ? theme.text.primary : brandColor }}>
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {chartView === "totaal" && (
                  <div
                    style={{
                      border: `1px solid ${theme.border.default}`,
                      borderRadius: 16,
                      padding: "8px",
                      background: theme.bg.base,
                      display: "flex",
                      flexDirection: "column",
                      gap: 4,
                    }}
                  >
                    <div
                      style={{
                        fontSize: "14px",
                        lineHeight: "1.35",
                        fontWeight: theme.weight.medium,
                        color: theme.text.secondary,
                        padding: "2px 4px 6px",
                        flexShrink: 0,
                      }}
                    >
                      {currentStory.headline}
                    </div>
                    {sortedReactionBars.map((b) => {
                      const isYours = b.id === userVote;
                      const maxVal = sortedReactionBars[0]?.value || 1;
                      const barPct = Math.max(
                        4,
                        Math.round((b.value / maxVal) * 100)
                      );
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => handleVote(b.id)}
                          style={{
                            width: "100%",
                            textAlign: "left",
                            cursor: "pointer",
                            fontFamily: theme.font.family,
                            color: theme.text.primary,
                            boxShadow: isYours ? "none" : "0 1px 2px rgba(0,0,0,0.06)",
                            display: "grid",
                            gridTemplateColumns: "110px 1fr 48px",
                            alignItems: "center",
                            gap: 10,
                            padding: "9px 10px",
                            borderRadius: 10,
                            background: isYours
                              ? theme.fill.accentSubtle
                              : theme.bg.base,
                            border: isYours
                              ? `1.5px solid ${theme.dataviz.categorical[0]}`
                              : `1px solid ${theme.border.default}`,
                          }}
                        >
                          <div
                            style={{
                              fontSize: "13px",
                              fontWeight: isYours
                                ? theme.weight.semibold
                                : theme.weight.regular,
                              color: theme.text.primary,
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {b.label}
                          </div>
                          <div
                            style={{
                              height: 8,
                              borderRadius: theme.radius.full,
                              background: theme.bg.subtle,
                              overflow: "hidden",
                            }}
                          >
                            <div
                              style={{
                                width: `${barPct}%`,
                                height: "100%",
                                borderRadius: theme.radius.full,
                                background: isYours
                                  ? theme.dataviz.categorical[0]
                                  : theme.dataviz.singleSeriesRest,
                              }}
                            />
                          </div>
                          <div
                            style={{
                              textAlign: "right",
                              lineHeight: 1.2,
                            }}
                          >
                            <div
                              style={{
                                fontSize: "13px",
                                fontWeight: isYours
                                  ? theme.weight.semibold
                                  : theme.weight.medium,
                                color: theme.text.primary,
                              }}
                            >
                              {b.display}
                            </div>
                            <div
                              style={{
                                fontSize: "11px",
                                color: theme.text.tertiary,
                              }}
                            >
                              {b.meta}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                    <div
                      style={{
                        fontSize: "12px",
                        color: theme.text.tertiary,
                        textAlign: "center",
                        padding: "6px 0 2px",
                      }}
                    >
                      Ander gevoel? Tik een andere 👆
                    </div>
                  </div>
                )}

                {chartView !== "totaal" && (() => {
                  const rows =
                    chartView === "leeftijd"
                      ? ageRows
                      : chartView === "geslacht"
                      ? genderRows
                      : chartView === "locatie"
                      ? regionRows
                      : politicsRows;
                  const topTotalVals = topThreeIds.map((rid) => liveTotals[rid] || 0);
                  const otherTotalVal = storyReactions
                    .filter((r) => !topThreeIds.includes(r.id))
                    .reduce((sum, r) => sum + (liveTotals[r.id] || 0), 0);
                  const totalRow = {
                    key: "__totaal__",
                    label: "Totaal",
                    values: otherTotalVal > 0 ? [...topTotalVals, otherTotalVal] : topTotalVals,
                    total: totalVoteCount,
                    isActive: false,
                  };
                  const palette = [
                    // Paul Tol 'light' (colour-blind safe), rainbow order
                    "#EE8866",
                    "#EEDD88",
                    "#BBCC33",
                    "#44BB99",
                    "#99DDFF",
                    "#77AADD",
                    "#AAAA00",
                    "#FFAABB",
                    "#DDDDDD",
                  ].filter((c, i, arr) => arr.indexOf(c) === i);
                  const colors = breakdownLegend.map(
                    (_, i) => palette[i % palette.length]
                  );
                  const renderStackedRow = (
                    row: {
                      key: string;
                      label: string;
                      values: number[];
                      total: number;
                      isActive: boolean;
                    },
                    isSummary = false
                  ) => (
                    <div
                      key={row.key}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 5,
                        padding: "8px 10px",
                        borderRadius: 10,
                        background: row.isActive
                          ? theme.fill.accentSubtle
                          : isSummary
                          ? theme.bg.subtle
                          : "transparent",
                        border: row.isActive
                          ? `1px solid ${theme.dataviz.categorical[0]}`
                          : "1px solid transparent",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 8,
                        }}
                      >
                        <span
                          style={{
                            fontSize: "13px",
                            fontWeight:
                              row.isActive || isSummary
                                ? theme.weight.semibold
                                : theme.weight.medium,
                            color: theme.text.primary,
                          }}
                        >
                          {row.label}
                        </span>
                        <span
                          style={{
                            fontSize: "12px",
                            fontWeight:
                              row.isActive || isSummary
                                ? theme.weight.semibold
                                : theme.weight.regular,
                            color: theme.text.secondary,
                          }}
                        >
                          {row.total} stemmen
                        </span>
                      </div>
                      <div
                        style={{
                          width: "100%",
                          height: 10,
                          borderRadius: theme.radius.full,
                          background: theme.bg.subtle,
                          display: "flex",
                          overflow: "hidden",
                        }}
                      >
                        {row.values.map((val, idx) => {
                          if (val <= 0 || row.total <= 0) return null;
                          const segPct = (val / row.total) * 100;
                          return (
                            <div
                              key={idx}
                              title={`${breakdownLegend[idx]}: ${Math.round(
                                segPct
                              )}% (${val})`}
                              style={{
                                width: `${segPct}%`,
                                height: "100%",
                                background: colors[idx],
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  );
                  return (
                    <div
                      style={{
                        border: `1px solid ${theme.border.default}`,
                        borderRadius: 16,
                        padding: "12px 10px",
                        background: theme.bg.base,
                        display: "flex",
                        flexDirection: "column",
                        gap: 10,
                      }}
                    >
                      {/* Shared Totaal benchmark row + icons centred under each segment */}
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        {renderStackedRow(totalRow, true)}
                        <div
                          style={{
                            position: "relative",
                            height: 20,
                            margin: "2px 11px 0",
                          }}
                        >
                          {(() => {
                            let acc = 0;
                            return totalRow.values.map((val, i) => {
                              const start = acc;
                              acc += val;
                              if (val <= 0 || totalRow.total <= 0) return null;
                              const mid =
                                ((start + val / 2) / totalRow.total) * 100;
                              const name = breakdownLegend[i] || "";
                              const pct = Math.round((val / totalRow.total) * 100);
                              return (
                                <span
                                  key={i}
                                  title={`${name}: ${pct}%`}
                                  style={{
                                    position: "absolute",
                                    left: `${mid}%`,
                                    top: 0,
                                    transform: "translateX(-50%)",
                                    fontSize: "15px",
                                    lineHeight: "20px",
                                  }}
                                >
                                  {name.split(" ")[0]}
                                </span>
                              );
                            });
                          })()}
                        </div>
                      </div>

                      <div
                        style={{
                          height: 1,
                          background: theme.border.subtle,
                          margin: "0 4px",
                        }}
                      />

                      {/* Stacked subgroup rows with full labels and counts */}
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 6,
                        }}
                      >
                        {rows.map((row) => renderStackedRow(row, false))}
                      </div>
                    </div>
                  );
                })()}

              </div>
          )}

          {/* MIJN REACTIES */}
          {!isOnboarding && activeTab === "mijn" && (() => {
            const pickRandom = (s: (typeof orderedStories)[number]) => {
              let h = 0;
              for (const ch of s.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
              return s.reactions[h % s.reactions.length].id;
            };
            const all = orderedStories.map((s, idx) => ({
              s,
              idx,
              mine: !!votesByStory[s.id],
              rid: votesByStory[s.id] || pickRandom(s),
            }));
            const voted = [
              ...all.filter((x) => x.mine),
              ...all.filter((x) => !x.mine),
            ];
            return (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {voted.map(({ s, idx, rid }) => {
                  const r = s.reactions.find((x) => x.id === rid);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setStoryIndex(idx);
                        setFeedDone(false);
                        setChangingVote(false);
                        setActiveTab("reactie");
                        setKoppenSubtab("lokaal");
                        setChartView("totaal");
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        padding: "12px",
                        borderRadius: 16,
                        border: `1px solid ${theme.border.default}`,
                        background: theme.bg.base,
                        textAlign: "left",
                        cursor: "pointer",
                        fontFamily: theme.font.family,
                        color: theme.text.primary,
                      }}
                    >
                      <span style={{ fontSize: "28px", lineHeight: 1, flexShrink: 0 }}>
                        {r?.emoji}
                      </span>
                      <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
                        <span style={{ fontSize: "14px", fontWeight: theme.weight.semibold }}>
                          {r?.label}
                          <span style={{ fontWeight: theme.weight.regular, color: brandColor }}>
                            {" "}· {s.theme}
                          </span>
                        </span>
                        <span
                          style={{
                            fontSize: "12px",
                            color: theme.text.secondary,
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {s.headline}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })()}

          {/* STEP 3C: THEMA'S — MULTI-SELECT */}
          {!isOnboarding && !feedDone && activeTab === "themas" && (() => {
            const draftCount = STORIES.filter((st) =>
              themeDraft.includes(storyThemeId(st))
            ).length;
            const allOn = themeDraft.length === RUBRIEKEN.length;
            return (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <span style={{ fontSize: "15px", fontWeight: theme.weight.semibold }}>
                    Wat wil je zien? <span style={{ color: brandColor }}>Kies er meerdere</span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setThemeDraft(allOn ? [] : RUBRIEKEN.map((r) => r.id))
                    }
                    style={{
                      background: "transparent",
                      border: "none",
                      padding: 0,
                      fontSize: "12px",
                      fontWeight: theme.weight.semibold,
                      color: brandColor,
                      fontFamily: theme.font.family,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {allOn ? "Geen" : "Alles"}
                  </button>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, 1fr)",
                    gap: 10,
                  }}
                >
                  {RUBRIEKEN.map((rubriek) => {
                    const on = themeDraft.includes(rubriek.id);
                    return (
                      <button
                        key={rubriek.id}
                        type="button"
                        onClick={() =>
                          setThemeDraft((prev) =>
                            prev.includes(rubriek.id)
                              ? prev.filter((x) => x !== rubriek.id)
                              : [...prev, rubriek.id]
                          )
                        }
                        style={{
                          position: "relative",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 8,
                          padding: "16px 12px",
                          borderRadius: 16,
                          border: `${on ? 2 : 1}px solid ${on ? brandColor : theme.border.default}`,
                          background: on ? theme.fill.accentSubtle : theme.bg.base,
                          color: theme.text.primary,
                          opacity: on ? 1 : 0.6,
                          fontFamily: theme.font.family,
                          cursor: "pointer",
                        }}
                      >
                        <span
                          style={{
                            position: "absolute",
                            top: 8,
                            right: 8,
                            width: 18,
                            height: 18,
                            borderRadius: theme.radius.full,
                            border: `1.5px solid ${on ? brandColor : theme.border.default}`,
                            background: on ? brandColor : "transparent",
                            color: "#fff",
                            fontSize: "11px",
                            lineHeight: "16px",
                            textAlign: "center",
                            boxSizing: "border-box",
                          }}
                        >
                          {on ? "✓" : ""}
                        </span>
                        <RubriekIcon
                          id={rubriek.id}
                          color={on ? brandColor : theme.text.tertiary}
                        />
                        <span
                          style={{
                            fontSize: "13px",
                            fontWeight: on ? theme.weight.semibold : theme.weight.medium,
                            color: theme.text.primary,
                          }}
                        >
                          {rubriek.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={draftCount === 0}
                  onClick={() => {
                    setThemes(themeDraft);
                    setShuffleSeed((prev) => prev + 1);
                    setStoryIndex(0);
                    setFeedDone(false);
                    setChangingVote(false);
                    setActiveTab("reactie");
                  }}
                  style={{
                    padding: "13px 16px",
                    borderRadius: theme.radius.full,
                    border: "none",
                    background: draftCount === 0 ? theme.fill.accentSubtle : brandColor,
                    color: draftCount === 0 ? theme.text.tertiary : "#fff",
                    fontSize: "15px",
                    fontWeight: theme.weight.semibold,
                    fontFamily: theme.font.family,
                    cursor: draftCount === 0 ? "default" : "pointer",
                  }}
                >
                  {draftCount === 0
                    ? "Nog geen koppen in deze keuze"
                    : `Toon ${draftCount} ${draftCount === 1 ? "kop" : "koppen"} →`}
                </button>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
