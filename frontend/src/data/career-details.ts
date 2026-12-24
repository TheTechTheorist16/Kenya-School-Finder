/**
 * Supplementary career reference data.
 *
 * The Career records served by the schools API (id, name, category, pathway,
 * track, description, source_url, last_verified) remain the source of truth.
 * Some optional columns (education_level, work_environment, fun_fact) are not
 * populated upstream yet, and the API exposes no CareerSkill endpoint, so the
 * details below fill those gaps in one data module instead of being scattered
 * through React components. Matched by career name (case-insensitive).
 */

export type CareerDetail = {
  /** Skills that matter most in this career (stands in for CareerSkill rows). */
  skills: string[];
  education_level?: string;
  work_environment?: string;
  fun_fact?: string;
  /** Senior-school subjects that commonly feed this career. Used for matching. */
  subjects: string[];
  /** Broad interest tags used by the recommendation form. */
  interests: string[];
};

export const CAREER_INTERESTS = [
  "Helping people",
  "Health & medicine",
  "Technology & computers",
  "Building & machines",
  "Nature & animals",
  "Business & money",
  "Law & society",
  "Writing & languages",
  "Art & performance",
  "Sport & fitness",
  "Travel & transport",
  "Teaching & mentoring",
] as const;

export const CAREER_SKILLS = [
  "Problem solving",
  "Maths & numbers",
  "Practical hands-on work",
  "Communication",
  "Creativity",
  "Leadership",
  "Attention to detail",
  "Teamwork",
  "Physical fitness",
  "Research",
] as const;

const DETAILS: Record<string, CareerDetail> = {
  nurse: {
    skills: ["Patient care", "Attention to detail", "Communication", "Calm under pressure", "Teamwork"],
    education_level: "Diploma or Bachelor of Science in Nursing, then registration with the Nursing Council of Kenya.",
    work_environment: "Hospitals, health centres and community clinics, often on shift rotations.",
    fun_fact: "Nursing is one of the largest health workforces in Kenya, serving in every county.",
    subjects: ["Biology", "Chemistry", "Mathematics", "English"],
    interests: ["Helping people", "Health & medicine", "Teaching & mentoring"],
  },
  "medical doctor": {
    skills: ["Diagnostic thinking", "Problem solving", "Communication", "Resilience", "Ethics"],
    education_level: "Bachelor of Medicine and Bachelor of Surgery (MBChB), internship, then optional specialisation.",
    work_environment: "Hospitals, clinics and research or teaching hospitals.",
    fun_fact: "Doctors in Kenya complete a one-year supervised internship before full licensing.",
    subjects: ["Biology", "Chemistry", "Mathematics", "Physics"],
    interests: ["Helping people", "Health & medicine"],
  },
  pharmacist: {
    skills: ["Attention to detail", "Chemistry knowledge", "Record keeping", "Communication"],
    education_level: "Bachelor of Pharmacy, then registration with the Pharmacy and Poisons Board.",
    work_environment: "Hospital pharmacies, retail chemists, and pharmaceutical manufacturing.",
    fun_fact: "Pharmacists check for drug interactions that prescribers may miss.",
    subjects: ["Chemistry", "Biology", "Mathematics"],
    interests: ["Health & medicine", "Helping people"],
  },
  "clinical officer": {
    skills: ["Clinical assessment", "Decision making", "Communication", "Teamwork"],
    education_level: "Diploma or Bachelor in Clinical Medicine and Surgery, then council registration.",
    work_environment: "Sub-county hospitals, dispensaries and outreach clinics.",
    fun_fact: "Clinical officers run the majority of primary health facilities across Kenya.",
    subjects: ["Biology", "Chemistry", "Mathematics"],
    interests: ["Helping people", "Health & medicine"],
  },
  "veterinary doctor": {
    skills: ["Animal handling", "Diagnostic thinking", "Practical hands-on work", "Patience"],
    education_level: "Bachelor of Veterinary Medicine, then registration with the Kenya Veterinary Board.",
    work_environment: "Farms, veterinary clinics, wildlife services and livestock field work.",
    fun_fact: "Kenyan vets work with everything from dairy cattle to wildlife in national parks.",
    subjects: ["Biology", "Chemistry", "Agriculture"],
    interests: ["Nature & animals", "Health & medicine"],
  },
  "laboratory technologist": {
    skills: ["Attention to detail", "Lab technique", "Data recording", "Research"],
    education_level: "Diploma or degree in Medical Laboratory Sciences, then council registration.",
    work_environment: "Hospital, public health and research laboratories.",
    fun_fact: "Most medical diagnoses depend on a laboratory result before treatment starts.",
    subjects: ["Biology", "Chemistry", "Mathematics"],
    interests: ["Health & medicine", "Technology & computers"],
  },
  "software engineer": {
    skills: ["Problem solving", "Logical thinking", "Maths & numbers", "Teamwork", "Continuous learning"],
    education_level: "Diploma or degree in Computer Science, Software Engineering or IT; strong self-taught portfolios also count.",
    work_environment: "Tech companies, banks, startups and remote or hybrid teams.",
    fun_fact: "Nairobi's tech scene is often called the Silicon Savannah.",
    subjects: ["Computer Studies", "Mathematics", "Physics"],
    interests: ["Technology & computers", "Problem solving"],
  },
  "agricultural officer": {
    skills: ["Field assessment", "Communication", "Record keeping", "Practical hands-on work"],
    education_level: "Diploma or degree in Agriculture, Agribusiness or Agricultural Extension.",
    work_environment: "Farms, county agriculture offices and agribusiness firms.",
    fun_fact: "Agriculture remains one of the biggest employers in Kenya.",
    subjects: ["Agriculture", "Biology", "Chemistry"],
    interests: ["Nature & animals", "Business & money"],
  },
  nutritionist: {
    skills: ["Communication", "Analysis", "Counselling", "Attention to detail"],
    education_level: "Diploma or degree in Food, Nutrition and Dietetics, then registration.",
    work_environment: "Hospitals, schools, NGOs and public health programmes.",
    fun_fact: "Nutritionists shape school feeding programmes that reach millions of learners.",
    subjects: ["Home Science", "Biology", "Chemistry"],
    interests: ["Health & medicine", "Helping people"],
  },
  "civil engineer": {
    skills: ["Maths & numbers", "Design thinking", "Project management", "Attention to detail"],
    education_level: "Degree in Civil Engineering, then registration with the Engineers Board of Kenya.",
    work_environment: "Construction sites, design offices and infrastructure projects.",
    fun_fact: "Civil engineers design roads, bridges, dams and water systems.",
    subjects: ["Building & Construction", "Physics", "Advanced Mathematics", "Mathematics"],
    interests: ["Building & machines", "Technology & computers"],
  },
  "electrical engineer": {
    skills: ["Maths & numbers", "Circuit analysis", "Practical hands-on work", "Safety awareness"],
    education_level: "Diploma or degree in Electrical & Electronic Engineering, then board registration.",
    work_environment: "Power utilities, factories, telecoms and installation sites.",
    fun_fact: "Most of Kenya's electricity comes from renewable sources such as geothermal.",
    subjects: ["Electricity", "Physics", "Advanced Mathematics", "Mathematics"],
    interests: ["Building & machines", "Technology & computers"],
  },
  "mechanical engineer": {
    skills: ["Maths & numbers", "Mechanical reasoning", "Practical hands-on work", "Problem solving"],
    education_level: "Diploma or degree in Mechanical Engineering, then board registration.",
    work_environment: "Manufacturing plants, workshops, energy and transport industries.",
    fun_fact: "Mechanical engineers work on everything from engines to wind turbines.",
    subjects: ["Power Mechanics", "Physics", "Advanced Mathematics", "Mathematics"],
    interests: ["Building & machines", "Travel & transport"],
  },
  architect: {
    skills: ["Creativity", "Spatial reasoning", "Drawing & modelling", "Attention to detail"],
    education_level: "Bachelor of Architecture (usually 5–6 years), then registration with BORAQS.",
    work_environment: "Design studios, construction sites and client meetings.",
    fun_fact: "Architects balance beauty, safety and cost in every single drawing.",
    subjects: ["Building & Construction", "Physics", "Advanced Mathematics", "Fine Arts"],
    interests: ["Building & machines", "Art & performance"],
  },
  pilot: {
    skills: ["Attention to detail", "Calm under pressure", "Communication", "Maths & numbers"],
    education_level: "Commercial Pilot Licence training at a KCAA-approved flight school, plus flying hours.",
    work_environment: "Commercial airlines, charter operators and cargo flights.",
    fun_fact: "Pilots must pass regular medical and simulator checks throughout their careers.",
    subjects: ["Aviation", "Physics", "Mathematics", "Geography"],
    interests: ["Travel & transport", "Technology & computers"],
  },
  "marine officer": {
    skills: ["Navigation", "Teamwork", "Safety awareness", "Physical fitness"],
    education_level: "Maritime studies at a recognised maritime academy plus certified sea time.",
    work_environment: "Ships, ports, fisheries and coastal operations.",
    fun_fact: "Kenya's blue economy spans shipping, fisheries and coastal tourism.",
    subjects: ["Marine & Fisheries", "Physics", "Geography"],
    interests: ["Travel & transport", "Nature & animals"],
  },
  "media technician": {
    skills: ["Practical hands-on work", "Creativity", "Attention to detail", "Teamwork"],
    education_level: "Certificate, diploma or degree in Media Technology, Film or Broadcast Production.",
    work_environment: "Studios, outside broadcast vans, live events and production houses.",
    fun_fact: "Live broadcasts depend on technicians who never appear on camera.",
    subjects: ["Media Technology", "Computer Studies", "Physics"],
    interests: ["Art & performance", "Technology & computers"],
  },
  lawyer: {
    skills: ["Research", "Argument & reasoning", "Communication", "Writing", "Ethics"],
    education_level: "Bachelor of Laws (LLB), Kenya School of Law diploma, then admission to the Bar.",
    work_environment: "Law firms, courts, corporate legal departments and public service.",
    fun_fact: "Advocates in Kenya must be admitted to the Roll before appearing in court.",
    subjects: ["History & Citizenship", "Business Studies", "Literature in English", "English"],
    interests: ["Law & society", "Writing & languages"],
  },
  accountant: {
    skills: ["Maths & numbers", "Attention to detail", "Integrity", "Analysis"],
    education_level: "CPA qualification and/or a degree in Accounting, Finance or Commerce.",
    work_environment: "Audit firms, companies, county governments and self-employment.",
    fun_fact: "CPA is one of the most widely held professional qualifications in Kenya.",
    subjects: ["Business Studies", "Mathematics"],
    interests: ["Business & money", "Law & society"],
  },
  "business manager": {
    skills: ["Leadership", "Communication", "Planning", "Maths & numbers", "Teamwork"],
    education_level: "Diploma or degree in Business Management, Commerce or Entrepreneurship.",
    work_environment: "Offices, retail chains, SMEs and family businesses.",
    fun_fact: "Small and medium businesses create the majority of new jobs in Kenya.",
    subjects: ["Business Studies", "Mathematics", "Geography"],
    interests: ["Business & money", "Leadership"],
  },
  diplomat: {
    skills: ["Communication", "Cultural awareness", "Negotiation", "Research", "Languages"],
    education_level: "Degree in International Relations, Political Science or Law, plus foreign service training.",
    work_environment: "Ministries, embassies and international organisations, often abroad.",
    fun_fact: "Nairobi hosts one of only four UN headquarters worldwide.",
    subjects: ["History & Citizenship", "Geography", "English", "Kiswahili"],
    interests: ["Law & society", "Travel & transport", "Writing & languages"],
  },
  journalist: {
    skills: ["Writing", "Research", "Communication", "Curiosity", "Deadline discipline"],
    education_level: "Diploma or degree in Journalism, Mass Communication or Media Studies.",
    work_environment: "Newsrooms, field assignments, radio, TV and digital media.",
    fun_fact: "Many Kenyan journalists report in both English and Kiswahili daily.",
    subjects: ["Literature in English", "Fasihi ya Kiswahili", "English", "Kiswahili"],
    interests: ["Writing & languages", "Law & society"],
  },
  translator: {
    skills: ["Languages", "Attention to detail", "Writing", "Cultural awareness"],
    education_level: "Degree in Languages, Linguistics or Translation, plus proven language proficiency.",
    work_environment: "Publishing, government, conferences, courts and freelance work.",
    fun_fact: "Kenya has more than 40 indigenous languages, creating steady translation demand.",
    subjects: ["Kiswahili", "English", "French", "German", "Arabic", "Indigenous Languages"],
    interests: ["Writing & languages", "Travel & transport"],
  },
  "language teacher": {
    skills: ["Communication", "Patience", "Planning", "Teaching & mentoring", "Creativity"],
    education_level: "Bachelor of Education (Arts) or a degree plus PGDE, then TSC registration.",
    work_environment: "Primary, junior and senior schools, plus colleges and tuition centres.",
    fun_fact: "Language teachers are among the most in-demand teaching subjects nationally.",
    subjects: ["Literature in English", "Fasihi ya Kiswahili", "English", "Kiswahili"],
    interests: ["Teaching & mentoring", "Writing & languages"],
  },
  musician: {
    skills: ["Creativity", "Practice discipline", "Performance", "Teamwork", "Listening"],
    education_level: "Music school, conservatoire training or a degree in Music; many learn through mentorship.",
    work_environment: "Studios, stages, churches, schools and touring.",
    fun_fact: "Kenyan music genres such as Benga and Gengetone have global listeners.",
    subjects: ["Music & Dance", "Literature in English"],
    interests: ["Art & performance"],
  },
  actor: {
    skills: ["Performance", "Creativity", "Memory", "Communication", "Resilience"],
    education_level: "Theatre arts training, film school or a degree in Performing Arts.",
    work_environment: "Theatres, film sets, television and streaming productions.",
    fun_fact: "Kenyan films and series are increasingly picked up by global streaming platforms.",
    subjects: ["Theatre & Film", "Literature in English", "Music & Dance"],
    interests: ["Art & performance"],
  },
  "graphic designer": {
    skills: ["Creativity", "Design software", "Attention to detail", "Communication"],
    education_level: "Certificate, diploma or degree in Graphic Design, Fine Art or Digital Media.",
    work_environment: "Agencies, in-house brand teams and freelance studios.",
    fun_fact: "Strong portfolios often matter more than certificates in design hiring.",
    subjects: ["Fine Arts", "Computer Studies"],
    interests: ["Art & performance", "Technology & computers"],
  },
  "professional athlete": {
    skills: ["Physical fitness", "Discipline", "Teamwork", "Resilience", "Goal setting"],
    education_level: "Talent development through school and club systems; sports science studies help.",
    work_environment: "Training camps, stadiums, clubs and international competitions.",
    fun_fact: "Kenya is one of the most successful distance-running nations in Olympic history.",
    subjects: ["Sports & Recreation", "Biology"],
    interests: ["Sport & fitness"],
  },
  "sports coach": {
    skills: ["Leadership", "Teaching & mentoring", "Planning", "Communication", "Physical fitness"],
    education_level: "Coaching certification plus studies in Sports Science or Physical Education.",
    work_environment: "Schools, clubs, academies and national teams.",
    fun_fact: "Coaches design training loads using sports science, not just experience.",
    subjects: ["Sports & Recreation", "Biology", "Home Science"],
    interests: ["Sport & fitness", "Teaching & mentoring"],
  },
};

export function careerDetail(name: string): CareerDetail | undefined {
  return DETAILS[name.trim().toLowerCase()];
}
