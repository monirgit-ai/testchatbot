export type BusinessAreaKey =
  | "consulting"
  | "finance"
  | "insurance"
  | "marketing"
  | "energy"
  | "design"
  | "webdesign"
  | "sales"
  | "systems"
  | "hosting"
  | "realestate"
  | "copywriting"

export interface BusinessArea {
  key: BusinessAreaKey
  name: string
  color: string
  description: string
}

export const BUSINESS_AREAS: BusinessArea[] = [
  {
    key: "consulting",
    name: "Consulting",
    color: "#107C57",
    description: "Strategische Unternehmensberatung",
  },
  {
    key: "finance",
    name: "Finance",
    color: "#2A5396",
    description: "Finanzmanagement & Controlling",
  },
  {
    key: "insurance",
    name: "Insurance",
    color: "#A0CE4E",
    description: "Versicherungslösungen für Unternehmen",
  },
  {
    key: "marketing",
    name: "Marketing",
    color: "#E61E25",
    description: "Marketing & Kampagnen",
  },
  {
    key: "energy",
    name: "Energy",
    color: "#008C95",
    description: "Strom & Energiemanagement",
  },
  {
    key: "design",
    name: "Design",
    color: "#921A4D",
    description: "Grafik & Corporate Design",
  },
  {
    key: "webdesign",
    name: "Webdesign",
    color: "#F28E20",
    description: "Webentwicklung & UX/UI",
  },
  {
    key: "sales",
    name: "Sales",
    color: "#00ADEF",
    description: "Vertrieb & Lead-Generierung",
  },
  {
    key: "systems",
    name: "Systems",
    color: "#4A616D",
    description: "IT-Systeme & Infrastruktur",
  },
  {
    key: "hosting",
    name: "Business Hosting",
    color: "#F1592A",
    description: "Server & Cloud-Lösungen",
  },
  {
    key: "realestate",
    name: "Real Estate",
    color: "#D7AF73",
    description: "Immobilien & Standortsuche",
  },
  {
    key: "copywriting",
    name: "Copywriting",
    color: "#FFCC07",
    description: "Texte & Content-Erstellung",
  },
]

export function getBusinessAreaByKey(key: BusinessAreaKey): BusinessArea | undefined {
  return BUSINESS_AREAS.find((area) => area.key === key)
}
