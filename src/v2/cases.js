import { workItem } from '../components/Work.jsx';
import { projects } from '../components/Projects.jsx';
import { contributions } from './contributions';
import umdMark from '../assets/works/umd.svg';
import serviceMark from '../assets/works/military.jpeg';
import umdExperience from './assets/umd-experience.webp';
import militaryExperience from './assets/military-experience.webp';
import libraryExperience from './assets/library-experience.webp';
import dentalmonExperience from './assets/dentalmon-experience.webp';
import hancomExperience from './assets/hancom-experience.webp';
import gitExperience from './assets/git-experience.webp';
import dentalmonQueue from './assets/dentalmon-intake.webp';
import dentalmonReview from './assets/dentalmon-claim-review.webp';
import dentalmonEdit from './assets/dentalmon-claim-edit.webp';
import dentalmonSlicing from './assets/dentalmon-slicing.webp';
import dentalmonBilling from './assets/dentalmon-billing.webp';
import commuteAlarm from './assets/commute-alarm.webp';
import commuteRoute from './assets/commute-route.webp';
import commuteMissions from './assets/commute-missions.webp';
import commuteArrival from './assets/commute-arrival.webp';
import commutePreparation from './assets/commute-preparation.webp';
import commuteSounds from './assets/commute-sounds.webp';
import commuteStreak from './assets/commute-streak.webp';
import commuteLiveActivity from './assets/commute-live-activity.webp';
import commuteDuo from './assets/commute-duo.webp';
import augustTimetable from './assets/august-timetable.webp';
import augustWizard from './assets/august-wizard.webp';
import augustOptions from './assets/august-options.webp';
import inzoneModels from './assets/inzone-models.webp';
import inzoneModelDetail from './assets/inzone-model-detail.webp';
import inzoneGroups from './assets/inzone-published-groups.webp';
import inzoneCharacters from './assets/inzone-published-characters.webp';
import inzoneFeed from './assets/inzone-published-feed.webp';
import inzoneVoice from './assets/inzone-published-voice-messages.webp';
import nemoInitial from './assets/nemo-stage-0.webp';
import nemoFinal from './assets/nemo-stage-1.webp';
import hancomRecent from './assets/hancom-recent.webp';
import hancomBrowse from './assets/hancom-browse.webp';
import hancomSearch from './assets/hancom-search.webp';
import gitProduct from './assets/git-product.webp';
import gitScreens from './assets/git-screens.webp';
import ghostLanding from './assets/ghost-landing.webp';
import ghostLobby from './assets/ghost-lobby.webp';
import ghostArena from './assets/ghost-arena.webp';
import ghostArena2 from './assets/ghost-arena2.webp';
import teragotchiOnboard from './assets/teragotchi-onboard.webp';
import teragotchiPet from './assets/teragotchi-pet.webp';
import teragotchiHome from './assets/teragotchi-home.webp';
import coupleCover from './assets/couple-cover.webp';
import coupleLanding from './assets/couple-landing.webp';
import coupleResult from './assets/couple-result.webp';
import coupleLeaderboard from './assets/couple-leaderboard.webp';
import animalInference from './assets/animal-inference.webp';
import portfolioV1 from './assets/portfolio-v1.webp';
import portfolioHero from './assets/portfolio-hero.webp';
// import portfolioBlogs from './assets/portfolio-blogs.webp';
import portfolioWork from './assets/portfolio-work.webp';

const image = (src, alt, caption, width, height, device) => ({ src, alt, caption, width, height, device });
const iphone = (src, alt, caption, width, height) => image(src, alt, caption, width, height, 'iphone');
const link = (href, label) => ({ href, label });

const commuteScreens = [
  iphone(commuteRoute, 'Commute route setup on an iPhone', 'Starting location and destination', 1086, 2234),
  iphone(commuteAlarm, 'Commute Wake iPhone alarm timeline', 'Wake-up, departure, and arrival times', 1086, 2234),
  iphone(commuteMissions, 'Optional wake-up tasks in Commute Wake', 'Wake-up missions', 1086, 2234),
];

const augustScreens = [
  iphone(augustWizard, 'August schedule filters on iPhone', 'Schedule filters', 1086, 2234),
  iphone(augustTimetable, 'August weekly timetable on iPhone', 'Weekly timetable', 1086, 2234),
  iphone(augustOptions, 'August schedule selection on iPhone', 'Generated options', 1086, 2234),
];

const hancomScreens = [
  iphone(hancomBrowse, 'My Files tab in the Hancom Flutter viewer', 'My Files', 1086, 2234),
  iphone(hancomRecent, 'Recent documents in the Hancom Flutter viewer', 'Recent documents with sample files', 1086, 2234),
  iphone(hancomSearch, 'Document search and file-type filters in Hancom', 'Search and file-type filters', 1086, 2234),
];

const workCards = [
  {
    id: 'dentalmon',
    name: 'Dentalmon',
    detailsLocked: true,
    employment: 'Full-time',
    year: 2025,
    color: '#12356a',
    description: 'Dental insurance automation for a pilot clinic.',
    cover: dentalmonReview,
    coverScreens: [{ src: dentalmonQueue }, { src: dentalmonReview }],
    experience: { background: dentalmonExperience, media: 'screens', subtitle: 'From insurance documents to claim posting' },
    result: [
      { value: '15 → 3 min', label: 'Manual posting time per claim at the pilot clinic' },
      { value: '1,200+', label: 'Claims processed from 700 EOBs in two months' },
    ],
    sections: [
      {
        title: 'A queue for insurance documents',
        body: 'I helped deploy the workflow at a pilot dental clinic. The queue lets staff see which documents are processing, ready for review, or pending.',
        images: [
          image(dentalmonQueue, 'Dentalmon processing queue with six example EOBs', 'Document queue · Dentalmon offline demo', 1280, 800),
          image(dentalmonSlicing, 'Dentalmon saved document slices by payer', 'Saved document slices · Dentalmon offline demo', 1280, 800),
        ],
        notes: ['extraction'],
      },
      {
        title: 'From document to claim review',
        body: 'I designed a distributed OCR and LLM pipeline and expanded it to 20 payer-specific processors. Reviewers can compare extracted procedures and payments with the original document.',
        images: [
          image(dentalmonReview, 'Extracted claim fields next to a sample EOB', 'Claim review with a source EOB · Dentalmon offline demo', 1280, 800),
          image(dentalmonEdit, 'Editing procedure and payment fields in the Dentalmon upload table', 'Claim editing before posting · Dentalmon offline demo', 1280, 800),
        ],
        notes: ['review', 'posting'],
      },
      {
        title: 'Operations and account tools',
        images: [image(dentalmonBilling, 'Dentalmon billing and usage interface', 'Account usage · Dentalmon offline demo', 1280, 800)],
        notes: ['operations', 'security', 'distribution', 'chat'],
      },
    ],
    links: [link('https://dentalmon.com/', 'Website')],
  },
  {
    id: 'inzone',
    name: 'InZone',
    employment: 'Internship',
    year: 2025,
    color: '#232b44',
    description: 'Mobile UI for discovery, profiles, group chat, and creating and talking with 3D characters.',
    cover: inzoneFeed,
    coverScreens: [{ src: inzoneGroups }, { src: inzoneFeed }, { src: inzoneVoice }],
    experience: { background: inzoneModels, media: 'phones', subtitle: 'Mobile app and 3D character tools' },
    result: [{ value: '2×', label: 'Average session time after the avatar and voice pipeline' }],
    sections: [
      {
        title: 'Discovery, groups, and the feed',
        body: 'I worked on discovery and group chat across the Flutter app, including search filters, the character catalog, and feed media. The screens show the published InZone interface.',
        tall: true,
        images: [
          iphone(inzoneCharacters, 'Published InZone character catalog showing a character card and chat action', 'Character catalog · App Store', 1068, 2155),
          iphone(inzoneGroups, 'Published InZone Groups screen with search and group cards', 'Group discovery · App Store', 1068, 2155),
          iphone(inzoneFeed, 'Published InZone feed with a character carousel and media post', 'Content feed · App Store', 1068, 2155),
        ],
        notes: ['discovery', 'feed'],
      },
      {
        title: 'Profiles, following, and onboarding',
        notes: ['onboarding'],
      },
      {
        title: 'Avatar selection and preview',
        body: 'I built the React WebView for choosing a template, equipping assets, and previewing a 3D avatar.',
        images: [image(inzoneModelDetail, 'A 3D character modeled for InZone', 'Original InZone character asset', 1320, 760)],
      },
      {
        title: 'Group chat and voice conversations',
        body: 'I connected ChatGPT, Meshy, and ElevenLabs for avatar and voice generation and built Firebase-backed coin deductions for voice interactions.',
        tall: true,
        images: [
          iphone(inzoneVoice, 'Published InZone chat screen showing a text exchange and a voice message', 'AI chat with a voice message · App Store', 1068, 2155),
        ],
        notes: ['chat'],
      },
    ],
    links: [link('https://apps.apple.com/us/app/inzone-games-chat/id6478089068', 'App Store')],
  },
  {
    id: 'nemo',
    name: 'NEMO',
    employment: 'Part-time',
    year: 2025,
    color: '#101827',
    description: 'Stellar dynamics simulation and cross-platform C/C++ work.',
    cover: nemoFinal,
    experience: { background: nemoFinal, media: 'background', subtitle: 'Stellar dynamics research' },
    sections: [
      {
        title: 'Stellar dynamics simulation',
        body: 'I optimized parallel C/C++ code for stellar dynamics simulations. The plots show the initial and final positions of 3,072 particles from a local NEMO run.',
        images: [
          image(nemoInitial, 'Particle positions at the start of a NEMO simulation', 'Local NEMO run at t = 0', 1440, 861),
          image(nemoFinal, 'Particle positions at the end of a NEMO simulation', 'Local NEMO run at t = 3', 1440, 861),
        ],
      },
      {
        title: 'Windows and macOS portability',
        body: 'I worked on porting core simulation modules to Windows and macOS by removing platform-specific dependencies.',
      },
    ],
    links: [link('https://github.com/teuben/nemo', 'GitHub')],
  },
  {
    id: 'mckeldin-library',
    name: 'McKeldin Library',
    role: 'Library Assistant',
    employment: 'Part-time',
    timeline: 'Jan 2025 – May 2026',
    year: 2025,
    color: '#382b20',
    description: 'Part-time library assistant at the University of Maryland.',
    cover: umdMark,
    mark: umdMark,
    experience: { background: libraryExperience, media: 'mark', subtitle: 'Library assistant · University of Maryland' },
    sections: [
      {
        title: 'University of Maryland Libraries',
        body: 'I worked on site at McKeldin Library in College Park while studying at the University of Maryland.',
        images: [image(libraryExperience, 'Illustration of a university library reading room', 'Library reading room illustration', 1440, 720)],
      },
    ],
    links: [link('https://www.lib.umd.edu/visit/libraries/mckeldin', 'Library')],
  },
  {
    id: 'hancom',
    name: 'Hancom',
    employment: 'Full-time internship',
    year: 2024,
    color: '#1c3e48',
    description: 'Flutter foundations for Hancom Office Viewer on iOS and Android.',
    cover: hancomRecent,
    coverScreens: hancomScreens,
    experience: { background: hancomExperience, media: 'phones', subtitle: 'Hancom Office Viewer for mobile' },
    result: [{ value: '15%', label: 'Ahead of schedule on assigned features' }],
    sections: [
      {
        title: 'Document browsing',
        body: 'I built the Flutter foundation the team adopted for the mobile viewer. My work included document lists and the responsive layout across phone and tablet.',
        tall: true,
        images: hancomScreens,
        notes: ['files', 'search', 'platforms', 'localization'],
      },
    ],
  },
  {
    id: 'umd-teaching',
    name: 'University of Maryland',
    sourceName: 'University of Maryland (TA)',
    employment: 'Part-time',
    year: 2023,
    color: '#40251a',
    description: 'Taught Korean language and culture as a teaching assistant.',
    cover: umdMark,
    experience: { background: umdExperience, media: 'mark', subtitle: 'Teaching assistant · Korean language' },
    sections: [
      {
        title: 'Classroom teaching',
        body: 'I taught Korean language and culture to more than 20 students using interactive classroom activities.',
        images: [image(umdExperience, 'Autumn illustration of a brick university campus', 'Campus illustration', 1440, 720)],
      },
      {
        title: 'Curriculum development',
        body: 'I worked with faculty to design and revise lessons to fit the course standards.',
      },
    ],
  },
  {
    id: 'military-service',
    name: 'Military Service',
    sourceName: 'Front Observer & DMZ Police',
    employment: 'Military service',
    year: 2021,
    color: '#263b33',
    description: 'Served in the 1st Artillery Division and led a team as a sergeant.',
    cover: serviceMark,
    experience: { background: militaryExperience, media: 'mark', subtitle: '1st Artillery Division' },
    sections: [
      {
        title: 'Service and leadership',
        body: 'I served as a front observer, including five months at the DMZ, and led team operations after being promoted to sergeant.',
        images: [image(militaryExperience, 'Rolling Korean mountain landscape at dawn', 'Landscape illustration', 1440, 720)],
      },
    ],
  },
  {
    id: 'git',
    name: 'G.I.T.',
    sourceName: 'G.I.T',
    employment: 'Internship',
    year: 2019,
    color: '#233d4b',
    description: 'Android software work for automotive diagnostics.',
    cover: gitProduct,
    experience: { background: gitExperience, media: 'screen', subtitle: 'Android automotive diagnostics' },
    sections: [
      {
        title: 'Automotive diagnostics',
        body: 'I interned on Android software for vehicle diagnostics and inspection workflows. The images show G.I.T.’s public G-scan product line.',
        images: [
          image(gitProduct, 'G-scan 3+ diagnostics device on the G.I.T. product page', 'Public product reference from G.I.T.', 1100, 620),
          image(gitScreens, 'Published examples of G-scan diagnostic screens', 'Public screen examples from G.I.T.', 1100, 620),
        ],
      },
      {
        title: 'Electric-vehicle inspection',
        body: 'I worked on Android diagnostics for electric vehicles, including vehicle inspection and performance checks.',
      },
    ],
    links: [link('https://kor.gitauto.com/kor/supp_pi_view?seq=82', 'Product')],
  },
];

function addContributions(item) {
  const details = contributions[item.id];
  return {
    ...item,
    sections: item.sections.map(({ notes, ...section }) => ({
      ...section,
      topics: notes?.map((id) => details[id]),
    })),
  };
}

export const workCases = workCards.map((card) => {
  const work = workItem.find(({ label }) => label === (card.sourceName ?? card.name));
  const metadata = work && {
    role: work.position,
    timeline: `${work.startDate} – ${work.endDate}`,
    tools: work.tech,
    mark: work.imgSrc,
  };
  return {
    group: 'Work',
    ...metadata,
    ...card,
  };
}).map(addContributions);

const projectCards = [
  {
    id: 'ghostdiedie',
    name: 'GhostDieDie',
    sourceTitle: 'Ghostdiedie - Motion-Controlled 3D Fighter',
    year: 2026,
    timeline: 'Apr 2026',
    color: '#263439',
    cover: ghostArena2,
    coverType: 'full',
    description: 'A two-player 3D browser game controlled by webcam gestures.',
    sections: [
      {
        title: 'From start screen to multiplayer lobby',
        body: 'I led a four-person Bitcamp team and built the React and Three.js frontend and FastAPI backend.',
        images: [
          image(ghostLanding, 'GhostDieDie start screen in a desktop browser', 'Captured from the running game site', 1320, 760),
          image(ghostLobby, 'GhostDieDie create and join room screen', 'Captured from the running multiplayer lobby', 1320, 760),
        ],
        notes: ['matchmaking', 'calibration', 'packaging'],
      },
      {
        title: 'Two playable arenas',
        body: 'These screenshots show the original Three.js game running locally with a simulated match start so the two arenas and the round HUD are visible.',
        images: [
          image(ghostArena, 'Two fighters and the round HUD in the circular arena', 'Circular arena · local game render', 1320, 743),
          image(ghostArena2, 'A fighter on the neon grid with the round HUD', 'Synthwave Grid Arena · local game render', 1320, 743),
        ],
        notes: ['fighters', 'combat'],
      },
    ],
    links: [
      link('https://github.com/kwj0011288/ghostdiedie-bitcamp2026', 'GitHub'),
      link('https://ghostdiedie.surf/', 'Play'),
      link('https://devpost.com/software/ghostdiedie', 'Devpost'),
    ],
  },
  {
    id: 'august',
    name: 'August',
    sourceTitle: 'August - Automated Course Scheduling',
    year: 2025,
    timeline: 'Jun 2023 – May 2025',
    color: '#e9e5fa',
    cover: augustTimetable,
    coverType: 'phones',
    coverScreens: augustScreens,
    description: 'A course scheduler and shared timetable for University of Maryland students.',
    role: 'Co-founder and lead software engineer',
    result: [
      { value: '220+', label: 'Students used August' },
      { value: '< 1 min', label: 'To generate conflict-free options' },
    ],
    sections: [
      {
        title: 'Build and compare a timetable',
        body: 'I co-founded August and built the Flutter app and Django backend. The scheduler used backtracking to find conflict-free options based on seat availability and student preferences.',
        images: augustScreens,
        tall: true,
        bullets: ['I built a multithreaded Python scraper to synchronize course offerings, instructors, room assignments, and meeting times.'],
        notes: ['wizard', 'semester', 'sharing', 'release'],
      },
    ],
    links: [
      link('https://github.com/orgs/August-App-Team/repositories', 'GitHub'),
      link('https://apps.apple.com/us/app/id6469464765', 'App Store'),
    ],
  },
  {
    id: 'dr-teragotchi',
    name: 'Dr. Teragotchi',
    sourceTitle: 'Dr. Teragotchi',
    year: 2025,
    timeline: 'Apr 2025',
    color: '#d7ebe3',
    cover: teragotchiHome,
    coverType: 'phones',
    coverScreens: [{ src: teragotchiOnboard }, { src: teragotchiHome }, { src: teragotchiPet }],
    description: 'A virtual pet for everyday mood check-ins.',
    sections: [
      {
        title: 'Getting started with a virtual pet',
        body: 'We built an app where a virtual pet responds to daily check-ins and grows with continued use.',
        images: [
          iphone(teragotchiOnboard, 'Dr. Teragotchi first onboarding screen', 'Welcome screen · local Flutter build', 1086, 2234),
          iphone(teragotchiPet, 'Dr. Teragotchi onboarding screen showing a calendar of mood check-ins', 'Emotional calendar · local Flutter build', 1086, 2234),
        ],
        tall: true,
        notes: ['onboarding'],
      },
      {
        title: 'The pet’s home screen',
        images: [iphone(teragotchiHome, 'Penguin pet in an illustrated airport scene with a feeding indicator and navigation', 'Pet’s home screen · local Flutter build with sample progress', 1086, 2234)],
        tall: true,
        notes: ['artwork', 'settings'],
      },
    ],
  },
  {
    id: 'couple-compatibility',
    name: 'AI Couple Compatibility',
    sourceTitle: 'AI Couple Compatibility',
    year: 2025,
    timeline: 'Dec 2024 – Feb 2025',
    color: '#f5ddea',
    cover: coupleCover,
    coverType: 'full',
    description: 'An experimental image-classification app with React and Flutter interfaces.',
    sections: [
      {
        title: 'From two photos to a score',
        body: 'I worked on the React and Flutter interfaces and the TensorFlow classifier behind the Django backend. The example shows the web flow with the app’s illustrations and a sample score.',
        tall: true,
        images: [
          iphone(coupleLanding, 'Kissing Booth landing screen in a mobile browser', 'Photo selection · local web build', 1086, 2234),
          iphone(coupleResult, 'Kissing Booth results screen with two illustrated avatars and a sample score', 'Results · local web build with sample data', 1086, 2234),
        ],
        notes: ['interface', 'model'],
      },
      {
        title: 'Compare entries on the leaderboard',
        tall: true,
        images: [iphone(coupleLeaderboard, 'Five sample entries in the Kissing Booth ranking list', 'Leaderboard · local web build with sample data', 1086, 2234)],
        notes: ['ranking'],
      },
    ],
  },
  {
    id: 'portfolio',
    name: 'Portfolio',
    sourceTitle: 'Portfolio',
    year: 2025,
    timeline: 'May 2025 – Present',
    color: '#eef0f4',
    cover: portfolioHero,
    coverType: 'full',
    description: 'My personal site, built around an interactive 3D ID card.',
    sections: [
      {
        title: 'An interactive introduction',
        body: 'I built the portfolio in React and Vite. The first version paired a personal introduction with an ID card that can be dragged and swung, then linked to my work.',
        images: [image(portfolioV1, 'First portfolio version showing the introduction and 3D ID card', 'Local capture of the original portfolio', 1320, 822)],
        notes: ['navigation'],
      },
      {
        title: 'The V2 Work gallery',
        images: [image(portfolioWork, 'V2 Work gallery with Dentalmon and InZone cover art', 'Image-led work cards in V2', 1260, 667)],
        notes: ['v2'],
      },
      /* {
        title: 'A home for past posts',
        images: [image(portfolioBlogs, 'Portfolio Blogs archive with the English and Korean controls', 'V2 Blogs archive', 1320, 825)],
        notes: ['blog'],
      }, */
    ],
  },
  {
    id: 'animal-classifier',
    name: 'Animal Look-alike Classifier',
    sourceTitle: 'Animal Look-alike Classifier',
    year: 2024,
    timeline: 'Nov 2024',
    color: '#eeebe0',
    cover: animalInference,
    coverType: 'full',
    description: 'A VGG16 and OpenCV experiment in five image classes.',
    sections: [{
      title: 'Run the saved classifier',
      body: 'The project uses OpenCV for face crops and TensorFlow for classification. The chart shows scores from the saved model on one test image.',
      images: [image(animalInference, 'Scores for five classes from the saved model', 'Local inference with the project’s original model', 1320, 755)],
      notes: ['training', 'evaluation'],
    }],
  },
];

export const projectCases = [
  {
    id: 'commute-wake',
    group: 'Projects',
    name: 'Commute Wake',
    year: 2026,
    timeline: 'Mar 2026 – Present',
    role: 'Independent iOS project',
    tools: ['iOS', 'Apple Maps'],
    color: '#e3edf7',
    description: 'An iPhone alarm that works backward from when you need to arrive.',
    cover: commuteAlarm,
    coverType: 'phones',
    coverScreens: commuteScreens,
    sections: [
      {
        title: 'Plan the morning around arrival time',
        body: 'I built an alarm that uses your route and getting-ready time to calculate when to wake up and when to leave.',
        images: [
          commuteScreens[0],
          commuteScreens[1],
          iphone(commuteArrival, 'Commute Wake arrival time selection', 'Arrival time', 1086, 2234),
        ],
        tall: true,
        notes: ['routes', 'alarms'],
      },
      {
        title: 'Wake-up missions',
        body: 'Optional photo and barcode missions are checked directly on your phone.',
        images: [
          commuteScreens[2],
          iphone(commuteSounds, 'Commute Wake alarm sounds screen', 'Alarm sound selection', 1086, 2234),
          iphone(commuteStreak, 'Commute Wake streak screen', 'Wake-up streaks', 1086, 2234),
        ],
        tall: true,
        notes: ['missions'],
      },
      {
        title: 'Set aside time to get ready',
        images: [iphone(commutePreparation, 'Commute Wake getting-ready time controls', 'Preparation time', 1086, 2234)],
        tall: true,
        notes: ['accounts'],
      },
      {
        title: 'See the plan at a glance',
        images: [
          image(commuteLiveActivity, 'Commute Wake countdown in the expanded Dynamic Island', 'Live Activity in the Dynamic Island', 1086, 381, 'device-detail'),
          image(commuteDuo, 'Commute Wake Duo view with two plans on an unfolded device', 'Duo view', 2135, 1518, 'device-detail'),
        ],
        notes: ['layouts'],
      },
    ],
  },
  ...projectCards.map(({ sourceTitle, ...card }) => {
    const project = projects.find(({ title }) => title === sourceTitle);
    const role = {
      'MOBILE & AI': 'Mobile and AI development',
      'FULL STACK': 'Full-stack development',
      FRONTEND: 'Frontend development',
      'ML ENGINEER': 'Machine learning engineer',
    }[project.role] ?? project.role;
    return {
      group: 'Projects',
      role,
      tools: project.tags,
      links: [link(project.githubLink, 'GitHub')],
      ...card,
    };
  }),
].map(addContributions);
