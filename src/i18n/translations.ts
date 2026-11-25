import type { BranchName, CommitId, InterestId, Level, SkillCode, SkillRowId } from "@/data/about";
import type { SocialId } from "@/data/profile";
import type { ProjectKind } from "@/data/projects";
import type { TopicId } from "@/lib/contact";
import type { PadKeyId } from "@/lib/pad";
import type { SectionName } from "@/lib/router";

/**
 * The single source of truth for every piece of copy on the site.
 * `id` is checked against `en`, so both languages always have exactly the
 * same keys — a missing or renamed string fails the TypeScript check.
 */

export const en = {
  meta: {
    description:
      "Fardan Bakhtiyar — a young developer building small, tactile things for the web. Projects, background and contact.",
    homeTitle: "Developer Portfolio",
    pageAnnouncement: (title: string) => `${title} page`,
  },
  skipToContent: "Skip to content",
  nav: {
    primary: "Primary",
    home: { label: "Home", blurb: "Back to the start." },
    about: { label: "About", blurb: "Who's typing, how I learned, and what I reach for." },
    portfolio: { label: "Portfolio", blurb: "Six small projects, two you can play with right here." },
    contact: { label: "Contact", blurb: "A form, an email address and a few links." },
    switchThemeToLight: "Switch to light theme",
    switchThemeToDark: "Switch to dark theme",
    switchLanguageToId: "Switch to Bahasa Indonesia",
    switchLanguageToEn: "Switch to English",
  } satisfies Record<SectionName, { label: string; blurb: string }> & {
    primary: string;
    switchThemeToLight: string;
    switchThemeToDark: string;
    switchLanguageToId: string;
    switchLanguageToEn: string;
  },
  header: {
    homeAria: (name: string) => `${name} — home`,
  },
  profile: {
    role: "Developer",
    intro:
      "I'm Fardan Bakhtiyar, a young developer teaching myself to build for the browser — one small, slightly over-polished project at a time.",
    socialNotes: {
      github: "Code for everything on this site",
      instagram: "Photos, sketches and the occasional build",
      whatsapp: "Usually the fastest way to reach me",
    } satisfies Record<SocialId, string>,
    nowLabel: "Now",
    nowAria: "What I'm doing now",
    nowItems: [
      "Learning GLSL one broken shader at a time",
      "Rebuilding this site, again",
      "Reading about colour spaces",
      "Tuning stabilisers on a 65% board",
      "Writing down what each project teaches me",
      "Trying to actually finish a game-jam game",
    ],
  },
  home: {
    eyebrow: "Portfolio",
    learningInPublic: "Learning in public",
    headline: {
      line1: "I build things",
      line2: "that feel good",
      beforeKeyword: "to ",
      keyword: "press",
      afterKeyword: ".",
    },
    exploreProjects: "Explore projects",
    aboutMe: "About me",
    padHintPrefix: "It’s real. Click a key",
    padHintOrType: " or type ",
    colorwayLabel: "Colourway: ",
    colorwayNames: ["Milkshake", "Peach Melba", "Taro", "Seafoam"],
    featuredEyebrow: "Selected projects",
    featuredTitle: "Fresh off the bench.",
    allProjects: (count: number) => `All ${count} projects`,
    whereNext: "Where next",
  },
  about: {
    label: "About",
    headline: {
      line1: "Who's",
      keyword: "typing",
      afterKeyword: "?",
    },
    intro: (name: string) =>
      `I’m ${name} — a young developer who got into programming by taking websites apart to see how they worked, and never really stopped.`,
    paragraph2:
      "These days I mostly build for the browser: small apps, interactive toys and the occasional tool that scratches my own itch. I care about the details you feel more than you see — the timing of a hover, the travel of a button, whether a page still makes sense with only a keyboard.",
    paragraph3:
      "I’m still early in this, and I like it that way. Everything here is something I built to learn something, and I try to write down what each one taught me.",
    portraitAlt: (name: string) => `Portrait of ${name}`,
    journeyLabel: "$ git log --graph",
    journeyTitle: "How I got here.",
    journeyBody:
      "Not a straight line. The fundamentals live on main, with a couple of branches for the things I couldn’t stop poking at.",
    branchNotes: {
      main: "the fundamentals",
      "creative-coding": "play",
      "3d": "still growing",
    } satisfies Record<BranchName, string>,
    commits: {
      a1f3c0e: {
        message: "init: view-source on everything",
        body: "It started with right-click, View Source and a lot of confusion. My first page had a scrolling banner and a background bright enough to hurt. It was terrible. I was hooked.",
      },
      b72d914: {
        message: "feat: javascript, finally",
        body: "Buttons that did things. A to-do list, then another to-do list, then a calculator that mostly calculated.",
      },
      c08e5aa: {
        message: "feat(play): first canvas sketch",
        body: "Found creative coding. Circles that followed my mouse felt like magic, and I'm not sure I ever recovered.",
      },
      d4419bf: {
        message: "refactor: learn the fundamentals properly",
        body: "Went back for what I'd skipped: semantic HTML, the cascade, accessibility, and how a browser actually paints a frame.",
      },
      e9a07c2: {
        message: "feat(3d): hello, cube",
        body: "Three.js, a spinning cube, then lights, then an unreasonable number of evenings spent on a single soft shadow.",
      },
      f35b1d8: {
        message: "feat: typescript + react",
        body: "Types turned \"I hope this works\" into \"I know why it works\". Components changed how I think about interfaces.",
      },
      "07cc4e1": {
        message: "merge: play into craft",
        body: "Stopped treating experiments and \"real\" projects as separate things. The interfaces I like best have a bit of both.",
      },
      HEAD: {
        message: "wip: whatever comes next",
        body: "Right now that's shaders, design systems, and writing things down as I learn them. The 3D branch is still open.",
      },
    } satisfies Record<CommitId, { message: string; body: string }>,
    skillsEyebrow: "Skills & tools",
    skillsTitle: "The daily layout.",
    skillsBody:
      "Every key is something I use. Colour and pips show how comfortable I am with it — no made-up percentages.",
    skillRowLabels: {
      languages: "Languages",
      libraries: "Libraries",
      tools: "Tools & practice",
    } satisfies Record<SkillRowId, string>,
    levels: {
      daily: { label: "Daily driver", blurb: "I reach for it without thinking" },
      comfortable: { label: "Comfortable", blurb: "I can build with it, docs nearby" },
      learning: { label: "Learning now", blurb: "Actively practising" },
    } satisfies Record<Level, { label: string; blurb: string }>,
    skillNotes: {
      HTML: "Semantic first. A good document does half the accessibility work for you.",
      CSS: "Grid, custom properties, and far too long spent on easing curves.",
      JS: "Where it started. I still enjoy writing it with no framework at all.",
      TS: "Where most of my thinking happens now. Types are notes to future me.",
      Py: "Scripts, scrapers and anything I need done by this afternoon.",
      GLSL: "Shaders. Every one I write is broken until, suddenly, it isn't.",
      Rs: "Working through the book slowly. The compiler and I are becoming friends.",
      React: "Components changed how I think about interfaces. This site is built with it.",
      Vite: "Fast enough that I forget it's there, which is the point.",
      Tw: "Design tokens in, consistent spacing out.",
      Three: "Runs the 3D keypad on the home page. Lighting is still the hard part.",
      Motion: "Springs and page transitions. I'm learning when not to animate.",
      Node: "Small APIs and build scripts. Enough to be useful.",
      Astro: "Trying it for content sites, where shipping less JavaScript matters.",
      Git: "Small commits, honest messages. Mostly.",
      Figma: "I sketch layouts and type scales here before touching code.",
      A11y: "Keyboard paths, focus states, contrast, reduced motion. Checked while I build, not after.",
      Sh: "Comfortable enough to live in it. My dotfiles are permanently unfinished.",
      Test: "Building the habit with Vitest. Writing the test first still feels backwards.",
      Bl: "Modelling simple shapes to bring into the browser.",
    } satisfies Record<SkillCode, string>,
    interestsEyebrow: "Off the clock",
    interestsTitle: "Things I get nerdy about.",
    interests: {
      keyboards: {
        title: "Mechanical keyboards",
        body: "Yes, obviously. I like tools you can take apart. Building my first board taught me more patience than any tutorial.",
      },
      creative: {
        title: "Creative coding",
        body: "Sketches with no purpose except to look nice. Half the maths I know came from wanting a line to wiggle properly.",
      },
      colour: {
        title: "Colour & type",
        body: "I can lose an afternoon to a palette or a type specimen. Most interfaces are typography with good manners.",
      },
      "open-source": {
        title: "Open source",
        body: "Reading other people's code is the best free course there is. I'm working my way up from fixing typos to fixing bugs.",
      },
      jams: {
        title: "Game jams & pixel art",
        body: "Tiny games with tiny scopes. Constraints are fun when nobody's grading.",
      },
      a11y: {
        title: "Accessible by default",
        body: "If a keyboard can't reach it, it isn't finished. I test with Tab before I test with a mouse.",
      },
    } satisfies Record<InterestId, { title: string; body: string }>,
    nextEyebrow: "Next",
    nextDoor: {
      title: "See what I've built",
      note: "Six small projects, two you can play with.",
    },
    skillBoard: {
      selectedKey: "Selected key",
      hint: "Hover, focus or tap any key",
      keyAria: (name: string, level: string) => `${name}: ${level}`,
    },
    gitGraph: {
      youAreHere: "you are here",
    },
  },
  portfolio: {
    label: "Portfolio",
    headline: {
      line1: "Things",
      beforeKeyword: "I've ",
      keyword: "made",
      afterKeyword: ".",
    },
    intro:
      "Six small projects. Some are useful, some are just fun to poke. Each one taught me something, and I've written down what.",
    filterAria: "Filter projects by type",
    kinds: {
      web: "Web app",
      creative: "Creative",
      tool: "Tool",
    } satisfies Record<ProjectKind, string>,
    all: "All",
    showing: (visible: number, total: number) => `Showing ${visible} of ${total} projects`,
    projectsAria: "Projects",
    nextEyebrow: "Like what you see?",
    nextDoor: {
      title: "Say hello",
      note: "Questions, feedback on my code, or just a keyboard recommendation.",
    },
  },
  contact: {
    label: "Contact",
    headline: {
      line1: "Say",
      beforeKeyword: "",
      keyword: "hello",
      afterKeyword: ".",
    },
    intro:
      "Questions, ideas, feedback on my code, a keyboard recommendation — all welcome. I read everything and usually reply within a few days.",
    directTitle: "Or reach me directly",
    emailLabel: "Email",
    copied: "Copied",
    copyAddress: "Copy address",
    openEmailApp: "Open email app",
    copiedStatus: "Email address copied to clipboard",
    opensNewTab: "(opens in a new tab)",
    form: {
      note: "All fields are required.",
      nameLabel: "Your name",
      emailLabel: "Your email",
      topicLegend: "What's it about?",
      messageLabel: "Message",
      topicLabels: {
        project: "A project",
        feedback: "Feedback",
        hi: "Just saying hi",
      } satisfies Record<TopicId, string>,
      subjectFrom: (name: string) => ` — from ${name}`,
      validation: {
        nameRequired: "Add your name so I know who's writing.",
        nameShort: "That's a very short name — add at least 2 characters.",
        emailRequired: "Add an email address so I can reply.",
        emailInvalid: "That address doesn't look complete — check for a typo (name@example.com).",
        messageRequired: "Write a message before sending.",
        messageShort: (missing: number) =>
          `A little more detail helps — add ${missing} more character${missing === 1 ? "" : "s"}.`,
        messageLong: (over: number, max: string) =>
          `That's ${over} over the ${max} character limit — trim it a little.`,
        summary: (count: number) =>
          `${count} field${count === 1 ? " needs" : "s need"} attention before this can be sent.`,
      },
      sending: "Sending…",
      send: "Send message",
      mailtoNote: "Opens a ready-to-send draft in your email app. Nothing is stored on this site.",
      failed: (email: string) =>
        `That didn’t send — the connection dropped or the form service is down. Your message is still here: try again, or email ${email} directly.`,
      done: {
        sent: "Message sent.",
        draft: "Your draft is ready.",
        sentBody: (name: string, email: string) =>
          `Thanks, ${name}. It’s in my inbox, and I’ll reply to ${email}.`,
        draftBody: (name: string, email: string) =>
          `Thanks, ${name}. Your email app should now be showing a message to ${email} with everything you wrote. Press send there and it’s on its way.`,
        nothingOpened: "Nothing opened?",
        nothingOpenedBody: "Copy your message and paste it into any email to the address above.",
        copyMessage: "Copy my message",
        openDraft: "Open the draft again",
        copiedStatus: "Message copied to clipboard",
        writeAnother: "Write another",
      },
    },
  },
  projectDetail: {
    allProjects: "All projects",
    fallback: "Project",
    factsAria: "Project facts",
    builtWith: "Built with",
    links: "Links",
    sourceOnGitHub: "Source on GitHub",
    liveDemoFallback: "Live demo",
    opensNewTab: "(opens in a new tab)",
    noHostedDemo: "No hosted demo for this one yet — the source is the best place to look.",
    demoEyebrow: "Live demo",
    demoTitle: "Go on, try it.",
    nextProject: "Next project",
  },
  projectCard: {
    source: "Source",
    sourceAria: (title: string) => `for ${title} on GitHub (opens in a new tab)`,
    liveDemo: "Live demo",
    tryLive: "Try it live",
    liveAria: (title: string) => `of ${title}`,
    technologiesAria: "Technologies",
    cursorLabel: "Open",
  },
  notFound: {
    eyebrow: "404",
    metaLabel: "Lost?",
    headline: {
      line1: "That key",
      beforeKeyword: "isn’t ",
      keyword: "mapped",
      afterKeyword: ".",
    },
    body: "There’s no page at this address. It may have moved, or the link might have a typo.",
    backHome: "Back to home",
    seeProjects: "See projects",
  },
  footer: {
    thanks: "Thanks for scrolling.",
    builtBy: (name: string) =>
      `Designed and built by ${name} with React, TypeScript and Three.js. No trackers, no cookies.`,
    elsewhere: "Elsewhere",
    shortcuts: "Keyboard shortcuts",
    on: "On",
    off: "Off",
    shortcutsBeforeT: "switch pages, ",
    shortcutsAfterT: "flips the theme.",
    backToTop: "Back to top",
  },
  macroPad: {
    aria:
      "A 3D macro pad. Its keys repeat the site navigation: 1 Home, 2 About, 3 Portfolio, 4 Contact, T switches theme, S swaps keycap colours and Enter opens the projects.",
    keyLabels: {
      home: "HOME",
      about: "ABOUT",
      portfolio: "FOLIO",
      contact: "HELLO",
      theme: "THEME",
      swap: "SWAP",
      enter: "EXPLORE PROJECTS",
    } satisfies Record<PadKeyId, string>,
    themeToLight: "LIGHT",
    themeToDark: "DARK",
  },
  demos: {
    hueShuffle: {
      copyAria: (index: number, hex: string) => `Copy colour ${index + 1}, ${hex}`,
      lockAria: (locked: boolean, index: number) => `${locked ? "Unlock" : "Lock"} colour ${index + 1}`,
      copied: "Copied",
      status: (ok: boolean, hex: string) =>
        ok ? `Copied ${hex}` : `Couldn't copy — the colour is ${hex}`,
      hint: "Click a colour to copy its hex code. Lock the ones you want to keep.",
      shuffle: "Shuffle",
    },
    drift: {
      canvasAria:
        "Generative sketch: hundreds of thin pastel lines drifting along curved currents.",
      hint: "Move your pointer through the sketch to bend the current around it.",
      newField: "New field",
      pause: "Pause",
      play: "Play",
    },
  },
  projects: {
    "soft-keys": {
      status: "Live on the home page",
      tagline: "A 3D macro pad you can actually press. It's the one on the home page.",
      summary:
        "A tiny mechanical keypad rendered in WebGL, where every key is wired to something real: four navigate this site, one flips the theme, one swaps the keycap colourway, and the knob turns as you scroll.",
      liveLabel: "Press it on the home page",
      sections: [
        {
          heading: "What it is",
          body: "I wanted the first thing on my site to be something you could touch rather than something you read. A macro pad felt right: small enough to model myself, and every key could do a real job instead of being decoration.",
        },
        {
          heading: "How it's built",
          body: "Each keycap is a rounded box with its top vertices pulled inward to get that sculpted taper. Legends are drawn onto a 2D canvas and used as textures, so they stay sharp and share a typeface with the rest of the site. A raycaster turns pointer positions into key presses, and a small spring gives every key its travel.",
        },
        {
          heading: "What I learned",
          body: "Lighting pastel colours is harder than it looks: too much light and everything bleaches to white, too little and it goes muddy. I also learned that pausing the render loop when the canvas is off-screen is the cheapest performance win there is.",
        },
      ],
    },
    "hue-shuffle": {
      status: "Playable below",
      tagline: "A palette generator that only deals pastel hands.",
      summary:
        "Five colours at a time, always soft, always related. Lock the ones you like, shuffle the rest, click a swatch to copy its hex code.",
      liveLabel: "Play with it",
      sections: [
        {
          heading: "What it is",
          body: "I kept opening big colour tools just to find five colours that sat nicely together. Hue Shuffle does that one thing. It picks a base hue, spreads the others around it using a simple harmony rule, then keeps saturation and lightness inside a narrow pastel band.",
        },
        {
          heading: "How it's built",
          body: "Colours are generated in HSL because the pastel constraint is easy to express there, then converted to hex for copying. Locked swatches are skipped on shuffle. Text on each swatch is always the same dark ink, so I only had to guarantee the colours stay light enough to read against.",
        },
        {
          heading: "What I learned",
          body: "Random is rarely what people want. Fully random palettes looked awful; adding rules made it feel more surprising, not less. It's also the tool I used to choose the colours for this site.",
        },
      ],
    },
    drift: {
      status: "Playable below",
      tagline: "A few hundred particles following currents you can't see, until you stir them.",
      summary:
        "A flow-field sketch for the 2D canvas. Particles follow an invisible field of angles and leave soft trails behind. Move your pointer through it and the current bends around you.",
      liveLabel: "Stir it",
      sections: [
        {
          heading: "What it is",
          body: "My first creative-coding sketch that I kept coming back to. There's no goal. It just draws, slowly, and never quite the same way twice.",
        },
        {
          heading: "How it's built",
          body: "Every point on the canvas has an angle, calculated from a few overlapping sine waves. Each particle reads the angle underneath it, takes a small step in that direction and draws a short line. Instead of clearing the canvas each frame I paint a nearly transparent rectangle over it, which is what creates the trails.",
        },
        {
          heading: "What I learned",
          body: "This is where trigonometry finally made sense to me, because getting it wrong was visible straight away. It also taught me to stop animating when nobody's looking: the sketch pauses off-screen and starts paused if you prefer reduced motion.",
        },
      ],
    },
    "commit-garden": {
      status: "Work in progress",
      tagline: "Turns a year of commits into a small garden — one plant for every busy week.",
      summary:
        "A different way to look at a contribution graph. Instead of green squares, each week grows a plant whose height and bloom depend on how much you shipped.",
      liveLabel: "See it on GitHub",
      sections: [
        {
          heading: "What it is",
          body: "Contribution graphs made me feel guilty about quiet weeks. I wanted a view where a slow month still looked like something alive, just smaller.",
        },
        {
          heading: "How it's built",
          body: "It fetches public contribution data, groups it by week and maps each week to a handful of plant parameters: stem height, number of leaves, whether it flowers. Everything is drawn as SVG so the garden stays sharp at any size and can be exported.",
        },
        {
          heading: "Where it's at",
          body: "The data and the drawing both work. What's left is rate-limit handling and a nicer empty state for new accounts. It's the project teaching me most about working with someone else's API.",
        },
      ],
    },
    "pocket-forecast": {
      status: "Personal tool",
      tagline: "A weather page that answers one question: do I need a jacket?",
      summary:
        "Most weather apps give me twelve numbers when I want a yes or a no. This one gives a sentence first and the numbers only if you ask.",
      liveLabel: "See it on GitHub",
      sections: [
        {
          heading: "What it is",
          body: "A single page I keep on my phone's home screen. It reads the next few hours of forecast and turns them into one plain sentence, with the detail tucked underneath.",
        },
        {
          heading: "How it's built",
          body: "No framework. It's one HTML file, one stylesheet and a small TypeScript module. A service worker caches the last forecast so it still opens with no signal, and tells you how old the data is when it does.",
        },
        {
          heading: "What I learned",
          body: "Writing the sentence was harder than fetching the data. Deciding what counts as 'jacket weather' meant actually thinking about thresholds, wind and rain together, which turned into a tiny rules engine.",
        },
      ],
    },
    "tab-tidy": {
      status: "Personal tool",
      tagline: "A browser extension that quietly groups forty open tabs by what you were actually doing.",
      summary:
        "One click sorts the current window into named groups by site and topic. Another click undoes it, because sometimes the mess was load-bearing.",
      liveLabel: "See it on GitHub",
      sections: [
        {
          heading: "What it is",
          body: "I'm a tab hoarder. Rather than fix that about myself, I wrote an extension that makes the pile easier to live with.",
        },
        {
          heading: "How it's built",
          body: "It reads the open tabs, groups them by domain first and then by shared words in their titles, and uses the browser's tab-groups API to colour and label each cluster. The previous arrangement is stored so the undo is exact.",
        },
        {
          heading: "What I learned",
          body: "Extensions have a very different permission model from web pages, and asking for as little as possible shaped the whole design. It only ever sees tab titles and URLs, and nothing leaves the browser.",
        },
      ],
    },
  },
};

export type Dictionary = typeof en;

export const id: Dictionary = {
  meta: {
    description:
      "Fardan Bakhtiyar — pengembang muda yang membuat hal-hal kecil dan taktil untuk web. Proyek, latar belakang, dan kontak.",
    homeTitle: "Portofolio Pengembang",
    pageAnnouncement: (title: string) => `Halaman ${title}`,
  },
  skipToContent: "Lewati ke konten",
  nav: {
    primary: "Navigasi utama",
    home: { label: "Beranda", blurb: "Kembali ke awal." },
    about: { label: "Tentang", blurb: "Siapa yang menulis, bagaimana saya belajar, dan alat yang saya pakai." },
    portfolio: {
      label: "Portofolio",
      blurb: "Enam proyek kecil, dua di antaranya bisa Anda coba langsung di sini.",
    },
    contact: { label: "Kontak", blurb: "Formulir, alamat email, dan beberapa tautan." },
    switchThemeToLight: "Ganti ke tema terang",
    switchThemeToDark: "Ganti ke tema gelap",
    switchLanguageToId: "Ganti ke Bahasa Indonesia",
    switchLanguageToEn: "Ganti ke Bahasa Inggris",
  },
  header: {
    homeAria: (name: string) => `${name} — beranda`,
  },
  profile: {
    role: "Pengembang",
    intro:
      "Saya Fardan Bakhtiyar, pengembang muda yang belajar sendiri membuat untuk browser — satu proyek kecil demi satu, dengan sedikit terlalu banyak perhatian pada detail.",
    socialNotes: {
      github: "Kode untuk semua yang ada di situs ini",
      instagram: "Foto, sketsa, dan sesekali hasil karya",
      whatsapp: "Biasanya cara tercepat untuk menghubungi saya",
    },
    nowLabel: "Sekarang",
    nowAria: "Yang sedang saya kerjakan",
    nowItems: [
      "Belajar GLSL satu shader rusak demi satu",
      "Membangun ulang situs ini, lagi",
      "Membaca tentang ruang warna",
      "Menyetel stabiliser pada keyboard 65%",
      "Menulis apa yang saya pelajari dari tiap proyek",
      "Mencoba benar-benar menyelesaikan game game-jam",
    ],
  },
  home: {
    eyebrow: "Portofolio",
    learningInPublic: "Belajar di depan umum",
    headline: {
      line1: "Saya membuat benda",
      line2: "yang terasa nyaman",
      beforeKeyword: "untuk ",
      keyword: "ditekan",
      afterKeyword: ".",
    },
    exploreProjects: "Jelajahi proyek",
    aboutMe: "Tentang saya",
    padHintPrefix: "Ini nyata. Klik salah satu tombol",
    padHintOrType: " atau ketik ",
    colorwayLabel: "Skema warna: ",
    colorwayNames: ["Milkshake", "Persik Melba", "Taro", "Busa laut"],
    featuredEyebrow: "Proyek pilihan",
    featuredTitle: "Baru selesai dibuat.",
    allProjects: (count: number) => `Semua ${count} proyek`,
    whereNext: "Lanjut ke mana",
  },
  about: {
    label: "Tentang",
    headline: {
      line1: "Siapa yang",
      keyword: "mengetik",
      afterKeyword: "?",
    },
    intro: (name: string) =>
      `Saya ${name} — pengembang muda yang mulai tertarik dengan pemrograman dengan membongkar situs web untuk melihat cara kerjanya, dan tidak pernah benar-benar berhenti.`,
    paragraph2:
      "Saat ini saya kebanyakan membuat untuk browser: aplikasi kecil, mainan interaktif, dan sesekali alat untuk memecahkan masalah saya sendiri. Saya peduli pada detail yang lebih dirasakan daripada dilihat — timing saat hover, pergerakan tombol, dan apakah sebuah halaman tetap masuk akal hanya dengan keyboard.",
    paragraph3:
      "Saya masih baru di bidang ini, dan saya suka begitu. Semua yang ada di sini saya buat untuk mempelajari sesuatu, dan saya mencatat apa yang diajarkan tiap proyek kepada saya.",
    portraitAlt: (name: string) => `Potret ${name}`,
    journeyLabel: "$ git log --graph",
    journeyTitle: "Bagaimana saya sampai di sini.",
    journeyBody:
      "Bukan jalur lurus. Dasar-dasarnya ada di main, dengan beberapa cabang untuk hal-hal yang terus saya utak-atik.",
    branchNotes: {
      main: "dasar-dasarnya",
      "creative-coding": "bereksperimen",
      "3d": "masih berkembang",
    },
    commits: {
      a1f3c0e: {
        message: "init: lihat-source pada semuanya",
        body: "Semuanya bermula dari klik kanan, View Source, dan banyak kebingungan. Halaman pertama saya punya spanduk berjalan dan latar yang terang sampai menyilaukan. Buruk sekali. Saya pun ketagihan.",
      },
      b72d914: {
        message: "feat: javascript, akhirnya",
        body: "Tombol yang benar-benar melakukan sesuatu. Daftar tugas, lalu daftar tugas lagi, dan kalkulator yang kebanyakan menghitung dengan benar.",
      },
      c08e5aa: {
        message: "feat(play): sketsa canvas pertama",
        body: "Lalu saya menemukan creative coding. Lingkaran yang mengikuti mouse terasa seperti sihir, dan saya tidak yakin pernah pulih darinya.",
      },
      d4419bf: {
        message: "refactor: pelajari dasar-dasarnya dengan benar",
        body: "Saya kembali ke hal-hal yang saya lewatkan: HTML semantik, kaskade, aksesibilitas, dan cara browser benar-benar menggambar sebuah frame.",
      },
      e9a07c2: {
        message: "feat(3d): halo, kubus",
        body: "Three.js, kubus berputar, lalu pencahayaan, lalu sejumlah malam yang tidak masuk akal yang dihabiskan untuk satu bayangan lembut.",
      },
      f35b1d8: {
        message: "feat: typescript + react",
        body: "Tipe mengubah “saya harap ini berhasil” menjadi “saya tahu kenapa ini berhasil”. Komponen mengubah cara saya memikirkan antarmuka.",
      },
      "07cc4e1": {
        message: "merge: main ke dalam keterampilan",
        body: "Saya berhenti memisahkan eksperimen dan proyek “serius”. Antarmuka yang paling saya sukai memuat keduanya.",
      },
      HEAD: {
        message: "wip: apa pun yang menyusul",
        body: "Saat ini itu shader, sistem desain, dan menulis apa yang saya pelajari. Cabang 3D masih terbuka.",
      },
    },
    skillsEyebrow: "Keahlian & alat",
    skillsTitle: "Tata letak harian.",
    skillsBody:
      "Setiap tombol adalah hal yang benar-benar saya pakai. Warna dan jumlah titik menunjukkan seberapa nyaman saya menggunakannya — tanpa persentase buatan.",
    skillRowLabels: {
      languages: "Bahasa pemrograman",
      libraries: "Pustaka",
      tools: "Alat & praktik",
    },
    levels: {
      daily: { label: "Andalan harian", blurb: "Saya menggunakannya tanpa berpikir" },
      comfortable: { label: "Nyaman", blurb: "Bisa saya pakai untuk membangun, dokumentasi di dekatnya" },
      learning: { label: "Sedang belajar", blurb: "Sedang saya latih" },
    },
    skillNotes: {
      HTML: "Utamakan semantik. Dokumen yang baik melakukan setengah kerja aksesibilitas untuk Anda.",
      CSS: "Grid, custom properties, dan waktu yang terlalu lama dihabiskan untuk kurva easing.",
      JS: "Tempat semuanya dimulai. Saya masih suka menuliskannya tanpa framework sama sekali.",
      TS: "Tempat sebagian besar pemikiran saya terjadi sekarang. Tipe adalah catatan untuk saya di masa depan.",
      Py: "Skrip, scraper, dan apa pun yang perlu selesai sore ini juga.",
      GLSL: "Shader. Setiap yang saya tulis rusak sampai, tiba-tiba, tidak lagi.",
      Rs: "Pelan-pelan menyelesaikan bukunya. Compiler dan saya mulai berteman.",
      React: "Komponen mengubah cara saya memikirkan antarmuka. Situs ini dibangun dengannya.",
      Vite: "Cepat sampai saya lupa keberadaannya — justru itu gunanya.",
      Tw: "Token desain masuk, jarak yang konsisten keluar.",
      Three: "Menjalankan papan tombol 3D di halaman utama. Pencahayaan masih bagian tersulit.",
      Motion: "Spring dan transisi halaman. Saya sedang belajar kapan sebaiknya tidak beranimasi.",
      Node: "API kecil dan skrip build. Cukup untuk berguna.",
      Astro: "Saya coba untuk situs berisi konten, di mana mengirim lebih sedikit JavaScript itu penting.",
      Git: "Commit kecil, pesan jujur. Kebanyakan.",
      Figma: "Di sini saya sketsa tata letak dan skala tipografi sebelum menyentuh kode.",
      A11y: "Jalur keyboard, fokus, kontras, dan reduced motion. Dicek saat membangun, bukan setelahnya.",
      Sh: "Nyaman sampai bisa tinggal di dalamnya. Dotfiles saya selalu belum selesai.",
      Test: "Membangun kebiasaan dengan Vitest. Menulis tes lebih dulu masih terasa terbalik.",
      Bl: "Memodel bentuk-bentuk sederhana untuk dibawa ke browser.",
    },
    interestsEyebrow: "Di luar jam kerja",
    interestsTitle: "Hal-hal yang saya dalami.",
    interests: {
      keyboards: {
        title: "Keyboard mekanis",
        body: "Ya, jelas. Saya suka alat yang bisa dibongkar. Merakit keyboard pertama saya mengajarkan kesabaran lebih dari tutorial mana pun.",
      },
      creative: {
        title: "Creative coding",
        body: "Sketsa yang tidak punya tujuan selain terlihat bagus. Setengah matematika yang saya tahu muncul karena ingin sebuah garis bergoyang dengan benar.",
      },
      colour: {
        title: "Warna & tipografi",
        body: "Saya bisa menghabiskan satu sore hanya untuk palet atau spesimen huruf. Kebanyakan antarmuka adalah tipografi yang berperilaku baik.",
      },
      "open-source": {
        title: "Open source",
        body: "Membaca kode orang lain adalah kursus gratis terbaik yang ada. Saya terus bertahap dari memperbaiki typo ke memperbaiki bug.",
      },
      jams: {
        title: "Game jam & pixel art",
        body: "Game kecil dengan ruang lingkup kecil. Batasan itu menyenangkan kalau tidak ada yang menilai.",
      },
      a11y: {
        title: "Aksesibel sejak awal",
        body: "Kalau keyboard tidak bisa menjangkaunya, pekerjaannya belum selesai. Saya menguji dengan Tab sebelum menguji dengan mouse.",
      },
    },
    nextEyebrow: "Berikutnya",
    nextDoor: {
      title: "Lihat karya saya",
      note: "Enam proyek kecil, dua bisa Anda coba.",
    },
    skillBoard: {
      selectedKey: "Tombol terpilih",
      hint: "Arahkan, fokus, atau ketuk tombol mana pun",
      keyAria: (name: string, level: string) => `${name}: ${level}`,
    },
    gitGraph: {
      youAreHere: "Anda di sini",
    },
  },
  portfolio: {
    label: "Portofolio",
    headline: {
      line1: "Hal-hal",
      beforeKeyword: "yang saya ",
      keyword: "buat",
      afterKeyword: ".",
    },
    intro:
      "Enam proyek kecil. Ada yang berguna, ada yang sekadar menyenangkan untuk diutak-atik. Masing-masing mengajari saya sesuatu, dan saya sudah menuliskannya.",
    filterAria: "Saring proyek berdasarkan jenis",
    kinds: {
      web: "Aplikasi web",
      creative: "Kreatif",
      tool: "Alat",
    },
    all: "Semua",
    showing: (visible: number, total: number) => `Menampilkan ${visible} dari ${total} proyek`,
    projectsAria: "Proyek",
    nextEyebrow: "Suka dengan yang Anda lihat?",
    nextDoor: {
      title: "Sapa saya",
      note: "Pertanyaan, masukan untuk kode saya, atau sekadar rekomendasi keyboard.",
    },
  },
  contact: {
    label: "Kontak",
    headline: {
      line1: "Sapa",
      beforeKeyword: "",
      keyword: "halo",
      afterKeyword: ".",
    },
    intro:
      "Pertanyaan, ide, masukan untuk kode saya, rekomendasi keyboard — semuanya dipersilakan. Saya membaca semuanya dan biasanya membalas dalam beberapa hari.",
    directTitle: "Atau hubungi saya langsung",
    emailLabel: "Email",
    copied: "Tersalin",
    copyAddress: "Salin alamat",
    openEmailApp: "Buka aplikasi email",
    copiedStatus: "Alamat email disalin ke papan klip",
    opensNewTab: "(membuka tab baru)",
    form: {
      note: "Semua kolom wajib diisi.",
      nameLabel: "Nama Anda",
      emailLabel: "Email Anda",
      topicLegend: "Tentang apa?",
      messageLabel: "Pesan",
      topicLabels: {
        project: "Sebuah proyek",
        feedback: "Masukan",
        hi: "Sekadar menyapa",
      },
      subjectFrom: (name: string) => ` — dari ${name}`,
      validation: {
        nameRequired: "Tuliskan nama Anda agar saya tahu siapa yang menulis.",
        nameShort: "Nama itu terlalu pendek — tambahkan setidaknya 2 karakter.",
        emailRequired: "Tambahkan alamat email agar saya bisa membalas.",
        emailInvalid: "Alamat ini belum lengkap — cek apakah ada salah ketik (nama@example.com).",
        messageRequired: "Tulis pesan sebelum mengirim.",
        messageShort: (missing: number) => `Tambahkan sedikit detail lagi — ${missing} karakter lagi.`,
        messageLong: (over: number, max: string) =>
          `Pesan Anda ${over} karakter lebih panjang dari batas ${max} karakter — pangkas sedikit.`,
        summary: (count: number) => `${count} kolom perlu diperiksa sebelum pesan bisa dikirim.`,
      },
      sending: "Mengirim…",
      send: "Kirim pesan",
      mailtoNote: "Membuka draf siap kirim di aplikasi email Anda. Tidak ada yang disimpan di situs ini.",
      failed: (email: string) =>
        `Pesan gagal dikirim — koneksi terputus atau layanan formulir sedang bermasalah. Pesan Anda masih tersimpan di sini: coba lagi, atau kirim email langsung ke ${email}.`,
      done: {
        sent: "Pesan terkirim.",
        draft: "Draf Anda sudah siap.",
        sentBody: (name: string, email: string) =>
          `Terima kasih, ${name}. Pesannya sudah masuk kotak masuk saya, dan saya akan membalas ke ${email}.`,
        draftBody: (name: string, email: string) =>
          `Terima kasih, ${name}. Aplikasi email Anda seharusnya sekarang menampilkan pesan ke ${email} berisi semua yang Anda tulis. Tekan kirim di sana, dan pesannya akan segera sampai.`,
        nothingOpened: "Tidak ada yang terbuka?",
        nothingOpenedBody: "Salin pesan Anda dan tempel ke email apa pun yang ditujukan ke alamat di atas.",
        copyMessage: "Salin pesan saya",
        openDraft: "Buka draf lagi",
        copiedStatus: "Pesan disalin ke papan klip",
        writeAnother: "Tulis lagi",
      },
    },
  },
  projectDetail: {
    allProjects: "Semua proyek",
    fallback: "Proyek",
    factsAria: "Info proyek",
    builtWith: "Dibuat dengan",
    links: "Tautan",
    sourceOnGitHub: "Kode di GitHub",
    liveDemoFallback: "Demo langsung",
    opensNewTab: "(membuka tab baru)",
    noHostedDemo: "Belum ada demo daring untuk proyek ini — kode sumbernya adalah tempat terbaik untuk melihatnya.",
    demoEyebrow: "Demo langsung",
    demoTitle: "Silakan dicoba.",
    nextProject: "Proyek berikutnya",
  },
  projectCard: {
    source: "Sumber",
    sourceAria: (title: string) => `${title} di GitHub (membuka tab baru)`,
    liveDemo: "Demo langsung",
    tryLive: "Coba langsung",
    liveAria: (title: string) => `dari ${title}`,
    technologiesAria: "Teknologi",
    cursorLabel: "Buka",
  },
  notFound: {
    eyebrow: "404",
    metaLabel: "Tersesat?",
    headline: {
      line1: "Tombol itu",
      beforeKeyword: "tidak ",
      keyword: "terpetakan",
      afterKeyword: ".",
    },
    body: "Tidak ada halaman di alamat ini. Mungkin sudah dipindahkan, atau tautannya salah ketik.",
    backHome: "Kembali ke beranda",
    seeProjects: "Lihat proyek",
  },
  footer: {
    thanks: "Terima kasih sudah menyusuri.",
    builtBy: (name: string) =>
      `Dirancang dan dibangun oleh ${name} dengan React, TypeScript, dan Three.js. Tanpa pelacak, tanpa cookie.`,
    elsewhere: "Di tempat lain",
    shortcuts: "Pintasan keyboard",
    on: "Aktif",
    off: "Nonaktif",
    shortcutsBeforeT: "berpindah halaman, ",
    shortcutsAfterT: "mengganti tema.",
    backToTop: "Kembali ke atas",
  },
  macroPad: {
    aria:
      "Bantalan makro 3D. Tombol-tombolnya mengulang navigasi situs: 1 Beranda, 2 Tentang, 3 Portofolio, 4 Kontak, T mengganti tema, S mengganti warna tombol, dan Enter membuka proyek.",
    keyLabels: {
      home: "BERANDA",
      about: "TENTANG",
      portfolio: "PORTO",
      contact: "HALO",
      theme: "TEMA",
      swap: "GANTI",
      enter: "LIHAT PROYEK",
    },
    themeToLight: "TERANG",
    themeToDark: "GELAP",
  },
  demos: {
    hueShuffle: {
      copyAria: (index: number, hex: string) => `Salin warna ${index + 1}, ${hex}`,
      lockAria: (locked: boolean, index: number) =>
        `${locked ? "Buka kunci" : "Kunci"} warna ${index + 1}`,
      copied: "Tersalin",
      status: (ok: boolean, hex: string) =>
        ok ? `Tersalin ${hex}` : `Gagal menyalin — warnanya ${hex}`,
      hint: "Klik warna untuk menyalin kode heksanya. Kunci warna yang ingin Anda pertahankan.",
      shuffle: "Acak",
    },
    drift: {
      canvasAria:
        "Sketsa generatif: ratusan garis tipis berwarna pastel yang mengalir mengikuti arus melengkung.",
      hint: "Arahkan pointer ke dalam sketsa untuk membelokkan arus di sekitarnya.",
      newField: "Arus baru",
      pause: "Jeda",
      play: "Putar",
    },
  },
  projects: {
    "soft-keys": {
      status: "Tampil di halaman utama",
      tagline: "Papan makro 3D yang benar-benar bisa ditekan. Itu yang ada di halaman utama.",
      summary:
        "Papan tombol mekanis kecil yang dirender dengan WebGL, di mana setiap tombol terhubung ke sesuatu yang nyata: empat untuk navigasi, satu mengganti tema, satu mengganti skema warna, dan knob berputar saat Anda scroll.",
      liveLabel: "Tekan di halaman utama",
      sections: [
        {
          heading: "Apa itu",
          body: "Saya ingin hal pertama di situs saya menjadi sesuatu yang bisa disentuh, bukan dibaca. Papan makro terasa pas: cukup kecil untuk saya model sendiri, dan setiap tombol bisa melakukan pekerjaan nyata alih-alih jadi hiasan.",
        },
        {
          heading: "Cara dibuatnya",
          body: "Setiap tutup tombol adalah kotak membulat dengan simpul bagian atas ditarik ke dalam agar membentuk kemiringan yang terukir. Hurufnya digambar ke canvas 2D lalu dipakai sebagai tekstur, sehingga tetap tajam dan menggunakan font yang sama dengan situs. Raycaster mengubah posisi pointer menjadi tekanan tombol, dan pegas kecil memberi tiap tombol pergerakannya.",
        },
        {
          heading: "Yang saya pelajari",
          body: "Menerangi warna pastel lebih sulit dari kelihatannya: terlalu banyak cahaya dan semuanya memutih, terlalu sedikit dan warnanya jadi keruh. Saya juga belajar bahwa menghentikan loop render saat canvas tidak terlihat adalah cara paling murah untuk meningkatkan performa.",
        },
      ],
    },
    "hue-shuffle": {
      status: "Bisa dicoba di bawah",
      tagline: "Pembuat palet yang hanya membagi warna pastel.",
      summary:
        "Lima warna setiap kali, selalu lembut, selalu saling terkait. Kunci yang Anda suka, acak sisanya, klik salah satu untuk menyalin kode heksanya.",
      liveLabel: "Coba mainkan",
      sections: [
        {
          heading: "Apa itu",
          body: "Saya terus membuka alat warna besar hanya untuk mencari lima warna yang cocok satu sama lain. Hue Shuffle melakukan persis itu. Ia memilih warna dasar, menyebarkan sisanya dengan aturan harmoni sederhana, lalu menjaga saturasi dan kecerahan tetap dalam rentang pastel yang sempit.",
        },
        {
          heading: "Cara dibuatnya",
          body: "Warna dibuat dalam HSL karena batasan pastel mudah diungkapkan di sana, lalu diubah ke heksadesimal untuk disalin. Warna yang terkunci dilewati saat pengacakan. Teks di setiap warna selalu memakai tinta gelap yang sama, jadi saya hanya perlu memastikan warnanya cukup terang untuk dibaca.",
        },
        {
          heading: "Yang saya pelajari",
          body: "Acak-acakan jarang menjadi apa yang orang inginkan. Palet yang benar-benar acak terlihat buruk; aturan justru membuatnya terasa lebih mengejutkan. Alat ini juga yang saya pakai untuk memilih warna situs ini.",
        },
      ],
    },
    drift: {
      status: "Bisa dicoba di bawah",
      tagline: "Ratusan partikel mengikuti arus yang tak terlihat, sampai Anda mengaduknya.",
      summary:
        "Sketsa flow-field untuk canvas 2D. Partikel mengikuti medan sudut yang tak terlihat dan meninggalkan jejak lembut. Arahkan pointer ke dalamnya dan arus akan membelok di sekitar Anda.",
      liveLabel: "Aduk",
      sections: [
        {
          heading: "Apa itu",
          body: "Sketsa creative coding pertama yang terus saya kunjungi lagi. Tidak ada tujuannya. Ia hanya menggambar, perlahan, dan tidak pernah benar-benar sama dua kali.",
        },
        {
          heading: "Cara dibuatnya",
          body: "Setiap titik di canvas punya sudut yang dihitung dari beberapa gelombang sinus yang saling bertumpang tindih. Tiap partikel membaca sudut di bawahnya, melangkah kecil ke arah itu, lalu menggambar garis pendek. Alih-alih membersihkan canvas tiap frame, saya melukis persegi panjang hampir transparan di atasnya — itulah yang menciptakan jejak.",
        },
        {
          heading: "Yang saya pelajari",
          body: "Di sini trigonometri akhirnya masuk akal bagi saya, karena kesalahannya langsung terlihat. Ini juga mengajarkan saya untuk berhenti beranimasi saat tidak ada yang melihat: sketsanya berhenti di luar layar dan mulai dalam keadaan jeda jika Anda memilih reduced motion.",
        },
      ],
    },
    "commit-garden": {
      status: "Sedang dikerjakan",
      tagline: "Mengubah satu tahun commit menjadi kebun kecil — satu tanaman untuk tiap minggu sibuk.",
      summary:
        "Cara lain melihat grafik kontribusi. Alih-alih kotak hijau, setiap minggu menumbuhkan tanaman yang tinggi dan bunganya bergantung pada seberapa banyak Anda menyelesaikan pekerjaan.",
      liveLabel: "Lihat di GitHub",
      sections: [
        {
          heading: "Apa itu",
          body: "Grafik kontribusi membuat saya merasa bersalah saat minggu saya sepi. Saya ingin tampilan di mana bulan yang lambat tetap terlihat hidup, hanya saja lebih kecil.",
        },
        {
          heading: "Cara dibuatnya",
          body: "Ia mengambil data kontribusi publik, mengelompokkannya per minggu, lalu memetakan tiap minggu ke beberapa parameter tanaman: tinggi batang, jumlah daun, dan apakah ia berbunga. Semuanya digambar dengan SVG agar kebun tetap tajam di ukuran mana pun dan bisa diekspor.",
        },
        {
          heading: "Sampai mana",
          body: "Data dan gambarnya sudah berjalan. Yang tersisa adalah penanganan batas laju dan tampilan kosong yang lebih ramah untuk akun baru. Proyek ini paling banyak mengajari saya soal bekerja dengan API orang lain.",
        },
      ],
    },
    "pocket-forecast": {
      status: "Alat pribadi",
      tagline: "Halaman cuaca yang menjawab satu pertanyaan: apakah saya perlu jaket?",
      summary:
        "Kebanyakan aplikasi cuaca memberi saya dua belas angka saat saya hanya ingin ya atau tidak. Ini memberi satu kalimat lebih dulu, dan angka hanya kalau saya memintanya.",
      liveLabel: "Lihat di GitHub",
      sections: [
        {
          heading: "Apa itu",
          body: "Satu halaman yang saya simpan di layar utama ponsel. Ia membaca perkiraan beberapa jam ke depan dan mengubahnya menjadi satu kalimat sederhana, dengan detailnya tersimpan di bawah.",
        },
        {
          heading: "Cara dibuatnya",
          body: "Tanpa framework. Hanya satu file HTML, satu stylesheet, dan satu modul TypeScript kecil. Service worker menyimpan perkiraan terakhir agar tetap terbuka tanpa sinyal, dan memberi tahu usia data saat itu terjadi.",
        },
        {
          heading: "Yang saya pelajari",
          body: "Menulis kalimatnya lebih sulit daripada mengambil datanya. Memutuskan apa yang termasuk 'cuaca jaket' berarti benar-benar memikirkan ambang batas, angin, dan hujan sekaligus — yang berujung pada mesin aturan kecil.",
        },
      ],
    },
    "tab-tidy": {
      status: "Alat pribadi",
      tagline: "Ekstensi browser yang diam-diam mengelompokkan empat puluh tab sesuai apa yang sedang Anda kerjakan.",
      summary:
        "Satu klik mengurutkan jendela saat ini ke dalam grup bernama berdasarkan situs dan topik. Satu klik lagi membatalkannya, karena kadang kekacauan itu justru berguna.",
      liveLabel: "Lihat di GitHub",
      sections: [
        {
          heading: "Apa itu",
          body: "Saya penimbun tab. Alih-alih memperbaiki sifat itu, saya menulis ekstensi yang membuat tumpukannya lebih mudah dijalani.",
        },
        {
          heading: "Cara dibuatnya",
          body: "Ia membaca tab yang terbuka, mengelompokkan berdasarkan domain lalu kata yang sama di judul, dan memakai API tab-groups browser untuk memberi warna dan label tiap kelompok. Susunan sebelumnya disimpan agar pembatalannya persis.",
        },
        {
          heading: "Yang saya pelajari",
          body: "Ekstensi punya model izin yang sangat berbeda dari halaman web, dan meminta sesedikit mungkin membentuk seluruh desainnya. Ia hanya melihat judul dan URL tab, dan tidak ada yang keluar dari browser.",
        },
      ],
    },
  },
};

export const translations = { en, id } as const;
