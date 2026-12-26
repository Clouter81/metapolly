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

type AgeGroup = "18-24" | "25-34" | "35-49" | "50-64" | "65+";
type Gender = "Man" | "Vrouw" | "X";
type CountryCode = "BE" | "NL";
type PoliticalLeaning =
  | "Extreemlinks"
  | "Links"
  | "Centrum-links"
  | "Centrum"
  | "Centrum-rechts"
  | "Rechts"
  | "Extreemrechts";

type ReactionId = string;

type PaperId = "vrtnws" | "standaard" | "hln" | "demorgen" | "nieuwsblad";
type ChartBreakdown = "totaal" | "leeftijd" | "geslacht" | "locatie" | "politiek";
type HeaderTab = "koppen" | "reactie" | "themas";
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

const AGE_GROUPS: AgeGroup[] = ["18-24", "25-34", "35-49", "50-64", "65+"];
const GENDERS: Gender[] = ["Man", "Vrouw", "X"];
const POLITICAL_LEANINGS: PoliticalLeaning[] = [
  "Extreemlinks",
  "Links",
  "Centrum-links",
  "Centrum",
  "Centrum-rechts",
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
  "18-24": { weight: 0.18, skew: 3 },
  "25-34": { weight: 0.25, skew: 0 },
  "35-49": { weight: 0.28, skew: 1 },
  "50-64": { weight: 0.19, skew: 2 },
  "65+": { weight: 0.1, skew: 4 },
};

const GENDER_SPECS: Record<Gender, { weight: number; skew: number }> = {
  Man: { weight: 0.52, skew: 0 },
  Vrouw: { weight: 0.44, skew: 2 },
  X: { weight: 0.04, skew: 3 },
};

const POLITICS_SPECS: Record<PoliticalLeaning, { weight: number; skew: number }> = {
  Extreemlinks: { weight: 0.08, skew: 1 },
  Links: { weight: 0.16, skew: 0 },
  "Centrum-links": { weight: 0.18, skew: 3 },
  Centrum: { weight: 0.21, skew: 2 },
  "Centrum-rechts": { weight: 0.18, skew: 4 },
  Rechts: { weight: 0.12, skew: 5 },
  Extreemrechts: { weight: 0.07, skew: 6 },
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
  { id: "economie", label: "Economie" },
  { id: "sport", label: "Sport" },
  { id: "buitenland", label: "Buitenland" },
  { id: "klimaat", label: "Klimaat" },
  { id: "tech", label: "Tech" },
];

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
      { id: "sceptisch", emoji: "🤔", label: "Sceptisch", votes: 296 },
      { id: "bluf", emoji: "😤", label: "Bluf", votes: 248 },
      { id: "verontwaardigd", emoji: "😡", label: "Verontwaardigd", votes: 214 },
      { id: "benieuwd", emoji: "🍿", label: "Benieuwd", votes: 168 },
      { id: "terecht", emoji: "⚖️", label: "Terecht", votes: 124 },
      { id: "zorgwekkend", emoji: "🚨", label: "Zorgwekkend", votes: 98 },
      { id: "grappig", emoji: "😂", label: "Grappig", votes: 64 },
      { id: "clickbait", emoji: "🥱", label: "Clickbait", votes: 52 },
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
      { id: "zorgwekkend", emoji: "😰", label: "Zorgwekkend", votes: 318 },
      { id: "nodig", emoji: "🛡️", label: "Nodig", votes: 242 },
      { id: "schokkend", emoji: "🤯", label: "Schokkend", votes: 176 },
      { id: "sceptisch", emoji: "🤔", label: "Sceptisch", votes: 144 },
      { id: "bangmakerij", emoji: "📣", label: "Bangmakerij", votes: 118 },
      { id: "alert", emoji: "👏", label: "Alert", votes: 96 },
      { id: "boos", emoji: "😡", label: "Boos", votes: 74 },
      { id: "clickbait", emoji: "🥱", label: "Clickbait", votes: 48 },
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
      { id: "terecht", emoji: "👏", label: "Terecht", votes: 356 },
      { id: "raak", emoji: "🎯", label: "Raak", votes: 264 },
      { id: "gefrustreerd", emoji: "😡", label: "Gefrustreerd", votes: 188 },
      { id: "scherp", emoji: "😳", label: "Scherp", votes: 154 },
      { id: "holle-woorden", emoji: "🤷", label: "Holle woorden", votes: 132 },
      { id: "sterk-signaal", emoji: "👑", label: "Sterk signaal", votes: 108 },
      { id: "sceptisch", emoji: "🤔", label: "Sceptisch", votes: 82 },
      { id: "overdreven", emoji: "🥱", label: "Overdreven", votes: 46 },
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
];

function CountryFlagIcon({ country, size = 34 }: { country: string; size?: number }) {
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

  const [country, setCountry] = useState<CountryCode>("BE");
  const [age, setAge] = useState<AgeGroup>("25-34");
  const [gender, setGender] = useState<Gender>("Man");
  const [region, setRegion] = useState<string>("Limburg");
  const [politics, setPolitics] = useState<PoliticalLeaning | null>(null);
  const [aslDone, setAslDone] = useState<boolean>(false);

  const [storyIndex, setStoryIndex] = useState<number>(0);
  const [feedDone, setFeedDone] = useState<boolean>(false);
  const [votesByStory, setVotesByStory] = useState<
    Partial<Record<string, ReactionId>>
  >({});
  const [changingVote, setChangingVote] = useState<boolean>(false);
  const [chartView, setChartView] = useState<ChartBreakdown>("totaal");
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
    const matching = STORIES.filter((s) => s.regions.includes(region));
    const others = STORIES.filter((s) => !s.regions.includes(region));
    return [...matching, ...others];
  }, [region]);

  const currentStory = orderedStories[storyIndex % orderedStories.length];
  const storyReactions = currentStory.reactions;
  const featuredPaper = PAPERS[currentStory.featuredPaperId];
  const userVote = votesByStory[currentStory.id];
  const selectedReaction = storyReactions.find((r) => r.id === userVote);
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
    return sortedReactionBars.slice(0, 3).map((b) => b.id);
  }, [sortedReactionBars]);

  const breakdownLegend = useMemo(() => {
    const topNames = topThreeIds.map((rid) => {
      const opt = storyReactions.find((r) => r.id === rid)!;
      return `${opt.emoji} ${opt.label}`;
    });
    return [...topNames, "Overige"];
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
      const values = [...topVals, otherVal];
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
        POLITICAL_LEANINGS,
        (p) => p,
        (p) => {
          const spec = POLITICS_SPECS[p as PoliticalLeaning];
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
  };

  const handleNextStory = () => {
    if (storyIndex + 1 >= orderedStories.length) {
      setFeedDone(true);
    } else {
      setStoryIndex((prev) => prev + 1);
      setFeedDone(false);
    }
    setChangingVote(false);
    setActiveTab("reactie");
    setKoppenSubtab("lokaal");
    setDragX(0);
  };

  const handleRestartFresh = () => {
    setVotesByStory({});
    setStoryIndex(0);
    setFeedDone(false);
    setChangingVote(false);
    setActiveTab("reactie");
    setKoppenSubtab("lokaal");
    setDragX(0);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!aslDone) return;
    const target = e.target as HTMLElement | null;
    if (target && typeof target.closest === "function" && target.closest("button, a")) {
      return;
    }
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!aslDone || !pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    if (dx < -10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      setDragX(Math.max(dx, -90));
    }
  };

  const handlePointerEnd = () => {
    if (!aslDone || !pointerStartRef.current) return;
    if (dragX <= -55) {
      handleNextStory();
    } else {
      setDragX(0);
    }
    pointerStartRef.current = null;
  };

  return (
    <div
      className="mp-page"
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
            padding: "14px 16px",
            borderBottom: `1px solid ${theme.border.subtle}`,
            gap: 8,
          }}
        >
          {aslDone && !feedDone && selectedReaction ? (
            <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0, flex: "1 1 auto" }}>
              <span style={{ fontSize: "18px", lineHeight: 1, flexShrink: 0 }}>
                {selectedReaction.emoji}
              </span>
              <span
                style={{
                  fontSize: "14px",
                  fontWeight: theme.weight.semibold,
                  color: theme.text.primary,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  minWidth: 0,
                }}
              >
                {selectedReaction.label}
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("reactie");
                  setChangingVote((prev) => !prev);
                }}
                style={{
                  background: "transparent",
                  border: `1px solid ${theme.border.default}`,
                  borderRadius: theme.radius.full,
                  padding: "3px 9px",
                  fontSize: "12px",
                  color: theme.text.secondary,
                  fontFamily: theme.font.family,
                  cursor: "pointer",
                  flexShrink: 0,
                  whiteSpace: "nowrap",
                }}
              >
                {changingVote ? "Sluit" : "Wijzig"}
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, flex: "1 1 auto" }}>
              <span
                style={{
                  fontSize: "15px",
                  fontWeight: theme.weight.semibold,
                  letterSpacing: "-0.01em",
                  color: theme.text.primary,
                }}
              >
                metapolly
              </span>
              {aslDone && !feedDone && (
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
          )}

          {aslDone && !feedDone && (
            <button
              type="button"
              onClick={handleNextStory}
              style={{
                background: theme.fill.primary,
                color: theme.text.onPrimary,
                border: "none",
                borderRadius: theme.radius.full,
                padding: "7px 14px",
                fontSize: "13px",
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
              <span>
                {storyIndex + 1 >= orderedStories.length ? "Afronden" : "Volgende"}
              </span>
              <span aria-hidden="true">→</span>
            </button>
          )}
        </div>

        {/* Header Tabs (after vote) or compact Meta Bar (before vote) */}
        {aslDone && !feedDone && (
          userVote ? (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                borderBottom: `1px solid ${theme.border.subtle}`,
                background: theme.bg.base,
              }}
            >
              {(
                [
                  { id: "reactie", label: "Reactie" },
                  { id: "koppen", label: "Koppen" },
                  { id: "themas", label: "Thema's" },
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
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "11px 16px",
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
              <span style={{ color: theme.text.tertiary }}>·</span>
              <span>
                {currentStory.coverage.length +
                  currentStory.neighbors.length +
                  currentStory.involved.length}{" "}
                bronnen
              </span>
              <span style={{ color: theme.text.tertiary }}>·</span>
              <span>{currentStory.theme}</span>
            </div>
          )
        )}

        {/* Main Mobile Flow Body */}
        <div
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
          }}
        >
          {/* STEP 1: ASL + Optional Politics (only first time, all pill buttons) */}
          {!aslDone && (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 18,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <div
                    style={{
                      fontSize: theme.font.heading2.fontSize,
                      lineHeight: theme.font.heading2.lineHeight,
                      fontWeight: theme.weight.semibold,
                      color: theme.text.primary,
                    }}
                  >
                    Even kort, zonder login
                  </div>
                  <div
                    style={{
                      fontSize: theme.font.subtext.fontSize,
                      lineHeight: theme.font.subtext.lineHeight,
                      color: theme.text.secondary,
                    }}
                  >
                    Tik je profiel aan — daarna krijg je meteen het nieuws.
                  </div>
                </div>

                {/* Leeftijd */}
                <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                  <div
                    style={{
                      fontSize: theme.font.label.fontSize,
                      fontWeight: theme.weight.medium,
                      color: theme.text.secondary,
                    }}
                  >
                    Leeftijd
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {AGE_GROUPS.map((ag) => (
                      <ChoiceChip
                        key={ag}
                        label={ag}
                        selected={age === ag}
                        onClick={() => setAge(ag)}
                      />
                    ))}
                  </div>
                </div>

                {/* Geslacht */}
                <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                  <div
                    style={{
                      fontSize: theme.font.label.fontSize,
                      fontWeight: theme.weight.medium,
                      color: theme.text.secondary,
                    }}
                  >
                    Geslacht
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {GENDERS.map((g) => (
                      <ChoiceChip
                        key={g}
                        label={g}
                        selected={gender === g}
                        onClick={() => setGender(g)}
                      />
                    ))}
                  </div>
                </div>

                {/* Locatie met landkeuze */}
                <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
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
                        fontSize: theme.font.label.fontSize,
                        fontWeight: theme.weight.medium,
                        color: theme.text.secondary,
                      }}
                    >
                      Locatie
                    </span>
                    <div style={{ display: "flex", gap: 4 }}>
                      {COUNTRIES.map((c) => {
                        const isSelected = country === c.code;
                        return (
                          <button
                            key={c.code}
                            type="button"
                            onClick={() => handleCountryChange(c.code)}
                            style={{
                              padding: "3px 9px",
                              borderRadius: theme.radius.full,
                              border: `1px solid ${
                                isSelected
                                  ? theme.border.strong
                                  : theme.border.subtle
                              }`,
                              background: isSelected
                                ? theme.bg.subtle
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
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {countryRegions.map((rg) => (
                      <ChoiceChip
                        key={rg.name}
                        label={rg.name}
                        selected={region === rg.name}
                        compact
                        onClick={() => {
                          setRegion(rg.name);
                          setStoryIndex(0);
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Politieke voorkeur (optioneel) */}
                <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <span
                      style={{
                        fontSize: theme.font.label.fontSize,
                        fontWeight: theme.weight.medium,
                        color: theme.text.secondary,
                      }}
                    >
                      Politieke voorkeur
                    </span>
                    <span
                      style={{
                        fontSize: "11px",
                        color: theme.text.tertiary,
                      }}
                    >
                      optioneel
                    </span>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {POLITICAL_LEANINGS.map((p) => (
                      <ChoiceChip
                        key={p}
                        label={p}
                        selected={politics === p}
                        compact
                        onClick={() =>
                          setPolitics((prev) => (prev === p ? null : p))
                        }
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <Button
                  label="Start met stemmen"
                  variant="primary"
                  icon="play"
                  onClick={() => setAslDone(true)}
                />
                <div
                  style={{
                    fontSize: theme.font.caption.fontSize,
                    color: theme.text.tertiary,
                    textAlign: "center",
                  }}
                >
                  Anonieme sessie · Prototype met voorbeelddata
                </div>
              </div>
            </div>
          )}

          {/* END OF FEED SCREEN (after last story) */}
          {aslDone && feedDone && (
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
          {aslDone && !feedDone && activeTab === "reactie" && !showResults && (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 20,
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

                <div
                  style={{
                    fontSize: "20px",
                    lineHeight: "1.32",
                    fontWeight: theme.weight.semibold,
                    letterSpacing: "-0.015em",
                    color: theme.text.primary,
                    padding: "16px",
                    background: theme.bg.subtle,
                    border: `1px solid ${theme.border.default}`,
                    borderRadius: 16,
                  }}
                >
                  {currentStory.headline}
                </div>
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
          {aslDone && !feedDone && activeTab === "koppen" && (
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

              {koppenSubtab === "betrokkenen" && (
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
          {aslDone && !feedDone && activeTab === "reactie" && showResults && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      fontSize: "14px",
                      fontWeight: theme.weight.semibold,
                      color: theme.text.primary,
                    }}
                  >
                    Reacties ({totalVoteCount})
                  </div>
                  <div
                    style={{
                      fontSize: "11px",
                      color: theme.text.tertiary,
                      textAlign: "right",
                    }}
                  >
                    {age} · {gender} · {region}
                    {politics ? ` · ${politics}` : ""}
                  </div>
                </div>

                {/* 5 compact breakdown buttons */}
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 6,
                  }}
                >
                  {(
                    [
                      { value: "totaal", label: "Totaal" },
                      { value: "leeftijd", label: "Leeftijd" },
                      { value: "geslacht", label: "Geslacht" },
                      { value: "locatie", label: "Locatie" },
                      { value: "politiek", label: "Politiek" },
                    ] as Array<{ value: ChartBreakdown; label: string }>
                  ).map((opt) => (
                    <ChoiceChip
                      key={opt.value}
                      label={opt.label}
                      selected={chartView === opt.value}
                      compact
                      onClick={() => setChartView(opt.value)}
                    />
                  ))}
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
                    {sortedReactionBars.map((b) => {
                      const isYours = b.id === userVote;
                      const maxVal = sortedReactionBars[0]?.value || 1;
                      const barPct = Math.max(
                        4,
                        Math.round((b.value / maxVal) * 100)
                      );
                      return (
                        <div
                          key={b.id}
                          style={{
                            display: "grid",
                            gridTemplateColumns: "110px 1fr 48px",
                            alignItems: "center",
                            gap: 10,
                            padding: "9px 10px",
                            borderRadius: 10,
                            background: isYours
                              ? theme.fill.accentSubtle
                              : "transparent",
                            border: isYours
                              ? `1px solid ${theme.dataviz.categorical[0]}`
                              : "1px solid transparent",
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
                        </div>
                      );
                    })}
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
                    values: [...topTotalVals, otherTotalVal],
                    total: totalVoteCount,
                    isActive: false,
                  };
                  const colors = [
                    theme.dataviz.categorical[0],
                    theme.dataviz.categorical[1],
                    theme.dataviz.categorical[2],
                    theme.dataviz.other,
                  ];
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
                      {/* Legend */}
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "6px 12px",
                          padding: "0 4px",
                        }}
                      >
                        {breakdownLegend.map((name, i) => (
                          <div
                            key={name}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 5,
                              fontSize: "12px",
                              color: theme.text.secondary,
                            }}
                          >
                            <span
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: theme.radius.full,
                                background: colors[i],
                                flexShrink: 0,
                              }}
                            />
                            <span>{name}</span>
                          </div>
                        ))}
                      </div>

                      {/* Shared Totaal benchmark row */}
                      {renderStackedRow(totalRow, true)}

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

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingTop: 4,
                  }}
                >
                  <span
                    style={{
                      fontSize: "11px",
                      color: theme.text.tertiary,
                    }}
                  >
                    Stemmen: voorbeelddata
                  </span>
                  <button
                    type="button"
                    onClick={() => setAslDone(false)}
                    style={{
                      background: "transparent",
                      border: "none",
                      padding: 0,
                      fontSize: "11px",
                      color: theme.text.tertiary,
                      textDecoration: "underline",
                      fontFamily: theme.font.family,
                      cursor: "pointer",
                    }}
                  >
                    Profiel wijzigen
                  </button>
                </div>
              </div>
          )}

          {/* STEP 3C: TAB THEMA'S — RUBRIEKEN GRID */}
          {aslDone && !feedDone && activeTab === "themas" && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: 10,
              }}
            >
              {RUBRIEKEN.map((rubriek) => {
                const storyIdx = rubriek.storyId
                  ? orderedStories.findIndex((s) => s.id === rubriek.storyId)
                  : -1;
                const isActive =
                  storyIdx >= 0 && orderedStories[storyIdx]?.id === currentStory.id;
                const hasArticle = storyIdx >= 0;
                return (
                  <button
                    key={rubriek.id}
                    type="button"
                    onClick={() => {
                      if (hasArticle) {
                        setStoryIndex(storyIdx);
                        setChangingVote(false);
                        setActiveTab("reactie");
                      }
                    }}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 10,
                      padding: "18px 12px",
                      borderRadius: 16,
                      border: isActive
                        ? `1px solid ${theme.dataviz.categorical[0]}`
                        : `1px solid ${theme.border.default}`,
                      background: isActive
                        ? theme.fill.accentSubtle
                        : theme.bg.base,
                      color: theme.text.primary,
                      opacity: hasArticle ? 1 : 0.55,
                      fontFamily: theme.font.family,
                      cursor: hasArticle ? "pointer" : "default",
                    }}
                  >
                    <RubriekIcon
                      id={rubriek.id}
                      color={
                        isActive
                          ? theme.dataviz.categorical[0]
                          : theme.text.primary
                      }
                    />
                    <span
                      style={{
                        fontSize: "13px",
                        fontWeight: isActive
                          ? theme.weight.semibold
                          : theme.weight.medium,
                        color: theme.text.primary,
                      }}
                    >
                      {rubriek.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
