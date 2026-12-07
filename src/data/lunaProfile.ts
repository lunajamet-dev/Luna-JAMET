export type Language = "fr" | "en" | "es";

export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  period: string;
  highlights: string[];
}

export interface EducationItem {
  degree: string;
  school: string;
  period: string;
  highlights: string[];
}

export interface LocalizedContent {
  nav: {
    wonny: string;
    experience: string;
    education: string;
    contact: string;
    cvAction: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    voiceMeta: string;
  };
  voice: {
    startCall: string;
    connecting: string;
    endCall: string;
    mute: string;
    unmute: string;
    statusIdle: string;
    statusConnecting: string;
    statusListening: string;
    statusSpeaking: string;
    statusMuted: string;
    statusError: string;
    placeholderInput: string;
    sendText: string;
    transcriptTitle: string;
    transcriptEmpty: string;
    youLabel: string;
    wonnyLabel: string;
    promptsTitle: string;
    prompts: string[];
    micHint: string;
  };
  metrics: Array<{ label: string; value: string }>;
  profileSection: {
    title: string;
    lead: string;
    projectLabel: string;
    projectTitle: string;
  };
  experienceSection: {
    title: string;
    items: ExperienceItem[];
  };
  educationSection: {
    title: string;
    items: EducationItem[];
  };
  skillsSection: {
    title: string;
    groups: Array<{ label: string; value: string }>;
    languagesTitle: string;
    languages: Array<{ name: string; level: string }>;
    interestsTitle: string;
    interests: Array<{ label: string; value: string }>;
  };
  contactSection: {
    title: string;
    subtitle: string;
    downloadCv: string;
    emailLabel: string;
    phoneLabel: string;
    locationLabel: string;
    linkedinLabel: string;
  };
  footer: {
    copyright: string;
  };
}

export const LUNA_CONTACT = {
  name: "Luna Jamet",
  phone: "+33 7 83 64 28 34",
  phoneHref: "tel:+33783642834",
  email: "lunajamet2@gmail.com",
  emailHref: "mailto:lunajamet2@gmail.com",
  linkedin: "linkedin.com/in/lunajamet",
  linkedinHref: "https://www.linkedin.com/in/lunajamet",
  location: "Paris, France",
  cvUrl: "/assets/aistudio/CV_DV_2026_c44c68ce.pdf",
};

export const CONTENT: Record<Language, LocalizedContent> = {
  fr: {
    nav: {
      wonny: "Wonny",
      experience: "Parcours",
      education: "Formation",
      contact: "Contact",
      cvAction: "Voir le CV",
    },
    hero: {
      eyebrow: "Assistant vocal de Luna Jamet · Français · English · Español",
      title: "Bonjour, je suis Wonny.",
      subtitle:
        "Je vous présente le parcours de Luna Jamet en marketing digital, CRM et relation client dans les secteurs du luxe et de la mode. Posez-moi vos questions à voix haute ou par écrit.",
      voiceMeta: "Voix professionnelle · Réponse en temps réel",
    },
    voice: {
      startCall: "Parler à Wonny",
      connecting: "Connexion…",
      endCall: "Terminer",
      mute: "Couper le micro",
      unmute: "Réactiver le micro",
      statusIdle: "Prête à vous écouter",
      statusConnecting: "Connexion en cours",
      statusListening: "À l’écoute",
      statusSpeaking: "Wonny vous répond",
      statusMuted: "Microphone coupé",
      statusError: "Connexion interrompue",
      placeholderInput: "Écrire une question à Wonny…",
      sendText: "Envoyer",
      transcriptTitle: "Transcription en direct",
      transcriptEmpty: "Démarrez la conversation pour échanger avec Wonny en français, anglais ou espagnol.",
      youLabel: "Vous",
      wonnyLabel: "Wonny",
      promptsTitle: "Questions rapides",
      prompts: [
        "Présente-moi Luna en quelques mots.",
        "Quelle a été son expérience CRM chez Marionnaud ?",
        "Quelles sont ses disponibilités pour son alternance ?",
      ],
      micHint: "Autorisez l’accès au microphone pour converser en direct.",
    },
    metrics: [
      { label: "Alternance", value: "Septembre 2026" },
      { label: "Durée", value: "12 mois" },
      { label: "Rythme", value: "3 sem. / 1 sem." },
      { label: "Anglais TOEIC", value: "875 / 990" },
    ],
    profileSection: {
      title: "Profil",
      lead: "Étudiante en cinquième année d’école de commerce à l’ESCE Paris, spécialisation marketing digital. Expérience en gestion de campagnes CRM, emailing et SMS, ainsi qu’en relation client dans les maisons de luxe et de mode. Maîtrise d’Excel, Canva, Photoshop et du Pack Office.",
      projectLabel: "Projet personnel",
      projectTitle: "Création d’un site B2C en marketplace",
    },
    experienceSection: {
      title: "Expérience professionnelle",
      items: [
        {
          role: "Chargée de clientèle",
          company: "Marquetis, Agence de publicité",
          location: "Paris",
          period: "Janvier 2026 — Février 2026",
          highlights: [
            "Gestion et suivi de la relation client dans un centre de contact, avec un objectif de satisfaction et de fidélisation.",
            "Identification des besoins clients et résolution de problématiques.",
            "Suivi des dossiers et mise à jour des bases de données.",
            "Contribution à la qualité de service et à l’expérience client.",
          ],
        },
        {
          role: "Assistante Chef de Projet CRM",
          company: "Marionnaud — Siège Paris Bourse",
          location: "Paris",
          period: "Août 2024 — Décembre 2024",
          highlights: [
            "Analyse des campagnes emailing et SMS pour optimiser leur performance.",
            "Mise en place d’un reporting sur les résultats des campagnes CRM.",
            "Collaboration avec les équipes marketing, création et logistique.",
            "Création de campagnes basées sur des briefs fournis par les agences partenaires, avec échanges réguliers jusqu’à la finalisation des projets.",
          ],
        },
        {
          role: "Stagiaire puis Vendeuse",
          company: "NATAN, Maison de Haute Couture et de Prêt-à-Porter",
          location: "Paris",
          period: "Juin 2023",
          highlights: [
            "Marketing, gestion des stocks et vente.",
            "Organisation du défilé de la Fashion Week.",
            "Développement des compétences en négociation, sens de l’équipe et service client.",
          ],
        },
        {
          role: "Hôtesse",
          company: "DSD, Cabinet d’Intérim Luxe et Événementiel",
          location: "Paris",
          period: "Depuis Novembre 2022",
          highlights: [
            "Plus de 60 missions et 100 heures en magasins de luxe et lieux d’exception, dont Louis Vuitton, Cartier, Breguet et Capgemini.",
            "Accueil, orientation et service client avec sens de l’intelligence relationnelle et flexibilité.",
          ],
        },
      ],
    },
    educationSection: {
      title: "Formation",
      items: [
        {
          degree: "International Business Track — Bac+5",
          school: "ESCE Paris",
          period: "2022 — 2027",
          highlights: [
            "6 mois à l’Universidad Europea de Valence, Espagne : projet d’équipe sur la mise en avant de marques à travers les réseaux sociaux.",
            "4 mois à Baruch College, CUNY, New York : projets présentés au siège des Nations Unies.",
          ],
        },
      ],
    },
    skillsSection: {
      title: "Compétences & Langues",
      groups: [
        { label: "Outils", value: "Excel, Word, Canva, Photoshop, Pack Office" },
        { label: "Marketing", value: "Campagnes CRM, emailing et SMS, reporting, gestion de projet" },
        { label: "Relationnel", value: "Relation client, négociation, travail en équipe, sens du service" },
      ],
      languagesTitle: "Langues",
      languages: [
        { name: "Français", level: "Langue maternelle" },
        { name: "Anglais", level: "Niveau B2 professionnel · TOEIC 875/990 (2025)" },
        { name: "Espagnol", level: "Niveau B1" },
      ],
      interestsTitle: "Centres d’intérêt",
      interests: [
        {
          label: "Voyages",
          value: "Martinique, Portugal, Espagne, Irlande, République Dominicaine, Mexique, Grèce, Italie, États-Unis",
        },
        {
          label: "Sports & Musique",
          value: "Natation, fitness · Flûte traversière (3 ans de Conservatoire)",
        },
      ],
    },
    contactSection: {
      title: "Échanger avec Luna",
      subtitle: "Disponible à partir de septembre 2026 pour une alternance de 12 mois en marketing digital ou CRM.",
      downloadCv: "Télécharger le CV (PDF)",
      emailLabel: "E-mail",
      phoneLabel: "Téléphone",
      locationLabel: "Localisation",
      linkedinLabel: "LinkedIn",
    },
    footer: {
      copyright: "Luna Jamet · Paris · Assistant vocal Wonny",
    },
  },
  en: {
    nav: {
      wonny: "Wonny",
      experience: "Experience",
      education: "Education",
      contact: "Contact",
      cvAction: "View Resume",
    },
    hero: {
      eyebrow: "Luna Jamet’s Voice Assistant · Français · English · Español",
      title: "Hello, I am Wonny.",
      subtitle:
        "I present Luna Jamet’s background in digital marketing, CRM, and luxury client relations. Speak with me live or send a message in English, French, or Spanish.",
      voiceMeta: "Professional voice · Real-time conversation",
    },
    voice: {
      startCall: "Talk to Wonny",
      connecting: "Connecting…",
      endCall: "End call",
      mute: "Mute mic",
      unmute: "Unmute mic",
      statusIdle: "Ready to speak",
      statusConnecting: "Connecting session",
      statusListening: "Listening",
      statusSpeaking: "Wonny is speaking",
      statusMuted: "Microphone muted",
      statusError: "Connection issue",
      placeholderInput: "Type a question for Wonny…",
      sendText: "Send",
      transcriptTitle: "Live transcript",
      transcriptEmpty: "Start the conversation to talk with Wonny in English, French, or Spanish.",
      youLabel: "You",
      wonnyLabel: "Wonny",
      promptsTitle: "Suggested questions",
      prompts: [
        "Introduce Luna in a few sentences.",
        "Tell me about her CRM role at Marionnaud.",
        "What is her availability for a 2026 apprenticeship?",
      ],
      micHint: "Allow microphone access for live voice conversation.",
    },
    metrics: [
      { label: "Apprenticeship", value: "September 2026" },
      { label: "Duration", value: "12 months" },
      { label: "Schedule", value: "3 wks / 1 wk" },
      { label: "English TOEIC", value: "875 / 990" },
    ],
    profileSection: {
      title: "Profile",
      lead: "Fifth-year Business School student at ESCE Paris specializing in digital marketing. Hands-on experience managing CRM, email, and SMS campaigns as well as luxury and fashion client relations. Proficient in Excel, Canva, Photoshop, and Microsoft Office.",
      projectLabel: "Personal project",
      projectTitle: "Creation of a B2C marketplace website",
    },
    experienceSection: {
      title: "Professional Experience",
      items: [
        {
          role: "Client Relations Specialist",
          company: "Marquetis, Advertising Agency",
          location: "Paris",
          period: "January 2026 — February 2026",
          highlights: [
            "Managed and followed up on client relationships in a contact center focused on satisfaction and retention.",
            "Identified client needs and resolved issues.",
            "Tracked client files and updated databases.",
            "Contributed to service quality and overall client experience.",
          ],
        },
        {
          role: "Assistant CRM Project Manager",
          company: "Marionnaud — Paris Bourse Headquarters",
          location: "Paris",
          period: "August 2024 — December 2024",
          highlights: [
            "Analyzed email and SMS campaigns to optimize performance.",
            "Implemented CRM campaign performance reporting.",
            "Collaborated across marketing, creative, and logistics teams.",
            "Built campaigns from partner agency briefs with regular follow-ups through project completion.",
          ],
        },
        {
          role: "Intern & Sales Associate",
          company: "NATAN, Haute Couture & Ready-to-Wear House",
          location: "Paris",
          period: "June 2023",
          highlights: [
            "Supported marketing, inventory management, and retail sales.",
            "Assisted in organizing the Paris Fashion Week runway show.",
            "Strengthened negotiation, teamwork, and client service skills.",
          ],
        },
        {
          role: "Luxury & Events Hostess",
          company: "DSD, Luxury & Events Staffing Agency",
          location: "Paris",
          period: "Since November 2022",
          highlights: [
            "Completed 60+ assignments and 100+ hours in luxury boutiques and flagship venues including Louis Vuitton, Cartier, Breguet, and Capgemini.",
            "Delivered guest welcome, orientation, and refined client service with interpersonal agility.",
          ],
        },
      ],
    },
    educationSection: {
      title: "Education",
      items: [
        {
          degree: "International Business Track — Master (Bac+5)",
          school: "ESCE Paris",
          period: "2022 — 2027",
          highlights: [
            "6 months at Universidad Europea de Valencia, Spain: team project promoting brands across social media.",
            "4 months at Baruch College, CUNY, New York: presented projects at the United Nations headquarters.",
          ],
        },
      ],
    },
    skillsSection: {
      title: "Skills & Languages",
      groups: [
        { label: "Tools", value: "Excel, Word, Canva, Photoshop, Microsoft Office" },
        { label: "Marketing", value: "CRM campaigns, emailing & SMS, reporting, project management" },
        { label: "Interpersonal", value: "Client relations, negotiation, teamwork, service mindset" },
      ],
      languagesTitle: "Languages",
      languages: [
        { name: "French", level: "Native" },
        { name: "English", level: "Professional B2 · TOEIC 875/990 (2025)" },
        { name: "Spanish", level: "Intermediate B1" },
      ],
      interestsTitle: "Interests",
      interests: [
        {
          label: "Travel",
          value: "Martinique, Portugal, Spain, Ireland, Dominican Republic, Mexico, Greece, Italy, United States",
        },
        {
          label: "Sports & Music",
          value: "Swimming, fitness · Transverse flute (3 years at Conservatory)",
        },
      ],
    },
    contactSection: {
      title: "Connect with Luna",
      subtitle: "Available from September 2026 for a 12-month work-study apprenticeship in digital marketing or CRM.",
      downloadCv: "Download Resume (PDF)",
      emailLabel: "Email",
      phoneLabel: "Phone",
      locationLabel: "Location",
      linkedinLabel: "LinkedIn",
    },
    footer: {
      copyright: "Luna Jamet · Paris · Wonny Voice Assistant",
    },
  },
  es: {
    nav: {
      wonny: "Wonny",
      experience: "Trayectoria",
      education: "Formación",
      contact: "Contacto",
      cvAction: "Ver CV",
    },
    hero: {
      eyebrow: "Asistente de voz de Luna Jamet · Français · English · Español",
      title: "Hola, soy Wonny.",
      subtitle:
        "Presento el perfil de Luna Jamet en marketing digital, CRM y atención al cliente en los sectores del lujo y la moda. Puedes hablar conmigo en directo o escribirme en español, francés o inglés.",
      voiceMeta: "Voz profesional · Conversación en tiempo real",
    },
    voice: {
      startCall: "Hablar con Wonny",
      connecting: "Conectando…",
      endCall: "Finalizar",
      mute: "Silenciar micro",
      unmute: "Activar micro",
      statusIdle: "Lista para escucharte",
      statusConnecting: "Conectando sesión",
      statusListening: "Escuchando",
      statusSpeaking: "Wonny está hablando",
      statusMuted: "Micrófono silenciado",
      statusError: "Error de conexión",
      placeholderInput: "Escribe una pregunta para Wonny…",
      sendText: "Enviar",
      transcriptTitle: "Transcripción en directo",
      transcriptEmpty: "Inicia la conversación para hablar con Wonny en español, francés o inglés.",
      youLabel: "Tú",
      wonnyLabel: "Wonny",
      promptsTitle: "Preguntas sugeridas",
      prompts: [
        "Preséntame a Luna brevemente.",
        "Cuéntame su experiencia en CRM en Marionnaud.",
        "¿Cuál es su disponibilidad para la alternancia en 2026?",
      ],
      micHint: "Permite el acceso al micrófono para conversar en vivo.",
    },
    metrics: [
      { label: "Alternancia", value: "Septiembre 2026" },
      { label: "Duración", value: "12 meses" },
      { label: "Ritmo", value: "3 sem. / 1 sem." },
      { label: "Inglés TOEIC", value: "875 / 990" },
    ],
    profileSection: {
      title: "Perfil",
      lead: "Estudiante de quinto año en escuela de negocios (ESCE Paris), especializada en marketing digital. Experiencia en gestión de campañas CRM, emailing y SMS, y en relación con el cliente en lujo y moda. Dominio de Excel, Canva, Photoshop y Pack Office.",
      projectLabel: "Proyecto personal",
      projectTitle: "Creación de un sitio B2C en marketplace",
    },
    experienceSection: {
      title: "Experiencia profesional",
      items: [
        {
          role: "Responsable de atención al cliente",
          company: "Marquetis, Agencia de publicidad",
          location: "París",
          period: "Enero 2026 — Febrero 2026",
          highlights: [
            "Gestión y seguimiento de la relación con el cliente en centro de contacto orientada a la satisfacción y fidelización.",
            "Identificación de necesidades y resolución de incidencias.",
            "Seguimiento de expedientes y actualización de bases de datos.",
            "Contribución a la calidad del servicio y experiencia del cliente.",
          ],
        },
        {
          role: "Asistente de Jefe de Proyecto CRM",
          company: "Marionnaud — Sede Paris Bourse",
          location: "París",
          period: "Agosto 2024 — Diciembre 2024",
          highlights: [
            "Análisis de campañas de emailing y SMS para optimizar su rendimiento.",
            "Implementación de informes de resultados de campañas CRM.",
            "Colaboración con los equipos de marketing, creatividad y logística.",
            "Creación de campañas a partir de briefs de agencias asociadas con seguimiento continuo hasta la entrega final.",
          ],
        },
        {
          role: "Becaria y Vendedora",
          company: "NATAN, Casa de Alta Costura y Prêt-à-Porter",
          location: "París",
          period: "Junio 2023",
          highlights: [
            "Marketing, gestión de stock y ventas.",
            "Organización del desfile de la Fashion Week.",
            "Desarrollo de habilidades en negociación, trabajo en equipo y servicio al cliente.",
          ],
        },
        {
          role: "Azafata de Lujo y Eventos",
          company: "DSD, Agencia de Lujo y Eventos",
          location: "París",
          period: "Desde Noviembre 2022",
          highlights: [
            "Más de 60 misiones y 100 horas en boutiques de lujo y espacios exclusivos como Louis Vuitton, Cartier, Breguet y Capgemini.",
            "Recepción, orientación y atención al cliente con inteligencia relacional y flexibilidad.",
          ],
        },
      ],
    },
    educationSection: {
      title: "Formación",
      items: [
        {
          degree: "International Business Track — Máster (Bac+5)",
          school: "ESCE Paris",
          period: "2022 — 2027",
          highlights: [
            "6 meses en la Universidad Europea de Valencia, España: proyecto en equipo sobre promoción de marcas en redes sociales.",
            "4 meses en Baruch College, CUNY, Nueva York: proyectos presentados en la sede de las Naciones Unidas.",
          ],
        },
      ],
    },
    skillsSection: {
      title: "Competencias e Idiomas",
      groups: [
        { label: "Herramientas", value: "Excel, Word, Canva, Photoshop, Pack Office" },
        { label: "Marketing", value: "Campañas CRM, emailing y SMS, reporting, gestión de proyectos" },
        { label: "Relacional", value: "Atención al cliente, negociación, trabajo en equipo, vocación de servicio" },
      ],
      languagesTitle: "Idiomas",
      languages: [
        { name: "Francés", level: "Lengua materna" },
        { name: "Inglés", level: "Nivel B2 profesional · TOEIC 875/990 (2025)" },
        { name: "Español", level: "Nivel B1" },
      ],
      interestsTitle: "Intereses",
      interests: [
        {
          label: "Viajes",
          value: "Martinica, Portugal, España, Irlanda, República Dominicana, México, Grecia, Italia, Estados Unidos",
        },
        {
          label: "Deporte y Música",
          value: "Natación, fitness · Flauta travesera (3 años de Conservatorio)",
        },
      ],
    },
    contactSection: {
      title: "Contactar con Luna",
      subtitle: "Disponible a partir de septiembre de 2026 para una alternancia de 12 meses en marketing digital o CRM.",
      downloadCv: "Descargar CV (PDF)",
      emailLabel: "Correo",
      phoneLabel: "Teléfono",
      locationLabel: "Ubicación",
      linkedinLabel: "LinkedIn",
    },
    footer: {
      copyright: "Luna Jamet · París · Asistente de voz Wonny",
    },
  },
};
