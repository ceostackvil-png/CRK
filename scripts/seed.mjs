import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const prisma = new PrismaClient();

const PRACTICE_AREAS = [
  {
    code: '01',
    slug: 'civil-law',
    titleEn: 'Civil Law',
    titleTe: 'సివిల్ చట్టం (పౌర న్యాయశాస్త్రం)',
    summaryEn: 'Suits for declaration, injunctions, recovery, partition, and appellate proceedings under the Code of Civil Procedure, 1908.',
    summaryTe: 'సివిల్ ప్రొసీజర్ కోడ్, 1908 ప్రకారం డిక్లరేషన్, నిషేధాజ్ఞలు, రికవరీ, ఆస్తి విభజన దావాలు మరియు అప్పీలు ప్రక్రియలు.',
    descriptionEn: 'Representation before civil courts in Vijayawada and appellate forums in Andhra Pradesh concerning declaratory reliefs, specific performance, permanent and temporary injunctions, money recovery, partition suits, and execution proceedings under the Code of Civil Procedure, 1908.',
    descriptionTe: 'విజయవాడలోని సివిల్ కోర్టులు మరియు ఆంధ్రప్రదేశ్ అప్పీలేట్ ఫోరమ్‌లలో డిక్లరేటరీ రిలీఫ్‌లు, స్పెసిఫిక్ పెర్ఫార్మెన్స్, శాశ్వత మరియు తాత్కాలిక నిషేధాజ్ఞలు, రుణ వసూలు, ఆస్తి విభజన దావాలు మరియు అమలు ప్రక్రియలపై ప్రాతినిధ్యం.',
    imageUrl: '/images/chamber-desk.jpg',
    isVerifiedPractice: true,
    publicationStatus: 'APPROVED',
  },
  {
    code: '02',
    slug: 'criminal-law',
    titleEn: 'Criminal Law',
    titleTe: 'క్రిమినల్ చట్టం (నేర న్యాయశాస్త్రం)',
    summaryEn: 'Bail proceedings, trial defence, quash petitions, and criminal appeals under the Bharatiya Nagarik Suraksha Sanhita and Bharatiya Nyaya Sanhita.',
    summaryTe: 'భారతీయ నాగరిక్ సురక్ష సంహిత మరియు భారతీయ న్యాయ సంహిత కింద బెయిల్, విచారణ రక్షణ, క్వాష్ పిటిషన్లు మరియు క్రిమినల్ అప్పీళ్లు.',
    descriptionEn: 'Procedural defence, regular and anticipatory bail applications, trial representation, revision petitions, and appellate advocacy before Magistrate Courts, Sessions Courts, and the High Court of Andhra Pradesh under applicable statutory frameworks.',
    descriptionTe: 'మేజిస్ట్రేట్ కోర్టులు, సెషన్స్ కోర్టులు మరియు ఆంధ్రప్రదేశ్ హైకోర్టు ఎదుట రెగ్యులర్ మరియు ముందస్తు బెయిల్ దరఖాస్తులు, విచారణ వాదనలు, రివిజన్ పిటిషన్లు మరియు అప్పీలేట్ ప్రాతినిధ్యం.',
    imageUrl: '/images/chamber-courtyard.jpg',
    isVerifiedPractice: true,
    publicationStatus: 'APPROVED',
  },
  {
    code: '03',
    slug: 'family-and-matrimonial-law',
    titleEn: 'Family and Matrimonial Law',
    titleTe: 'కుటుంబ మరియు వైవాహిక చట్టం',
    summaryEn: 'Matrimonial proceedings, maintenance, child custody, guardianship, and succession matters before Family Courts.',
    summaryTe: 'కుటుంబ న్యాయస్థానాల ఎదుట వైవాహిక ప్రక్రియలు, భరణం, పిల్లల సంరక్షణ మరియు వారసత్వ విషయాలు.',
    descriptionEn: 'Confidential handling of statutory matrimonial proceedings, maintenance applications, custody and guardianship petitions, restitution proceedings, and succession certificates before Family Courts and Civil Courts.',
    descriptionTe: 'కుటుంబ మరియు సివిల్ కోర్టులలో చట్టబద్ధమైన వైవాహిక ప్రక్రియలు, భరణం దరఖాస్తులు, పిల్లల సంరక్షణ మరియు వారసత్వ ధృవపత్రాల వ్యవహారాల గోప్యమైన నిర్వహణ.',
    imageUrl: '/images/chamber-conference.jpg',
    isVerifiedPractice: true,
    publicationStatus: 'APPROVED',
  },
  {
    code: '04',
    slug: 'corporate-and-commercial-law',
    titleEn: 'Corporate and Commercial Law',
    titleTe: 'కార్పొరేట్ మరియు వాణిజ్య చట్టం',
    summaryEn: 'Commercial disputes, governance advisory, and statutory compliance under the Companies Act and Commercial Courts Act.',
    summaryTe: 'కంపెనీల చట్టం మరియు వాణిజ్య కోర్టుల చట్టం కింద వాణిజ్య వివాదాలు మరియు నియంత్రణ సలహాలు.',
    descriptionEn: 'Configurable draft scope covering commercial suits, shareholder disputes, corporate governance documentation, and statutory compliance under Indian corporate legislation.',
    descriptionTe: 'భారతీయ కార్పొరేట్ చట్టాల ప్రకారం వాణిజ్య దావాలు, వాటాదారుల వివాదాలు మరియు నియంత్రణ పత్రాల నిర్వహణ.',
    imageUrl: '/images/chamber-courtyard.jpg',
    isVerifiedPractice: false,
    publicationStatus: 'DRAFT',
  },
  {
    code: '05',
    slug: 'property-and-real-estate-law',
    titleEn: 'Property and Real Estate Law',
    titleTe: 'ఆస్తి మరియు రియల్ ఎస్టేట్ చట్టం',
    summaryEn: 'Title scrutiny, registration compliance, tenancy disputes, and land litigation across Vijayawada and Andhra Pradesh.',
    summaryTe: 'విజయవాడ మరియు ఆంధ్రప్రదేశ్ అంతటా ఆస్తి హక్కు పరిశీలన, రిజిస్ట్రేషన్ మరియు భూ వివాదాలు.',
    descriptionEn: 'Examination of title deeds, encumbrance records, statutory registration requirements, partition and possession disputes, and proceedings under the Transfer of Property Act, 1882 and Andhra Pradesh land statutes.',
    descriptionTe: 'ఆస్తి పత్రాల పరిశీలన, ఈసీ రికార్డులు, రిజిస్ట్రేషన్ నిబంధనలు, ఆస్తి స్వాధీన వివాదాలు మరియు ఆంధ్రప్రదేశ్ భూ చట్టాల ప్రకారం ప్రక్రియలు.',
    imageUrl: '/images/chamber-hero.jpg',
    isVerifiedPractice: true,
    publicationStatus: 'APPROVED',
  },
  {
    code: '06',
    slug: 'constitutional-law',
    titleEn: 'Constitutional Law',
    titleTe: 'రాజ్యాంగ చట్టం',
    summaryEn: 'Writ jurisdiction under Article 226 before the High Court of Andhra Pradesh concerning administrative and fundamental rights.',
    summaryTe: 'ఆంధ్రప్రదేశ్ హైకోర్టులో అధికరణం 226 ప్రకారం రిట్ పిటిషన్లు మరియు పరిపాలనా న్యాయ సమీక్ష.',
    descriptionEn: 'Writ petitions under Article 226 of the Constitution of India before the High Court of Andhra Pradesh at Amaravati addressing administrative action, statutory compliance, and public law remedies.',
    descriptionTe: 'అమరావతిలోని ఆంధ్రప్రదేశ్ హైకోర్టులో భారత రాజ్యాంగంలోని అధికరణం 226 కింద పరిపాలనా చర్యలు మరియు చట్టపరమైన హక్కులపై రిట్ పిటిషన్లు.',
    imageUrl: '/images/chamber-desk.jpg',
    isVerifiedPractice: true,
    publicationStatus: 'APPROVED',
  },
  {
    code: '07',
    slug: 'consumer-law',
    titleEn: 'Consumer Law',
    titleTe: 'వినియోగదారుల చట్టం',
    summaryEn: 'Complaints and appeals before District and State Consumer Disputes Redressal Commissions under the Consumer Protection Act, 2019.',
    summaryTe: 'వినియోగదారుల రక్షణ చట్టం, 2019 ప్రకారం జిల్లా మరియు రాష్ట్ర వినియోగదారుల కమిషన్లలో ఫిర్యాదులు.',
    descriptionEn: 'Configurable draft scope covering consumer complaints regarding deficiency in service, defective goods, and appellate proceedings under the Consumer Protection Act, 2019.',
    descriptionTe: 'సేవా లోపాలు, నాణ్యత లేని వస్తువులు మరియు వినియోగదారుల రక్షణ చట్టం, 2019 కింద అప్పీలు ప్రక్రియలు.',
    imageUrl: '/images/chamber-conference.jpg',
    isVerifiedPractice: false,
    publicationStatus: 'DRAFT',
  },
  {
    code: '08',
    slug: 'banking-and-financial-law',
    titleEn: 'Banking and Financial Law',
    titleTe: 'బ్యాంకింగ్ మరియు ఆర్థిక చట్టం',
    summaryEn: 'Proceedings under the Negotiable Instruments Act, SARFAESI Act, and debt recovery forums.',
    summaryTe: 'నెగోషియబుల్ ఇన్‌స్ట్రుమెంట్స్ చట్టం, సర్ఫేసీ చట్టం మరియు రుణ రికవరీ ప్రక్రియలు.',
    descriptionEn: 'Configurable draft scope covering proceedings under Section 138 of the Negotiable Instruments Act, 1881, SARFAESI matters, and financial recovery litigation.',
    descriptionTe: 'సెక్షన్ 138 ఎన్.ఐ. యాక్ట్ కేసులు, సర్ఫేసీ అంశాలు మరియు ఆర్థిక రికవరీ ప్రక్రియలు.',
    imageUrl: '/images/chamber-courtyard.jpg',
    isVerifiedPractice: false,
    publicationStatus: 'DRAFT',
  },
  {
    code: '09',
    slug: 'cyber-law',
    titleEn: 'Cyber Law',
    titleTe: 'సైబర్ చట్టం',
    summaryEn: 'Electronic evidence, Information Technology Act proceedings, and digital compliance.',
    summaryTe: 'ఎలక్ట్రానిక్ సాక్ష్యాలు, సమాచార సాంకేతిక చట్టం ప్రక్రియలు మరియు డిజిటల్ నిబంధనలు.',
    descriptionEn: 'Configurable draft scope covering statutory offences under the Information Technology Act, 2000, electronic records under the Bharatiya Sakshya Adhiniyam, 2023, and digital reporting procedures.',
    descriptionTe: 'సమాచార సాంకేతిక చట్టం, 2000 మరియు భారతీయ సాక్ష్య అధినియం, 2023 ప్రకారం ఎలక్ట్రానిక్ సాక్ష్యాల ప్రక్రియలు.',
    imageUrl: '/images/chamber-hero.jpg',
    isVerifiedPractice: false,
    publicationStatus: 'DRAFT',
  },
  {
    code: '10',
    slug: 'labour-and-employment-law',
    titleEn: 'Labour and Employment Law',
    titleTe: 'కార్మిక మరియు ఉపాధి చట్టం',
    summaryEn: 'Service matters, industrial disputes, and statutory employment compliance.',
    summaryTe: 'ఉద్యోగ సేవా వివాదాలు, పారిశ్రామిక వివాదాలు మరియు కార్మిక చట్టాల నియమావళి.',
    descriptionEn: 'Configurable draft scope covering employment contracts, industrial dispute adjudication, and statutory benefits proceedings.',
    descriptionTe: 'ఉద్యోగ ఒప్పందాలు, పారిశ్రామిక వివాదాల పరిష్కారం మరియు చట్టబద్ధమైన కార్మిక ప్రయోజనాల ప్రక్రియలు.',
    imageUrl: '/images/chamber-desk.jpg',
    isVerifiedPractice: false,
    publicationStatus: 'DRAFT',
  },
  {
    code: '11',
    slug: 'arbitration-and-dispute-resolution',
    titleEn: 'Arbitration and Dispute Resolution',
    titleTe: 'మధ్యవర్తిత్వం మరియు వివాద పరిష్కారం',
    summaryEn: 'Domestic arbitration, Section 9/11/34 petitions, and institutional or court-annexed mediation.',
    summaryTe: 'ఆర్బిట్రేషన్ చట్టం ప్రకారం సెక్షన్ 9/11/34 పిటిషన్లు మరియు మధ్యవర్తిత్వ ప్రక్రియలు.',
    descriptionEn: 'Representation in domestic arbitral proceedings, interim applications under Section 9, appointment petitions, and award challenge proceedings under the Arbitration and Conciliation Act, 1996, alongside mediation.',
    descriptionTe: 'ఆర్బిట్రేషన్ మరియు కన్సిలియేషన్ చట్టం, 1996 ప్రకారం మధ్యవర్తిత్వ ప్రక్రియలు, సెక్షన్ 9 మధ్యంతర దరఖాస్తులు మరియు అభ్యంతర పిటిషన్లు.',
    imageUrl: '/images/chamber-conference.jpg',
    isVerifiedPractice: true,
    publicationStatus: 'APPROVED',
  },
  {
    code: '12',
    slug: 'intellectual-property-law',
    titleEn: 'Intellectual Property Law',
    titleTe: 'మేధో సంపత్తి చట్టం',
    summaryEn: 'Trademarks, copyrights, and passing-off or infringement litigation.',
    summaryTe: 'ట్రేడ్‌మార్క్‌లు, కాపీరైట్‌లు మరియు హక్కుల ఉల్లంఘన కేసులు.',
    descriptionEn: 'Configurable draft scope covering trademark, copyright, and statutory intellectual property protection and enforcement.',
    descriptionTe: 'ట్రేడ్‌మార్క్, కాపీరైట్ మరియు మేధో సంపత్తి హక్కుల రక్షణ ప్రక్రియలు.',
    imageUrl: '/images/chamber-courtyard.jpg',
    isVerifiedPractice: false,
    publicationStatus: 'DRAFT',
  },
  {
    code: '13',
    slug: 'contract-law',
    titleEn: 'Contract Law',
    titleTe: 'ఒప్పందాల చట్టం',
    summaryEn: 'Contract drafting, breach remedies, and enforcement under the Indian Contract Act, 1872.',
    summaryTe: 'భారతీయ ఒప్పందాల చట్టం, 1872 ప్రకారం ఒప్పందాల రూపకల్పన మరియు అమలు.',
    descriptionEn: 'Configurable draft scope covering contractual obligations, notices, indemnity, and breach claims under the Indian Contract Act, 1872.',
    descriptionTe: 'భారతీయ ఒప్పందాల చట్టం, 1872 కింద ఒప్పంద బాధ్యతలు మరియు ఉల్లంఘన వివాదాలు.',
    imageUrl: '/images/chamber-desk.jpg',
    isVerifiedPractice: false,
    publicationStatus: 'DRAFT',
  },
  {
    code: '14',
    slug: 'taxation-law',
    titleEn: 'Taxation Law',
    titleTe: 'పన్నుల చట్టం',
    summaryEn: 'Direct and indirect tax proceedings, statutory appeals, and writ remedies.',
    summaryTe: 'ప్రత్యక్ష మరియు పరోక్ష పన్నుల ప్రక్రియలు మరియు చట్టపరమైన అప్పీళ్లు.',
    descriptionEn: 'Configurable draft scope covering statutory tax assessments, GST appellate proceedings, and writ remedies in taxation matters.',
    descriptionTe: 'పన్ను మదింపులు, జిఎస్‌టి అప్పీలు ప్రక్రియలు మరియు సంబంధిత రిట్ పరిష్కారాలు.',
    imageUrl: '/images/chamber-hero.jpg',
    isVerifiedPractice: false,
    publicationStatus: 'DRAFT',
  },
];

const ARTICLE_TEMPLATES = [
  {
    slug: 'civil-court-process-andhra-pradesh',
    category: 'Civil Procedure',
    titleEn: 'Understanding the Civil Court Process in Andhra Pradesh',
    titleTe: 'ఆంధ్రప్రదేశ్‌లో సివిల్ కోర్టు ప్రక్రియను అర్థం చేసుకోవడం',
    excerptEn: 'An educational overview of civil suit institution, pleadings, framing of issues, evidence, and decree execution under the Code of Civil Procedure, 1908.',
    excerptTe: 'సివిల్ ప్రొసీజర్ కోడ్, 1908 ప్రకారం సివిల్ దావా దాఖలు, వాదనలు, సాక్ష్యాల నమోదు మరియు డిక్రీ అమలుపై విద్యాపరమైన అవలోకనం.',
    refs: ['Code of Civil Procedure, 1908', 'Andhra Pradesh Civil Courts Act, 1972'],
  },
  {
    slug: 'check-case-status-ecourts',
    category: 'Judicial Portals',
    titleEn: 'How to Check Case Status Through eCourts Services',
    titleTe: 'ఈ-కోర్ట్స్ సేవల ద్వారా కేసు స్థితిని ఎలా తనిఖీ చేయాలి',
    excerptEn: 'Step-by-step procedural guide to verifying CNR numbers, daily orders, and cause lists on official eCourts portals.',
    excerptTe: 'అధికారిక ఈ-కోర్ట్స్ పోర్టల్‌లో సిఎన్ఆర్ సంఖ్య, రోజువారీ ఉత్తర్వులు మరియు విచారణ జాబితాలను తనిఖీ చేసే విధానం.',
    refs: ['eCourts Services Official Portal (ecourts.gov.in)'],
  },
  {
    slug: 'property-registration-andhra-pradesh',
    category: 'Property Law',
    titleEn: 'Understanding Property Registration in Andhra Pradesh',
    titleTe: 'ఆంధ్రప్రదేశ్‌లో ఆస్తి రిజిస్ట్రేషన్ విధానాన్ని అర్థం చేసుకోవడం',
    excerptEn: 'Overview of the Registration Act, 1908, stamp duty verification, encumbrance certificates, and IGRS Andhra Pradesh records.',
    excerptTe: 'రిజిస్ట్రేషన్ చట్టం, 1908, స్టాంప్ డ్యూటీ, ఈసీ మరియు ఆంధ్రప్రదేశ్ ఐజిఆర్ఎస్ రికార్డుల అవలోకనం.',
    refs: ['Registration Act, 1908', 'Transfer of Property Act, 1882'],
  },
  {
    slug: 'consumer-protection-laws-india',
    category: 'Consumer Law',
    titleEn: 'Introduction to Consumer Protection Laws in India',
    titleTe: 'భారతదేశంలో వినియోగదారుల రక్షణ చట్టాల పరిచయం',
    excerptEn: 'Statutory rights, pecuniary jurisdiction of District, State, and National Commissions, and limitation rules under the 2019 Act.',
    excerptTe: 'వినియోగదారుల రక్షణ చట్టం, 2019 ప్రకారం కమిషన్ల అధికార పరిధి మరియు చట్టపరమైన హక్కులు.',
    refs: ['Consumer Protection Act, 2019'],
  },
  {
    slug: 'bharatiya-nyaya-sanhita-overview',
    category: 'Criminal Law',
    titleEn: 'Understanding the Bharatiya Nyaya Sanhita (BNS), 2023',
    titleTe: 'భారతీయ న్యాయ సంహిత (BNS), 2023 అవగాహన',
    excerptEn: 'Structural overview of the substantive criminal code that replaced the Indian Penal Code, 1860, effective 1 July 2024.',
    excerptTe: 'భారతీయ శిక్షా స్మృతి స్థానంలో జూలై 1, 2024 నుండి అమలులోకి వచ్చిన భారతీయ న్యాయ సంహిత నిర్మాణ అవలోకనం.',
    refs: ['Bharatiya Nyaya Sanhita, 2023 (Act No. 45 of 2023)'],
  },
  {
    slug: 'bharatiya-nagarik-suraksha-sanhita-overview',
    category: 'Criminal Procedure',
    titleEn: 'Understanding the Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023',
    titleTe: 'భారతీయ నాగరిక్ సురక్ష సంహిత (BNSS), 2023 అవగాహన',
    excerptEn: 'Procedural framework for FIR registration, electronic summons, timelines, bail, and trials replacing the CrPC, 1973.',
    excerptTe: 'సిఆర్‌పిసి, 1973 స్థానంలో ఎఫ్ఐఆర్, ఎలక్ట్రానిక్ సమన్లు, బెయిల్ మరియు విచారణ ప్రక్రియల వివరాలు.',
    refs: ['Bharatiya Nagarik Suraksha Sanhita, 2023 (Act No. 46 of 2023)'],
  },
  {
    slug: 'bharatiya-sakshya-adhiniyam-overview',
    category: 'Law of Evidence',
    titleEn: 'Understanding the Bharatiya Sakshya Adhiniyam (BSA), 2023',
    titleTe: 'భారతీయ సాక్ష్య అధినియం (BSA), 2023 అవగాహన',
    excerptEn: 'Admissibility of oral, documentary, and primary/secondary electronic evidence under the updated Indian evidence statute.',
    excerptTe: 'నవీకరించబడిన భారతీయ సాక్ష్య చట్టం ప్రకారం మౌఖిక, పత్ర మరియు ఎలక్ట్రానిక్ సాక్ష్యాల స్వీకారయోగ్యత.',
    refs: ['Bharatiya Sakshya Adhiniyam, 2023 (Act No. 47 of 2023)'],
  },
  {
    slug: 'how-legal-notices-work-india',
    category: 'Civil Procedure',
    titleEn: 'How Legal Notices Work in India',
    titleTe: 'భారతదేశంలో లీగల్ నోటీసులు ఎలా పనిచేస్తాయి',
    excerptEn: 'Statutory notices under Section 80 CPC, Section 138 NI Act, and contractual dispute notices prior to litigation.',
    excerptTe: 'దావాకు ముందు సిపిసి సెక్షన్ 80, ఎన్.ఐ. చట్టం సెక్షన్ 138 మరియు ఒప్పంద నోటీసుల చట్టపరమైన స్వభావం.',
    refs: ['Code of Civil Procedure, 1908 (Section 80)', 'Negotiable Instruments Act, 1881'],
  },
  {
    slug: 'understanding-arbitration-and-mediation',
    category: 'Dispute Resolution',
    titleEn: 'Understanding Arbitration and Mediation in India',
    titleTe: 'భారతదేశంలో ఆర్బిట్రేషన్ మరియు మధ్యవర్తిత్వం',
    excerptEn: 'Key distinctions between binding arbitration under the 1996 Act and consensual mediation under the Mediation Act, 2023.',
    excerptTe: '1996 ఆర్బిట్రేషన్ చట్టం మరియు 2023 మధ్యవర్తిత్వ చట్టం మధ్య ప్రధాన వ్యత్యాసాలు.',
    refs: ['Arbitration and Conciliation Act, 1996', 'Mediation Act, 2023'],
  },
  {
    slug: 'cybercrime-reporting-procedures',
    category: 'Cyber Law',
    titleEn: 'Understanding Cybercrime Reporting Procedures',
    titleTe: 'సైబర్ నేరాల ఫిర్యాదు ప్రక్రియను అర్థం చేసుకోవడం',
    excerptEn: 'Official channels for reporting cyber incidents through the National Cyber Crime Reporting Portal and preserving digital records.',
    excerptTe: 'జాతీయ సైబర్ క్రైమ్ పోర్టల్ ద్వారా ఫిర్యాదు చేసే విధానం మరియు డిజిటల్ ఆధారాల భద్రత.',
    refs: ['Information Technology Act, 2000', 'cybercrime.gov.in'],
  },
  {
    slug: 'basic-legal-terminology-telugu',
    category: 'Legal Literacy',
    titleEn: 'Basic Legal Terminology Explained in Telugu',
    titleTe: 'తెలుగులో ప్రాథమిక న్యాయ పదజాలం వివరణ',
    excerptEn: 'Bilingual glossary of essential court terms including Plaint, Written Statement, Injunction, Bail, Decree, and Affidavit.',
    excerptTe: 'ప్లయింట్, రిటన్ స్టేట్‌మెంట్, నిషేధాజ్ఞ, బెయిల్, డిక్రీ మరియు అఫిడవిట్ వంటి ముఖ్య న్యాయ పదాల తెలుగు వివరణ.',
    refs: ['Glossary of Indian Judicial Terminology'],
  },
  {
    slug: 'court-hierarchy-andhra-pradesh',
    category: 'Judicial Structure',
    titleEn: 'Understanding the Court Hierarchy in Andhra Pradesh',
    titleTe: 'ఆంధ్రప్రదేశ్‌లో న్యాయస్థానాల శ్రేణిని అర్థం చేసుకోవడం',
    excerptEn: 'Jurisdictional structure from Junior Civil Judge and Magistrate Courts to District Courts, High Court of AP, and Supreme Court.',
    excerptTe: 'జూనియర్ సివిల్ జడ్జి కోర్టుల నుండి జిల్లా కోర్టులు, ఆంధ్రప్రదేశ్ హైకోర్టు మరియు సుప్రీంకోర్టు వరకు న్యాయస్థాన నిర్మాణం.',
    refs: ['Constitution of India (Articles 124–237)', 'Andhra Pradesh Civil Courts Act, 1972'],
  },
  {
    slug: 'access-official-court-judgments',
    category: 'Judicial Portals',
    titleEn: 'How to Access Official Court Judgments',
    titleTe: 'అధికారిక కోర్టు తీర్పులను ఎలా పొందాలి',
    excerptEn: 'Navigating e-SCR (Supreme Court Reports), High Court of Andhra Pradesh judgment archives, and eCourts order search.',
    excerptTe: 'ఇ-ఎస్‌సిఆర్, ఆంధ్రప్రదేశ్ హైకోర్టు తీర్పుల ఆర్కైవ్ మరియు ఈ-కోర్ట్స్ ఉత్తర్వుల శోధన విధానం.',
    refs: ['Supreme Court e-SCR', 'High Court of Andhra Pradesh Portal'],
  },
  {
    slug: 'right-to-information-act-overview',
    category: 'Public Law',
    titleEn: 'Understanding the Right to Information Act, 2005',
    titleTe: 'సమాచార హక్కు చట్టం, 2005 అవగాహన',
    excerptEn: 'Statutory procedure for submitting RTI applications to Public Information Officers, response timelines, and first/second appeals.',
    excerptTe: 'ప్రజా సమాచార అధికారులకు ఆర్‌టిఐ దరఖాస్తులు, గడువు నిబంధనలు మరియు మొదటి/రెండవ అప్పీలు ప్రక్రియ.',
    refs: ['Right to Information Act, 2005'],
  },
  {
    slug: 'contractual-obligations-india',
    category: 'Contract Law',
    titleEn: 'Introduction to Contractual Obligations in India',
    titleTe: 'భారతదేశంలో ఒప్పంద బాధ్యతల పరిచయం',
    excerptEn: 'Essential elements of a valid contract, consideration, capacity, performance, and remedies for breach under the 1872 Act.',
    excerptTe: 'భారతీయ ఒప్పందాల చట్టం, 1872 ప్రకారం చెల్లుబాటు అయ్యే ఒప్పంద లక్షణాలు మరియు ఉల్లంఘన పరిహారాలు.',
    refs: ['Indian Contract Act, 1872'],
  },
];

const OFFICIAL_RESOURCES = [
  {
    slug: 'supreme-court-of-india',
    category: 'COURT',
    titleEn: 'Supreme Court of India',
    titleTe: 'భారత సర్వోన్నత న్యాయస్థానం (సుప్రీం కోర్టు)',
    descriptionEn: 'Official portal of the Supreme Court of India for cause lists, e-SCR judgments, case status, and constitutional notifications.',
    descriptionTe: 'కేసుల జాబితాలు, ఇ-ఎస్‌సిఆర్ తీర్పులు మరియు కేసు స్థితి కోసం భారత సర్వోన్నత న్యాయస్థాన అధికారిక పోర్టల్.',
    externalUrl: 'https://www.sci.gov.in/',
    displayOrder: 1,
  },
  {
    slug: 'high-court-of-andhra-pradesh',
    category: 'COURT',
    titleEn: 'High Court of Andhra Pradesh',
    titleTe: 'ఆంధ్రప్రదేశ్ ఉన్నత న్యాయస్థానం',
    descriptionEn: 'Official website of the High Court of Andhra Pradesh at Amaravati providing case status, daily cause lists, and orders.',
    descriptionTe: 'అమరావతిలోని ఆంధ్రప్రదేశ్ ఉన్నత న్యాయస్థాన అధికారిక పోర్టల్ — కేసు స్థితి, కారణాల జాబితా మరియు ఉత్తర్వులు.',
    externalUrl: 'https://aphc.gov.in/',
    displayOrder: 2,
  },
  {
    slug: 'ecourts-services',
    category: 'JUDGMENT_PORTAL',
    titleEn: 'eCourts Services',
    titleTe: 'ఈ-కోర్ట్స్ సేవలు',
    descriptionEn: 'National judicial data portal for District and Taluka Courts across India, including NTR District & Vijayawada courts.',
    descriptionTe: 'విజయవాడ మరియు ఎన్టీఆర్ జిల్లా కోర్టులతో సహా దేశవ్యాప్తంగా జిల్లా మరియు తాలూకా కోర్టుల కేసు సమాచార పోర్టల్.',
    externalUrl: 'https://services.ecourts.gov.in/',
    displayOrder: 3,
  },
  {
    slug: 'india-code',
    category: 'STATUTE',
    titleEn: 'India Code',
    titleTe: 'ఇండియా కోడ్ (కేంద్ర & రాష్ట్ర చట్టాలు)',
    descriptionEn: 'Digital repository of all Central and State Acts maintained by the Legislative Department, Ministry of Law and Justice.',
    descriptionTe: 'భారత న్యాయ మంత్రిత్వ శాఖ ద్వారా నిర్వహించబడే అన్ని కేంద్ర మరియు రాష్ట్ర చట్టాల అధికారిక డిజిటల్ భాండాగారం.',
    externalUrl: 'https://www.indiacode.nic.in/',
    displayOrder: 4,
  },
  {
    slug: 'nalsa',
    category: 'LEGAL_AID',
    titleEn: 'National Legal Services Authority (NALSA)',
    titleTe: 'జాతీయ న్యాయ సేవా అధికార సంస్థ (NALSA)',
    descriptionEn: 'Statutory body constituted under the Legal Services Authorities Act, 1987 providing free legal aid and Lok Adalat frameworks.',
    descriptionTe: 'ఉచిత న్యాయ సహాయం మరియు లోక్ అదాలత్ సేవల కోసం ఏర్పాటైన జాతీయ న్యాయ సేవా అధికార సంస్థ.',
    externalUrl: 'https://nalsa.gov.in/',
    displayOrder: 5,
  },
  {
    slug: 'apslsa',
    category: 'LEGAL_AID',
    titleEn: 'Andhra Pradesh State Legal Services Authority (APSLSA)',
    titleTe: 'ఆంధ్రప్రదేశ్ రాష్ట్ర న్యాయ సేవా అధికార సంస్థ (APSLSA)',
    descriptionEn: 'State legal aid authority facilitating Lok Adalats, legal literacy, and legal assistance across Andhra Pradesh.',
    descriptionTe: 'ఆంధ్రప్రదేశ్ రాష్ట్రంలో లోక్ అదాలత్‌లు మరియు ఉచిత న్యాయ సహాయాన్ని అందించే రాష్ట్ర న్యాయ సేవా సంస్థ.',
    externalUrl: 'https://apslsa.ap.nic.in/',
    displayOrder: 6,
  },
];

async function main() {
  console.log('Seeding CRK Law Chambers database...');

  const adminPass = await bcrypt.hash('ChambersAdmin#2026!', 12);
  const advocatePass = await bcrypt.hash('ChambersAdvocate#2026!', 12);
  const staffPass = await bcrypt.hash('ChambersStaff#2026!', 12);
  const editorPass = await bcrypt.hash('ChambersEditor#2026!', 12);
  const clientPass = await bcrypt.hash('ClientDemo#2026!', 12);

  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@crklawchambers.example' },
    update: {},
    create: {
      email: 'admin@crklawchambers.example',
      name: 'Chambers Super Administrator (Demo)',
      phone: '+91-000-000-0001',
      passwordHash: adminPass,
      role: 'SUPER_ADMIN',
      isActive: true,
    },
  });

  const advocateUser = await prisma.user.upsert({
    where: { email: 'advocate@crklawchambers.example' },
    update: {},
    create: {
      email: 'advocate@crklawchambers.example',
      name: 'Principal Advocate [Verification Pending]',
      phone: '+91-000-000-0002',
      passwordHash: advocatePass,
      role: 'ADVOCATE',
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: 'staff@crklawchambers.example' },
    update: {},
    create: {
      email: 'staff@crklawchambers.example',
      name: 'Legal Clerk & Case Coordinator (Demo)',
      phone: '+91-000-000-0003',
      passwordHash: staffPass,
      role: 'LEGAL_STAFF',
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: 'editor@crklawchambers.example' },
    update: {},
    create: {
      email: 'editor@crklawchambers.example',
      name: 'Legal Journal Content Editor (Demo)',
      phone: '+91-000-000-0004',
      passwordHash: editorPass,
      role: 'CONTENT_EDITOR',
      isActive: true,
    },
  });

  const clientUser = await prisma.user.upsert({
    where: { email: 'client.demo@crklawchambers.example' },
    update: {},
    create: {
      email: 'client.demo@crklawchambers.example',
      name: 'Demo Client Account (Fictional)',
      phone: '+91-000-000-0099',
      passwordHash: clientPass,
      role: 'CLIENT',
      isActive: true,
    },
  });

  await prisma.chambersConfig.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      brandName: 'CRK LAW CHAMBERS',
      brandConceptEn: 'The Architecture of Law',
      brandConceptTe: 'న్యాయ నిర్మాణ శాస్త్రం',
      officeAddressEn: '[Verified Street Address Pending Publication Approval], Vijayawada, NTR District, Andhra Pradesh 520001, India',
      officeAddressTe: '[ప్రచురణ ఆమోదం కోసం వేచి ఉన్న ధృవీకరించబడిన వీధి చిరునామా], విజయవాడ, ఎన్టీఆర్ జిల్లా, ఆంధ్రప్రదేశ్ 520001, భారతదేశం',
      city: 'Vijayawada',
      state: 'Andhra Pradesh',
      country: 'India',
      telephone: '[Verified Telephone Pending]',
      email: 'chambers@crklawchambers.example',
      officeHoursEn: 'Monday to Saturday — 09:30 IST to 18:30 IST (By Prior Appointment)',
      officeHoursTe: 'సోమవారం నుండి శనివారం వరకు — ఉదయం 09:30 నుండి సాయంత్రం 06:30 వరకు (ముందస్తు అనుమతితో)',
      mapApproved: false,
      disclaimerEn:
        'The information contained on this website is provided for informational purposes only and is not intended to constitute advertising, solicitation or legal advice. By proceeding, the visitor acknowledges that they are accessing this information voluntarily. Accessing this website does not establish an advocate-client relationship.',
      disclaimerTe:
        'ఈ వెబ్‌సైట్‌లో ఉన్న సమాచారం కేవలం సమాచార ప్రయోజనాల కోసం మాత్రమే అందించబడింది మరియు ఇది ప్రకటన, అభ్యర్థన లేదా న్యాయ సలహాగా ఉద్దేశించబడలేదు. కొనసాగడం ద్వారా, సందర్శకులు ఈ సమాచారాన్ని స్వచ్ఛందంగా పొందుతున్నారని అంగీకరిస్తున్నారు. ఈ వెబ్‌సైట్‌ను సందర్శించడం వలన న్యాయవాది-క్లయింట్ సంబంధం ఏర్పడదు.',
      complianceStatus: 'APPROVED',
      approvedById: superAdmin.id,
      approvedAt: new Date(),
    },
  });

  const primaryAdvocate = await prisma.advocate.upsert({
    where: { slug: 'principal-advocate-placeholder' },
    update: {},
    create: {
      slug: 'principal-advocate-placeholder',
      fullNameEn: '[Advocate Full Name — Pending Verification]',
      fullNameTe: '[న్యాయవాది పూర్తి పేరు — ధృవీకరణ పెండింగ్‌లో ఉంది]',
      designationEn: 'Advocate (Particulars Pending Publication Approval)',
      designationTe: 'న్యాయవాది (వివరాలు ప్రచురణ ఆమోదం కోసం వేచి ఉన్నాయి)',
      academicQualificationsEn: '[Academic Degree(s) — Pending Verification]',
      academicQualificationsTe: '[విద్యార్హతలు — ధృవీకరణ పెండింగ్‌లో ఉంది]',
      professionalQualificationsEn: '[LL.B. / Bar Qualification — Pending Verification]',
      professionalQualificationsTe: '[ఎల్.ఎల్.బి / వృత్తిపరమైన అర్హత — ధృవీకరణ పెండింగ్‌లో ఉంది]',
      enrolmentNumber: '[State Bar Council Enrolment No. Pending]',
      enrolmentDate: '[Enrolment Date Pending]',
      originalBarCouncilEn: '[Original State Bar Council — Pending Verification]',
      originalBarCouncilTe: '[మొదటి రాష్ట్ర బార్ కౌన్సిల్ — ధృవీకరణ పెండింగ్‌లో ఉంది]',
      currentBarCouncilEn: 'Bar Council of Andhra Pradesh [Verification Pending]',
      currentBarCouncilTe: 'ఆంధ్రప్రదేశ్ బార్ కౌన్సిల్ [ధృవీకరణ పెండింగ్]',
      barAssociationEn: '[Bar Association Membership — Pending Verification]',
      barAssociationTe: '[బార్ అసోసియేషన్ సభ్యత్వం — ధృవీకరణ పెండింగ్‌లో ఉంది]',
      verifiedPracticeAreas: [
        'Civil Law',
        'Criminal Law',
        'Family and Matrimonial Law',
        'Property and Real Estate Law',
        'Constitutional Law',
        'Arbitration and Dispute Resolution',
      ],
      contactInfoEn: 'Vijayawada Chambers — Official Correspondence Only',
      contactInfoTe: 'విజయవాడ ఛాంబర్స్ — అధికారిక ఉత్తరప్రత్యుత్తరాలు మాత్రమే',
      portraitApproved: false,
      bioSummaryEn:
        'Verified advocate particulars, enrolment credentials, and academic qualifications are configured through the Chambers Compliance Workflow prior to public publication.',
      bioSummaryTe:
        'ధృవీకరించబడిన న్యాయవాది వివరాలు, నమోదు సంఖ్య మరియు విద్యార్హతలు బహిరంగ ప్రచురణకు ముందు ఛాంబర్స్ నియంత్రణ ఆమోద ప్రక్రియ ద్వారా నవీకరించబడతాయి.',
      publicationStatus: 'APPROVED',
      isPrimary: true,
      displayOrder: 1,
      userId: advocateUser.id,
      approvedById: superAdmin.id,
      approvedAt: new Date(),
    },
  });

  for (let i = 0; i < PRACTICE_AREAS.length; i++) {
    const area = PRACTICE_AREAS[i];
    await prisma.practiceArea.upsert({
      where: { slug: area.slug },
      update: { imageUrl: area.imageUrl },
      create: {
        slug: area.slug,
        code: area.code,
        titleEn: area.titleEn,
        titleTe: area.titleTe,
        summaryEn: area.summaryEn,
        summaryTe: area.summaryTe,
        descriptionEn: area.descriptionEn,
        descriptionTe: area.descriptionTe,
        imageUrl: area.imageUrl,
        isVerifiedPractice: area.isVerifiedPractice,
        publicationStatus: area.publicationStatus,
        displayOrder: i + 1,
        seoTitleEn: `${area.titleEn} | CRK Law Chambers Vijayawada`,
        seoTitleTe: `${area.titleTe} | సిఆర్‌కె లా ఛాంబర్స్ విజయవాడ`,
        seoDescEn: area.summaryEn,
        seoDescTe: area.summaryTe,
        approvedById: area.publicationStatus === 'APPROVED' ? superAdmin.id : null,
        approvedAt: area.publicationStatus === 'APPROVED' ? new Date() : null,
      },
    });
  }

  for (const tpl of ARTICLE_TEMPLATES) {
    await prisma.legalArticle.upsert({
      where: { slug: tpl.slug },
      update: {},
      create: {
        slug: tpl.slug,
        category: tpl.category,
        titleEn: tpl.titleEn,
        titleTe: tpl.titleTe,
        excerptEn: tpl.excerptEn,
        excerptTe: tpl.excerptTe,
        contentEn: `## Overview\n\n${tpl.excerptEn}\n\n## Statutory Framework\n\nThis educational draft template is maintained inside the CRK Legal Journal CMS and must undergo qualified advocate verification for statutory currency, citation accuracy, and Bar Council of India compliance prior to public release.\n\n## Key Procedural Considerations\n\n1. Statutory jurisdiction and forum hierarchy.\n2. Limitation periods and mandatory pre-litigation notices.\n3. Documentary verification and official portal cross-checks.\n\n> Educational Notice: This publication does not constitute legal advice or establish an advocate-client relationship.`,
        contentTe: `## అవలోకనం\n\n${tpl.excerptTe}\n\n## చట్టపరమైన నిర్మాణం\n\nఈ విద్యాపరమైన ముసాయిదా పత్రం బహిరంగ ప్రచురణకు ముందు అర్హత కలిగిన న్యాయవాది ద్వారా చట్టబద్ధమైన ఖచ్చితత్వం కోసం సమీక్షించబడాలి.\n\n> విద్యాపరమైన గమనిక: ఇది న్యాయ సలహా కాదు.`,
        tableOfContentsEn: ['Overview', 'Statutory Framework', 'Key Procedural Considerations'],
        tableOfContentsTe: ['అవలోకనం', 'చట్టపరమైన నిర్మాణం'],
        officialReferences: tpl.refs,
        relatedResourceSlugs: ['ecourts-services', 'india-code', 'high-court-of-andhra-pradesh'],
        authorId: advocateUser.id,
        authorNameDisplay: 'CRK Editorial Desk [Pending Advocate Review]',
        publicationStatus: 'PENDING_REVIEW',
        seoTitleEn: `${tpl.titleEn} | CRK Legal Journal`,
        seoTitleTe: `${tpl.titleTe} | సిఆర్‌కె న్యాయ పత్రిక`,
        seoDescEn: tpl.excerptEn,
        seoDescTe: tpl.excerptTe,
        isFeatured: false,
        readingTimeMin: 6,
      },
    });
  }

  for (const res of OFFICIAL_RESOURCES) {
    await prisma.legalResource.upsert({
      where: { slug: res.slug },
      update: {},
      create: {
        slug: res.slug,
        category: res.category,
        titleEn: res.titleEn,
        titleTe: res.titleTe,
        descriptionEn: res.descriptionEn,
        descriptionTe: res.descriptionTe,
        externalUrl: res.externalUrl,
        isExternal: true,
        publicationStatus: 'APPROVED',
        displayOrder: res.displayOrder,
        approvedById: superAdmin.id,
        approvedAt: new Date(),
      },
    });
  }

  // Private Demo Environment (strictly isolated behind authentication, never public)
  const clientProfile = await prisma.clientProfile.upsert({
    where: { userId: clientUser.id },
    update: {},
    create: {
      userId: clientUser.id,
      clientCode: 'DEMO-CL-2026-001',
      organizationName: '[DEMO DATA] Krishna Valley Infrastructure Pvt. Ltd. (Fictional)',
      contactAddress: '[DEMO DATA] Vijayawada, Andhra Pradesh',
      isDemoData: true,
      notes: 'Demonstration client profile for private portal verification only.',
    },
  });

  const case1 = await prisma.case.upsert({
    where: { caseReference: 'DEMO-OS-2026-104' },
    update: {},
    create: {
      caseReference: 'DEMO-OS-2026-104',
      caseTitle: '[DEMO] Original Suit for Specific Performance & Permanent Injunction',
      courtName: 'Principal Senior Civil Judge Court, Vijayawada',
      courtLocation: 'Vijayawada, NTR District, Andhra Pradesh',
      caseType: 'Civil Law',
      status: 'HEARING_SCHEDULED',
      filingDate: new Date('2025-11-12T00:00:00Z'),
      nextHearingDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      clientId: clientProfile.id,
      assignedAdvocateId: primaryAdvocate.id,
      summary: '[DEMONSTRATION DATA] Civil suit concerning commercial lease & specific performance obligations. All particulars are fictional for portal testing.',
      isVerifiedByStaff: true,
      isDemoData: true,
    },
  });

  const case2 = await prisma.case.upsert({
    where: { caseReference: 'DEMO-WP-2026-418' },
    update: {},
    create: {
      caseReference: 'DEMO-WP-2026-418',
      caseTitle: '[DEMO] Writ Petition — Administrative Tender Representation',
      courtName: 'High Court of Andhra Pradesh, Amaravati',
      courtLocation: 'Nelapadu, Amaravati, Andhra Pradesh',
      caseType: 'Constitutional Law',
      status: 'ARGUMENT_STAGE',
      filingDate: new Date('2026-02-04T00:00:00Z'),
      nextHearingDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
      clientId: clientProfile.id,
      assignedAdvocateId: primaryAdvocate.id,
      summary: '[DEMONSTRATION DATA] Article 226 writ proceedings. All particulars are fictional for private portal verification.',
      isVerifiedByStaff: true,
      isDemoData: true,
    },
  });

  const existingUpdates = await prisma.caseUpdate.count({ where: { caseId: case1.id } });
  if (existingUpdates === 0) {
    await prisma.caseUpdate.createMany({
      data: [
        {
          caseId: case1.id,
          authorId: advocateUser.id,
          title: '[DEMO] Written Statement Filed & Issues Framed',
          description: 'Verified court record: Issues framed by the Hon’ble Court; matter posted for plaintiff evidence affidavit.',
          updateDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          isVerifiedByStaff: true,
          isClientVisible: true,
        },
        {
          caseId: case1.id,
          authorId: advocateUser.id,
          title: '[DEMO] Interlocutory Application Notice Served',
          description: 'Counter affidavit prepared and verified for upcoming hearing.',
          updateDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          isVerifiedByStaff: true,
          isClientVisible: true,
        },
        {
          caseId: case2.id,
          authorId: advocateUser.id,
          title: '[DEMO] Counter Affidavit Directed by Bench',
          description: 'Respondent standing counsel granted two weeks to file counter affidavit.',
          updateDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
          isVerifiedByStaff: true,
          isClientVisible: true,
        },
      ],
    });
  }

  const existingHearings = await prisma.hearing.count({ where: { caseId: case1.id } });
  if (existingHearings === 0) {
    await prisma.hearing.createMany({
      data: [
        {
          caseId: case1.id,
          hearingDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
          courtRoom: 'Court Hall II',
          bench: 'Principal Senior Civil Judge',
          purpose: 'Framing of Issues',
          outcome: 'Issues framed; adjourned for chief affidavit.',
          createdById: advocateUser.id,
        },
        {
          caseId: case1.id,
          hearingDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
          courtRoom: 'Court Hall II',
          bench: 'Principal Senior Civil Judge',
          purpose: 'Filing of Evidence Affidavit & Marking of Documents',
          reminderScheduledAt: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
          createdById: advocateUser.id,
        },
        {
          caseId: case2.id,
          hearingDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
          courtRoom: 'Court No. 14',
          bench: 'Single Judge Bench',
          purpose: 'Final Admission Hearing & Counter Affidavit Review',
          reminderScheduledAt: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000),
          createdById: advocateUser.id,
        },
      ],
    });
  }

  // Create sample encrypted vault document
  const existingDocs = await prisma.document.count({ where: { caseId: case1.id } });
  if (existingDocs === 0) {
    const sampleContent = Buffer.from(
      'CRK LAW CHAMBERS — CONFIDENTIAL DEMONSTRATION DOCUMENT\nCase Reference: DEMO-OS-2026-104\nNotice: This file is fictional demonstration data for private portal verification.\n',
      'utf8'
    );
    const storageKey = `cases/${case1.id}/demo-plaint-summary.txt`;
    const targetPath = path.resolve(process.cwd(), 'storage/private-vault', storageKey);
    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, sampleContent);
    const checksum = crypto.createHash('sha256').update(sampleContent).digest('hex');

    const doc = await prisma.document.create({
      data: {
        caseId: case1.id,
        uploadedById: advocateUser.id,
        title: '[DEMO] Verified Plaint Summary & Index.txt',
        category: 'PLEADING',
        storageKey,
        mimeType: 'text/plain',
        fileSize: sampleContent.length,
        currentVersion: 1,
        isClientVisible: true,
      },
    });

    await prisma.documentVersion.create({
      data: {
        documentId: doc.id,
        versionNumber: 1,
        storageKey,
        fileSize: sampleContent.length,
        checksumSha256: checksum,
        uploadedById: advocateUser.id,
        changeNote: 'Initial verified upload (demonstration file)',
      },
    });
  }

  const existingThread = await prisma.messageThread.findFirst({ where: { clientId: clientProfile.id } });
  if (!existingThread) {
    const thread = await prisma.messageThread.create({
      data: {
        caseId: case1.id,
        clientId: clientProfile.id,
        subject: '[DEMO] Preparation of Certified Copies for Next Hearing',
      },
    });
    await prisma.message.createMany({
      data: [
        {
          threadId: thread.id,
          senderId: advocateUser.id,
          body: '[DEMO MESSAGE] Kindly ensure original property tax receipts are made available before the upcoming hearing date.',
          isReadByClient: false,
          isReadByStaff: true,
        },
      ],
    });
  }

  const existingNotifs = await prisma.notification.count({ where: { userId: clientUser.id } });
  if (existingNotifs === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: clientUser.id,
          title: 'Upcoming Hearing Scheduled (DEMO)',
          body: 'DEMO-OS-2026-104 is listed in 5 days before Principal Senior Civil Judge Court, Vijayawada.',
          type: 'HEARING',
          linkUrl: '/client/calendar',
        },
        {
          userId: clientUser.id,
          title: 'New Document Available in Vault (DEMO)',
          body: '[DEMO] Verified Plaint Summary & Index.txt has been uploaded to your document vault.',
          type: 'DOCUMENT',
          linkUrl: '/client/documents',
        },
      ],
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
