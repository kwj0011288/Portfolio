export const contributions = {
  dentalmon: {
    extraction: {
      title: 'Document intake and payer-specific extraction',
      bullets: [
        'Built and maintained extraction formats for EOBs, payment advice, and claim summaries, including diagnoses, adjustments, procedure codes, and payment amounts.',
        'Added payer-specific handling for claims that span multiple pages and kept coinsurance amounts separate from coverage percentages.',
        'Improved jobs for PDF intake, OCR and language-model correction, and added visibility into processing time and completed document counts.',
      ],
    },
    review: {
      title: 'Review, corrections, and manual entry',
      bullets: [
        'Built queue filters and claim-editing states that show which rows need attention and which are ready for posting.',
        'Improved the review tooling for manually entering EOBs, saving page slices under stable IDs, and revisiting source documents after a failed transfer.',
        'Added a sample-document workflow and used an offline desktop demo to exercise the review and posting steps with sample data.',
      ],
    },
    posting: {
      title: 'Posting to Open Dental',
      bullets: [
        'Matched extracted claims to Open Dental patients and procedures, and recovered missing procedure codes from matched records.',
        'Moved posting into background jobs with persistent progress, restart recovery, and cancellation.',
        'Preserved confirmed postings when a partial upload failed so staff could retry the remaining work without posting those claims again.',
        'Worked on EOB attachments, office fee forwarding, and scheduled patient and insurance data sync.',
      ],
    },
    operations: {
      title: 'Clinic integrations and operations',
      bullets: [
        'Added SFTP transfer status to the review queue and admin views so staff could track failed handoffs.',
        'Built Open Dental appointment webhook automation and worked on the desktop calendar, including preloading adjacent months.',
        'Protected document and diagnostic data and improved the dashboards used to check worker and integration health.',
      ],
    },
    security: {
      title: 'Access controls and encrypted search',
      body: 'I worked on patient-data isolation, envelope encryption, audit records, and indexed searches over encrypted document fields. I measured the search stage on a 2,000-document synthetic benchmark.',
    },
    distribution: {
      title: 'Desktop distribution and account access',
      bullets: [
        'Updated Windows installers and the desktop automatic update flow.',
        'Worked across the backend, desktop client, and website on onboarding, subscription access, and the free claim allowance.',
        'Coordinated a billing data migration with the backend rollout so the API could continue serving requests during deployment.',
      ],
    },
    chat: {
      title: 'Clinic chat and demo scheduling',
      bullets: [
        'Worked on Minimon desktop chat, including image messages, read receipts, unread notifications, and history synchronization.',
        'Built calendar and list views for demo bookings and worked on availability editing and Google Calendar connection controls.',
        'Added public website download and conversion reporting to the admin dashboard.',
      ],
    },
  },
  inzone: {
    discovery: {
      title: 'Find people, groups, and characters',
      body: 'I connected search filters and the character catalog, built search by group participants, and worked on profile editing, contact sync, and follower screens.',
    },
    chat: {
      title: 'Chat, voice interactions, and coins',
      bullets: [
        'Built group-chat screens and updated conversation layouts, group cover images, and chat loading states.',
        'Added voice recognition and worked on playback, response timing, and the balance updates behind voice and group features.',
        'Worked on tipping, group purchases, and subscription states.',
      ],
    },
    feed: {
      title: 'Post and feed performance',
      bullets: [
        'Added support for multiple images and videos in posts, adjusted media sizes and loading indicators, and implemented YouTube mute controls.',
        'Improved image and video loading in the feed, along with comments, reposts, and reporting.',
      ],
    },
    onboarding: {
      title: 'Onboarding and releases',
      body: 'I joined sign-in and sign-up into one flow, handled Apple and Google sign-in when choosing interests, and worked on app update prompts, navigation, settings, and dark-mode fixes.',
    },
  },
  hancom: {
    files: {
      title: 'File selection and browsing layouts',
      bullets: [
        'Connected the system document picker and built the My Files tab, thumbnails, grid and list layouts, and document actions.',
        'Built the viewer’s app bar and filter sheet, and saved filter preferences across launches.',
        'Reworked document tiles and fixed grid overflow and the removal flow.',
      ],
    },
    platforms: {
      title: 'Phone and tablet behavior',
      body: 'I adapted the layouts to different screen sizes, fixed the iPad share sheet and missing attachment filenames, and fixed how links open on Android.',
    },
    localization: {
      title: 'Localized app shell',
      body: 'I added the Korean and English interface, built the app information and font screens, bundled fonts locally, and implemented the app icon and splash screen.',
    },
    search: {
      title: 'Search feedback and shared code',
      body: 'I added animated search hints and feedback when opening document tiles, then deduplicated implementation shared by the home and document screens.',
    },
  },
  'commute-wake': {
    routes: {
      title: 'Routes for different days',
      bullets: [
        'Integrated Apple Maps address autocomplete and travel estimates and added Bike mode.',
        'Built support for multiple saved starting locations and day-specific route selections.',
        'Separated one-day edits from recurring settings so a changed plan for tomorrow leaves the rest of the week intact.',
      ],
    },
    alarms: {
      title: 'Reliable native alarm scheduling',
      bullets: [
        'Built the iOS scheduling flow for Today and Tomorrow and handled pending, denied, and granted alarm permissions.',
        'Staged replacement alarms and restored affected registrations after an error.',
        'Persisted onboarding and pending alarm setup, and exercised date overrides, renewal, and cancellation in regression tests.',
      ],
    },
    missions: {
      title: 'Missions, alarm sounds, and streaks',
      bullets: [
        'Built mission selection and on-device checks for photo and barcode tasks, along with math and typing options.',
        'Worked on custom alarm sounds and previews, snooze settings, and audio behavior when a mission opens from the Lock Screen.',
        'Added local streaks and kept test alarms out of mission history.',
      ],
    },
    layouts: {
      title: 'Live Activities and native layouts',
      bullets: [
        'Built a commute countdown for the Lock Screen and Dynamic Island with a native Start Mission action.',
        'Handled when activities start and end, and fitted text inside the expanded Dynamic Island.',
        'Worked on native sheets, time controls, safe areas, and the Duo layout for comparing plans.',
      ],
    },
    accounts: {
      title: 'Accounts, backups, and the product site',
      body: 'I worked on Django APIs for alarms, accounts, and notifications. On iOS I added guest sessions, onboarding backups, display names, and account deletion. I also worked on the Waffic product site and its app previews.',
    },
  },
  ghostdiedie: {
    matchmaking: {
      title: 'Multiplayer room and match setup',
      body: 'I integrated room creation, joining, and arena selection in React with their FastAPI endpoints. I also added room expiration and connected the lobby to the match flow.',
    },
    calibration: {
      title: 'Webcam video and gesture calibration',
      body: 'I integrated WebRTC video and added calibration to the webcam controls. I worked on gesture detection and connected head movement to in-game actions.',
    },
    fighters: {
      title: 'Personalized fighters and animations',
      body: 'I integrated player photos with the 3D character model’s face plane, updated the character assets, and added visual states for winning and losing.',
    },
    combat: {
      title: 'Real-time combat and round flow',
      bullets: [
        'Synced live movement, damage, and round state over WebSockets and fixed a player-slot swap by using the player’s ID on both sides of the connection.',
        'Adjusted attack distance and timing and blocked attacks during the countdown.',
        'Built round-end states, updated the combat HUD, and used the backend state to keep the two clients in sync.',
      ],
    },
    packaging: {
      title: 'Desktop packaging and handoff',
      body: 'I wrapped the web game with Electron, fixed packaged model and asset loading, and added project documentation and a technical write-up.',
    },
  },
  august: {
    wizard: {
      title: 'Schedule wizard and timetable',
      body: 'I reworked the Flutter wizard, schedule screen, and timetable layout. I also updated the manual and edit search screens so students could adjust courses after picking a schedule.',
    },
    semester: {
      title: 'Semester setup and student profiles',
      body: 'I updated university, grade, major, and semester choices in onboarding, connected term selection, and revamped the profile and account settings screens.',
    },
    sharing: {
      title: 'Shared schedules and group hangouts',
      body: 'I reworked the friends screen, friend-code interactions, and group hangouts so students could find each other and compare schedules.',
    },
    release: {
      title: 'Mobile release work',
      body: 'I worked on Android build settings, native ad layout, the in-app review flow, and the mobile update configuration.',
    },
  },
  'dr-teragotchi': {
    onboarding: {
      title: 'Onboarding and user state',
      body: 'I built and revised Flutter onboarding screens, added shared state with Provider, and fixed a data setup error that interrupted onboarding.',
    },
    artwork: {
      title: 'Home screen and pet artwork',
      body: 'I integrated the character and background artwork, iterated on the pet home screen, and worked on the chat entry and its onboarding flow.',
    },
    settings: {
      title: 'Notifications, settings, and iPhone',
      body: 'I updated notification and settings screens, adjusted the root navigation, and added iPhone support to the Flutter project.',
    },
  },
  'couple-compatibility': {
    interface: {
      title: 'Mobile and web interaction',
      body: 'I worked on the Flutter start and result screens, added localized text, and integrated the splash screen and Lottie animations. I also maintained the React web entry screen.',
    },
    ranking: {
      title: 'Ranking and nicknames',
      body: 'I added nickname entry and a leaderboard, connected rankings to the API, and updated pagination and loading so the list could fetch additional results.',
    },
    model: {
      title: 'Data, model, and backend',
      body: 'I contributed image scraping code, updated trained model artifacts, and added a Django backend for the classification flow. I used Git LFS to keep the model files available with the source.',
    },
  },
  portfolio: {
    navigation: {
      title: 'Navigation and case studies',
      body: 'I built the work and project detail views and fixed small-screen cards, navigation alignment, and scrolling in the original site.',
    },
    /* blog: {
      title: 'Bilingual blog',
      body: 'I built English and Korean reading views and added support for password-locked posts. The V2 Blogs page carries over those posts and groups them by year.',
    }, */
    v2: {
      title: 'V2 gallery and Liquid Glass',
      body: 'I rebuilt the home page around the original interactive card, grouped work by year, and added image-led case studies, section tabs, and independent glass controls.',
    },
  },
  'animal-classifier': {
    training: {
      title: 'Prepare images and train the classifier',
      body: 'I wrote scripts for collecting images and cropping faces, then trained and tested a VGG16-based classifier on five categories.',
    },
    evaluation: {
      title: 'Save and evaluate the model',
      body: 'I published an updated HDF5 model, added a TensorFlow Lite conversion script, and kept sample inference code alongside the training scripts.',
    },
  },
};
