import type { Career } from "@/services/api";

/**
 * Seed career records mirroring the API's Career table (same ids, fields and
 * source metadata). The upstream /careers endpoint is intermittently empty, so
 * this seed is used as a fallback — the API response always wins when present.
 */
export const CAREERS_SEED: Career[] = 
[
  {
    "id": 1,
    "name": "Nurse",
    "category": "STEM",
    "pathway": "STEM",
    "track": "PURE SCIENCES",
    "description": "Needs a strong Biology and Chemistry background.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"nursing\", \"registered nurse\"]"
  },
  {
    "id": 2,
    "name": "Medical Doctor",
    "category": "STEM",
    "pathway": "STEM",
    "track": "PURE SCIENCES",
    "description": "Needs a strong Biology and Chemistry background.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"doctor\", \"medicine\", \"physician\"]"
  },
  {
    "id": 3,
    "name": "Pharmacist",
    "category": "STEM",
    "pathway": "STEM",
    "track": "PURE SCIENCES",
    "description": "Needs a strong Biology and Chemistry background.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"pharmacy\"]"
  },
  {
    "id": 4,
    "name": "Clinical Officer",
    "category": "STEM",
    "pathway": "STEM",
    "track": "PURE SCIENCES",
    "description": "Needs a strong Biology and Chemistry background.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"clinical medicine\"]"
  },
  {
    "id": 5,
    "name": "Veterinary Doctor",
    "category": "STEM",
    "pathway": "STEM",
    "track": "PURE SCIENCES",
    "description": "Needs a strong Biology and Chemistry background.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"vet\", \"veterinary\", \"veterinarian\"]"
  },
  {
    "id": 6,
    "name": "Laboratory Technologist",
    "category": "STEM",
    "pathway": "STEM",
    "track": "PURE SCIENCES",
    "description": "Needs a strong Biology and Chemistry background.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"lab technician\", \"medical lab\"]"
  },
  {
    "id": 7,
    "name": "Software Engineer",
    "category": "STEM",
    "pathway": "STEM",
    "track": "APPLIED SCIENCES",
    "description": "Builds on Computer Studies.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"software developer\", \"programmer\", \"ict\", \"computer science\"]"
  },
  {
    "id": 8,
    "name": "Agricultural Officer",
    "category": "STEM",
    "pathway": "STEM",
    "track": "APPLIED SCIENCES",
    "description": "Builds on Agriculture.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"agriculture\", \"agribusiness\"]"
  },
  {
    "id": 9,
    "name": "Nutritionist",
    "category": "STEM",
    "pathway": "STEM",
    "track": "APPLIED SCIENCES",
    "description": "Builds on Home Science.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"nutrition\", \"dietician\"]"
  },
  {
    "id": 10,
    "name": "Civil Engineer",
    "category": "STEM",
    "pathway": "STEM",
    "track": "TECHNICAL STUDIES",
    "description": "Builds on Building & Construction, Physics and Advanced Mathematics.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"civil engineering\", \"construction\"]"
  },
  {
    "id": 11,
    "name": "Electrical Engineer",
    "category": "STEM",
    "pathway": "STEM",
    "track": "TECHNICAL STUDIES",
    "description": "Builds on Electricity, Physics and Advanced Mathematics.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"electrical engineering\", \"electrician\"]"
  },
  {
    "id": 12,
    "name": "Mechanical Engineer",
    "category": "STEM",
    "pathway": "STEM",
    "track": "TECHNICAL STUDIES",
    "description": "Builds on Power Mechanics, Physics and Advanced Mathematics.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"mechanical engineering\", \"mechanic\"]"
  },
  {
    "id": 13,
    "name": "Architect",
    "category": "STEM",
    "pathway": "STEM",
    "track": "TECHNICAL STUDIES",
    "description": "Builds on Building & Construction, Physics and Advanced Mathematics.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"architecture\"]"
  },
  {
    "id": 14,
    "name": "Pilot",
    "category": "STEM",
    "pathway": "STEM",
    "track": "TECHNICAL STUDIES",
    "description": "Builds on Aviation.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"aviation\", \"aviator\"]"
  },
  {
    "id": 15,
    "name": "Marine Officer",
    "category": "STEM",
    "pathway": "STEM",
    "track": "TECHNICAL STUDIES",
    "description": "Builds on Marine & Fisheries.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"marine\", \"fisheries\", \"maritime\"]"
  },
  {
    "id": 16,
    "name": "Media Technician",
    "category": "STEM",
    "pathway": "STEM",
    "track": "TECHNICAL STUDIES",
    "description": "Builds on Media Technology.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"media technology\", \"broadcast\"]"
  },
  {
    "id": 17,
    "name": "Lawyer",
    "category": "SOCIAL SCIENCES",
    "pathway": "SOCIAL SCIENCES",
    "track": "HUMANITIES & BUSINESS STUDIES",
    "description": "Builds on History & Citizenship and Business Studies.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"advocate\", \"law\", \"legal\"]"
  },
  {
    "id": 18,
    "name": "Accountant",
    "category": "SOCIAL SCIENCES",
    "pathway": "SOCIAL SCIENCES",
    "track": "HUMANITIES & BUSINESS STUDIES",
    "description": "Builds on Business Studies.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"accounting\", \"cpa\", \"finance\"]"
  },
  {
    "id": 19,
    "name": "Business Manager",
    "category": "SOCIAL SCIENCES",
    "pathway": "SOCIAL SCIENCES",
    "track": "HUMANITIES & BUSINESS STUDIES",
    "description": "Builds on Business Studies.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"business\", \"management\", \"entrepreneur\"]"
  },
  {
    "id": 20,
    "name": "Diplomat",
    "category": "SOCIAL SCIENCES",
    "pathway": "SOCIAL SCIENCES",
    "track": "HUMANITIES & BUSINESS STUDIES",
    "description": "Builds on History & Citizenship and Geography.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"diplomacy\", \"international relations\", \"foreign service\"]"
  },
  {
    "id": 21,
    "name": "Journalist",
    "category": "SOCIAL SCIENCES",
    "pathway": "SOCIAL SCIENCES",
    "track": "LANGUAGES & LITERATURE",
    "description": "Builds on Literature in English and Fasihi ya Kiswahili.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"journalism\", \"reporter\", \"media\"]"
  },
  {
    "id": 22,
    "name": "Translator",
    "category": "SOCIAL SCIENCES",
    "pathway": "SOCIAL SCIENCES",
    "track": "LANGUAGES & LITERATURE",
    "description": "Builds on foreign and indigenous languages.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"translation\", \"interpreter\"]"
  },
  {
    "id": 23,
    "name": "Language Teacher",
    "category": "SOCIAL SCIENCES",
    "pathway": "SOCIAL SCIENCES",
    "track": "LANGUAGES & LITERATURE",
    "description": "Builds on Literature in English and Fasihi ya Kiswahili.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"teacher\", \"teaching\", \"education\"]"
  },
  {
    "id": 24,
    "name": "Musician",
    "category": "ARTS & SPORTS SCIENCE",
    "pathway": "ARTS & SPORTS SCIENCE",
    "track": "ARTS",
    "description": "Builds on Music & Dance.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"music\", \"singer\", \"instrumentalist\"]"
  },
  {
    "id": 25,
    "name": "Actor",
    "category": "ARTS & SPORTS SCIENCE",
    "pathway": "ARTS & SPORTS SCIENCE",
    "track": "ARTS",
    "description": "Builds on Theatre & Film.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"acting\", \"theatre\", \"film\"]"
  },
  {
    "id": 26,
    "name": "Graphic Designer",
    "category": "ARTS & SPORTS SCIENCE",
    "pathway": "ARTS & SPORTS SCIENCE",
    "track": "ARTS",
    "description": "Builds on Fine Arts.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"design\", \"graphic design\", \"illustrator\"]"
  },
  {
    "id": 27,
    "name": "Professional Athlete",
    "category": "ARTS & SPORTS SCIENCE",
    "pathway": "ARTS & SPORTS SCIENCE",
    "track": "SPORTS",
    "description": "Builds on Sports & Recreation.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"athlete\", \"sports\", \"runner\"]"
  },
  {
    "id": 28,
    "name": "Sports Coach",
    "category": "ARTS & SPORTS SCIENCE",
    "pathway": "ARTS & SPORTS SCIENCE",
    "track": "SPORTS",
    "description": "Builds on Sports & Recreation.",
    "source_url": "https://selection-placement.kemis.go.ke/pathways?start=career",
    "last_verified": "2026-08-25",
    "aliases": "[\"coach\", \"coaching\", \"trainer\"]"
  }
];
