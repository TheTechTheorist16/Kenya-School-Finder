import { t as splitSubjects } from "./format-RvOB5-fl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/careers-BZRFhyg9.js
var CAREER_INTERESTS = [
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
	"Teaching & mentoring"
];
var CAREER_SKILLS = [
	"Problem solving",
	"Maths & numbers",
	"Practical hands-on work",
	"Communication",
	"Creativity",
	"Leadership",
	"Attention to detail",
	"Teamwork",
	"Physical fitness",
	"Research"
];
var DETAILS = {
	nurse: {
		skills: [
			"Patient care",
			"Attention to detail",
			"Communication",
			"Calm under pressure",
			"Teamwork"
		],
		education_level: "Diploma or Bachelor of Science in Nursing, then registration with the Nursing Council of Kenya.",
		work_environment: "Hospitals, health centres and community clinics, often on shift rotations.",
		fun_fact: "Nursing is one of the largest health workforces in Kenya, serving in every county.",
		subjects: [
			"Biology",
			"Chemistry",
			"Mathematics",
			"English"
		],
		interests: [
			"Helping people",
			"Health & medicine",
			"Teaching & mentoring"
		]
	},
	"medical doctor": {
		skills: [
			"Diagnostic thinking",
			"Problem solving",
			"Communication",
			"Resilience",
			"Ethics"
		],
		education_level: "Bachelor of Medicine and Bachelor of Surgery (MBChB), internship, then optional specialisation.",
		work_environment: "Hospitals, clinics and research or teaching hospitals.",
		fun_fact: "Doctors in Kenya complete a one-year supervised internship before full licensing.",
		subjects: [
			"Biology",
			"Chemistry",
			"Mathematics",
			"Physics"
		],
		interests: ["Helping people", "Health & medicine"]
	},
	pharmacist: {
		skills: [
			"Attention to detail",
			"Chemistry knowledge",
			"Record keeping",
			"Communication"
		],
		education_level: "Bachelor of Pharmacy, then registration with the Pharmacy and Poisons Board.",
		work_environment: "Hospital pharmacies, retail chemists, and pharmaceutical manufacturing.",
		fun_fact: "Pharmacists check for drug interactions that prescribers may miss.",
		subjects: [
			"Chemistry",
			"Biology",
			"Mathematics"
		],
		interests: ["Health & medicine", "Helping people"]
	},
	"clinical officer": {
		skills: [
			"Clinical assessment",
			"Decision making",
			"Communication",
			"Teamwork"
		],
		education_level: "Diploma or Bachelor in Clinical Medicine and Surgery, then council registration.",
		work_environment: "Sub-county hospitals, dispensaries and outreach clinics.",
		fun_fact: "Clinical officers run the majority of primary health facilities across Kenya.",
		subjects: [
			"Biology",
			"Chemistry",
			"Mathematics"
		],
		interests: ["Helping people", "Health & medicine"]
	},
	"veterinary doctor": {
		skills: [
			"Animal handling",
			"Diagnostic thinking",
			"Practical hands-on work",
			"Patience"
		],
		education_level: "Bachelor of Veterinary Medicine, then registration with the Kenya Veterinary Board.",
		work_environment: "Farms, veterinary clinics, wildlife services and livestock field work.",
		fun_fact: "Kenyan vets work with everything from dairy cattle to wildlife in national parks.",
		subjects: [
			"Biology",
			"Chemistry",
			"Agriculture"
		],
		interests: ["Nature & animals", "Health & medicine"]
	},
	"laboratory technologist": {
		skills: [
			"Attention to detail",
			"Lab technique",
			"Data recording",
			"Research"
		],
		education_level: "Diploma or degree in Medical Laboratory Sciences, then council registration.",
		work_environment: "Hospital, public health and research laboratories.",
		fun_fact: "Most medical diagnoses depend on a laboratory result before treatment starts.",
		subjects: [
			"Biology",
			"Chemistry",
			"Mathematics"
		],
		interests: ["Health & medicine", "Technology & computers"]
	},
	"software engineer": {
		skills: [
			"Problem solving",
			"Logical thinking",
			"Maths & numbers",
			"Teamwork",
			"Continuous learning"
		],
		education_level: "Diploma or degree in Computer Science, Software Engineering or IT; strong self-taught portfolios also count.",
		work_environment: "Tech companies, banks, startups and remote or hybrid teams.",
		fun_fact: "Nairobi's tech scene is often called the Silicon Savannah.",
		subjects: [
			"Computer Studies",
			"Mathematics",
			"Physics"
		],
		interests: ["Technology & computers", "Problem solving"]
	},
	"agricultural officer": {
		skills: [
			"Field assessment",
			"Communication",
			"Record keeping",
			"Practical hands-on work"
		],
		education_level: "Diploma or degree in Agriculture, Agribusiness or Agricultural Extension.",
		work_environment: "Farms, county agriculture offices and agribusiness firms.",
		fun_fact: "Agriculture remains one of the biggest employers in Kenya.",
		subjects: [
			"Agriculture",
			"Biology",
			"Chemistry"
		],
		interests: ["Nature & animals", "Business & money"]
	},
	nutritionist: {
		skills: [
			"Communication",
			"Analysis",
			"Counselling",
			"Attention to detail"
		],
		education_level: "Diploma or degree in Food, Nutrition and Dietetics, then registration.",
		work_environment: "Hospitals, schools, NGOs and public health programmes.",
		fun_fact: "Nutritionists shape school feeding programmes that reach millions of learners.",
		subjects: [
			"Home Science",
			"Biology",
			"Chemistry"
		],
		interests: ["Health & medicine", "Helping people"]
	},
	"civil engineer": {
		skills: [
			"Maths & numbers",
			"Design thinking",
			"Project management",
			"Attention to detail"
		],
		education_level: "Degree in Civil Engineering, then registration with the Engineers Board of Kenya.",
		work_environment: "Construction sites, design offices and infrastructure projects.",
		fun_fact: "Civil engineers design roads, bridges, dams and water systems.",
		subjects: [
			"Building & Construction",
			"Physics",
			"Advanced Mathematics",
			"Mathematics"
		],
		interests: ["Building & machines", "Technology & computers"]
	},
	"electrical engineer": {
		skills: [
			"Maths & numbers",
			"Circuit analysis",
			"Practical hands-on work",
			"Safety awareness"
		],
		education_level: "Diploma or degree in Electrical & Electronic Engineering, then board registration.",
		work_environment: "Power utilities, factories, telecoms and installation sites.",
		fun_fact: "Most of Kenya's electricity comes from renewable sources such as geothermal.",
		subjects: [
			"Electricity",
			"Physics",
			"Advanced Mathematics",
			"Mathematics"
		],
		interests: ["Building & machines", "Technology & computers"]
	},
	"mechanical engineer": {
		skills: [
			"Maths & numbers",
			"Mechanical reasoning",
			"Practical hands-on work",
			"Problem solving"
		],
		education_level: "Diploma or degree in Mechanical Engineering, then board registration.",
		work_environment: "Manufacturing plants, workshops, energy and transport industries.",
		fun_fact: "Mechanical engineers work on everything from engines to wind turbines.",
		subjects: [
			"Power Mechanics",
			"Physics",
			"Advanced Mathematics",
			"Mathematics"
		],
		interests: ["Building & machines", "Travel & transport"]
	},
	architect: {
		skills: [
			"Creativity",
			"Spatial reasoning",
			"Drawing & modelling",
			"Attention to detail"
		],
		education_level: "Bachelor of Architecture (usually 5–6 years), then registration with BORAQS.",
		work_environment: "Design studios, construction sites and client meetings.",
		fun_fact: "Architects balance beauty, safety and cost in every single drawing.",
		subjects: [
			"Building & Construction",
			"Physics",
			"Advanced Mathematics",
			"Fine Arts"
		],
		interests: ["Building & machines", "Art & performance"]
	},
	pilot: {
		skills: [
			"Attention to detail",
			"Calm under pressure",
			"Communication",
			"Maths & numbers"
		],
		education_level: "Commercial Pilot Licence training at a KCAA-approved flight school, plus flying hours.",
		work_environment: "Commercial airlines, charter operators and cargo flights.",
		fun_fact: "Pilots must pass regular medical and simulator checks throughout their careers.",
		subjects: [
			"Aviation",
			"Physics",
			"Mathematics",
			"Geography"
		],
		interests: ["Travel & transport", "Technology & computers"]
	},
	"marine officer": {
		skills: [
			"Navigation",
			"Teamwork",
			"Safety awareness",
			"Physical fitness"
		],
		education_level: "Maritime studies at a recognised maritime academy plus certified sea time.",
		work_environment: "Ships, ports, fisheries and coastal operations.",
		fun_fact: "Kenya's blue economy spans shipping, fisheries and coastal tourism.",
		subjects: [
			"Marine & Fisheries",
			"Physics",
			"Geography"
		],
		interests: ["Travel & transport", "Nature & animals"]
	},
	"media technician": {
		skills: [
			"Practical hands-on work",
			"Creativity",
			"Attention to detail",
			"Teamwork"
		],
		education_level: "Certificate, diploma or degree in Media Technology, Film or Broadcast Production.",
		work_environment: "Studios, outside broadcast vans, live events and production houses.",
		fun_fact: "Live broadcasts depend on technicians who never appear on camera.",
		subjects: [
			"Media Technology",
			"Computer Studies",
			"Physics"
		],
		interests: ["Art & performance", "Technology & computers"]
	},
	lawyer: {
		skills: [
			"Research",
			"Argument & reasoning",
			"Communication",
			"Writing",
			"Ethics"
		],
		education_level: "Bachelor of Laws (LLB), Kenya School of Law diploma, then admission to the Bar.",
		work_environment: "Law firms, courts, corporate legal departments and public service.",
		fun_fact: "Advocates in Kenya must be admitted to the Roll before appearing in court.",
		subjects: [
			"History & Citizenship",
			"Business Studies",
			"Literature in English",
			"English"
		],
		interests: ["Law & society", "Writing & languages"]
	},
	accountant: {
		skills: [
			"Maths & numbers",
			"Attention to detail",
			"Integrity",
			"Analysis"
		],
		education_level: "CPA qualification and/or a degree in Accounting, Finance or Commerce.",
		work_environment: "Audit firms, companies, county governments and self-employment.",
		fun_fact: "CPA is one of the most widely held professional qualifications in Kenya.",
		subjects: ["Business Studies", "Mathematics"],
		interests: ["Business & money", "Law & society"]
	},
	"business manager": {
		skills: [
			"Leadership",
			"Communication",
			"Planning",
			"Maths & numbers",
			"Teamwork"
		],
		education_level: "Diploma or degree in Business Management, Commerce or Entrepreneurship.",
		work_environment: "Offices, retail chains, SMEs and family businesses.",
		fun_fact: "Small and medium businesses create the majority of new jobs in Kenya.",
		subjects: [
			"Business Studies",
			"Mathematics",
			"Geography"
		],
		interests: ["Business & money", "Leadership"]
	},
	diplomat: {
		skills: [
			"Communication",
			"Cultural awareness",
			"Negotiation",
			"Research",
			"Languages"
		],
		education_level: "Degree in International Relations, Political Science or Law, plus foreign service training.",
		work_environment: "Ministries, embassies and international organisations, often abroad.",
		fun_fact: "Nairobi hosts one of only four UN headquarters worldwide.",
		subjects: [
			"History & Citizenship",
			"Geography",
			"English",
			"Kiswahili"
		],
		interests: [
			"Law & society",
			"Travel & transport",
			"Writing & languages"
		]
	},
	journalist: {
		skills: [
			"Writing",
			"Research",
			"Communication",
			"Curiosity",
			"Deadline discipline"
		],
		education_level: "Diploma or degree in Journalism, Mass Communication or Media Studies.",
		work_environment: "Newsrooms, field assignments, radio, TV and digital media.",
		fun_fact: "Many Kenyan journalists report in both English and Kiswahili daily.",
		subjects: [
			"Literature in English",
			"Fasihi ya Kiswahili",
			"English",
			"Kiswahili"
		],
		interests: ["Writing & languages", "Law & society"]
	},
	translator: {
		skills: [
			"Languages",
			"Attention to detail",
			"Writing",
			"Cultural awareness"
		],
		education_level: "Degree in Languages, Linguistics or Translation, plus proven language proficiency.",
		work_environment: "Publishing, government, conferences, courts and freelance work.",
		fun_fact: "Kenya has more than 40 indigenous languages, creating steady translation demand.",
		subjects: [
			"Kiswahili",
			"English",
			"French",
			"German",
			"Arabic",
			"Indigenous Languages"
		],
		interests: ["Writing & languages", "Travel & transport"]
	},
	"language teacher": {
		skills: [
			"Communication",
			"Patience",
			"Planning",
			"Teaching & mentoring",
			"Creativity"
		],
		education_level: "Bachelor of Education (Arts) or a degree plus PGDE, then TSC registration.",
		work_environment: "Primary, junior and senior schools, plus colleges and tuition centres.",
		fun_fact: "Language teachers are among the most in-demand teaching subjects nationally.",
		subjects: [
			"Literature in English",
			"Fasihi ya Kiswahili",
			"English",
			"Kiswahili"
		],
		interests: ["Teaching & mentoring", "Writing & languages"]
	},
	musician: {
		skills: [
			"Creativity",
			"Practice discipline",
			"Performance",
			"Teamwork",
			"Listening"
		],
		education_level: "Music school, conservatoire training or a degree in Music; many learn through mentorship.",
		work_environment: "Studios, stages, churches, schools and touring.",
		fun_fact: "Kenyan music genres such as Benga and Gengetone have global listeners.",
		subjects: ["Music & Dance", "Literature in English"],
		interests: ["Art & performance"]
	},
	actor: {
		skills: [
			"Performance",
			"Creativity",
			"Memory",
			"Communication",
			"Resilience"
		],
		education_level: "Theatre arts training, film school or a degree in Performing Arts.",
		work_environment: "Theatres, film sets, television and streaming productions.",
		fun_fact: "Kenyan films and series are increasingly picked up by global streaming platforms.",
		subjects: [
			"Theatre & Film",
			"Literature in English",
			"Music & Dance"
		],
		interests: ["Art & performance"]
	},
	"graphic designer": {
		skills: [
			"Creativity",
			"Design software",
			"Attention to detail",
			"Communication"
		],
		education_level: "Certificate, diploma or degree in Graphic Design, Fine Art or Digital Media.",
		work_environment: "Agencies, in-house brand teams and freelance studios.",
		fun_fact: "Strong portfolios often matter more than certificates in design hiring.",
		subjects: ["Fine Arts", "Computer Studies"],
		interests: ["Art & performance", "Technology & computers"]
	},
	"professional athlete": {
		skills: [
			"Physical fitness",
			"Discipline",
			"Teamwork",
			"Resilience",
			"Goal setting"
		],
		education_level: "Talent development through school and club systems; sports science studies help.",
		work_environment: "Training camps, stadiums, clubs and international competitions.",
		fun_fact: "Kenya is one of the most successful distance-running nations in Olympic history.",
		subjects: ["Sports & Recreation", "Biology"],
		interests: ["Sport & fitness"]
	},
	"sports coach": {
		skills: [
			"Leadership",
			"Teaching & mentoring",
			"Planning",
			"Communication",
			"Physical fitness"
		],
		education_level: "Coaching certification plus studies in Sports Science or Physical Education.",
		work_environment: "Schools, clubs, academies and national teams.",
		fun_fact: "Coaches design training loads using sports science, not just experience.",
		subjects: [
			"Sports & Recreation",
			"Biology",
			"Home Science"
		],
		interests: ["Sport & fitness", "Teaching & mentoring"]
	}
};
function careerDetail(name) {
	return DETAILS[name.trim().toLowerCase()];
}
/**
* Seed career records mirroring the API's Career table (same ids, fields and
* source metadata). The upstream /careers endpoint is intermittently empty, so
* this seed is used as a fallback — the API response always wins when present.
*/
var CAREERS_SEED = [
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
var FALLBACK = {
	skills: [],
	subjects: [],
	interests: []
};
/** API record is the source of truth; local reference data only fills blanks. */
function enrich(career) {
	const detail = careerDetail(career.name) ?? FALLBACK;
	return {
		...career,
		skills: detail.skills,
		education_level: career.education_level ?? detail.education_level ?? null,
		work_environment: career.work_environment ?? detail.work_environment ?? null,
		fun_fact: career.fun_fact ?? detail.fun_fact ?? null,
		subjects: detail.subjects,
		interests: detail.interests
	};
}
function parseAliases(aliases) {
	if (!aliases) return [];
	try {
		const parsed = JSON.parse(aliases);
		return Array.isArray(parsed) ? parsed.map(String) : [];
	} catch {
		return [];
	}
}
function matchesQuery(career, query) {
	const q = query.trim().toLowerCase();
	if (!q) return true;
	return [
		career.name,
		career.category,
		career.pathway ?? "",
		career.track ?? "",
		career.description ?? "",
		...career.subjects,
		...career.skills,
		...parseAliases(career.aliases)
	].join(" ").toLowerCase().includes(q);
}
function norm(value) {
	return (value ?? "").trim().toLowerCase();
}
/**
* Guidance-only scoring. Nothing here decides eligibility — it simply surfaces
* careers that overlap with what the student already chose or enjoys.
*/
function recommendCareers(careers, input) {
	const subjects = splitSubjects(input.combinationName).map(norm);
	return careers.map((career) => {
		const reasons = [];
		let score = 0;
		if (input.pathway && norm(career.pathway) === norm(input.pathway)) {
			score += 30;
			reasons.push(`Sits in your selected ${career.pathway} pathway.`);
		}
		if (input.track && norm(career.track) === norm(input.track)) {
			score += 25;
			reasons.push(`Commonly follows the ${career.track} track you picked.`);
		}
		const subjectHits = career.subjects.filter((subject) => subjects.some((s) => s.includes(norm(subject)) || norm(subject).includes(s)));
		if (subjectHits.length > 0) {
			score += subjectHits.length * 15;
			reasons.push(`Recommended because your selected combination includes ${subjectHits.join(" and ")}.`);
		}
		const interestHits = career.interests.filter((i) => input.interests.includes(i));
		if (interestHits.length > 0) {
			score += interestHits.length * 12;
			reasons.push(`Matches your interest in ${interestHits.join(" and ").toLowerCase()}.`);
		}
		const skillHits = career.skills.filter((s) => input.skills.includes(s));
		if (skillHits.length > 0) {
			score += skillHits.length * 10;
			reasons.push(`Uses skills you enjoy: ${skillHits.join(", ").toLowerCase()}.`);
		}
		return {
			career,
			score,
			reasons
		};
	}).filter((r) => r.score > 0).sort((a, b) => b.score - a.score || a.career.name.localeCompare(b.career.name));
}
/** API rows win; the local seed only fills in when the API returns nothing. */
function resolveCareers(apiCareers) {
	return (apiCareers && apiCareers.length > 0 ? apiCareers : CAREERS_SEED).map(enrich);
}
function resolveCareer(id, apiCareer) {
	if (apiCareer) return enrich(apiCareer);
	const seeded = CAREERS_SEED.find((c) => String(c.id) === String(id));
	return seeded ? enrich(seeded) : null;
}
//#endregion
export { resolveCareer as a, recommendCareers as i, CAREER_SKILLS as n, resolveCareers as o, matchesQuery as r, CAREER_INTERESTS as t };
