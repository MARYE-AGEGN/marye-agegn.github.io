/**
 * Central Content and Information Architecture
 *
 * Source of Truth: Verified CV, clinical engineering practice, and academic records for Marye Agegn.
 * Privacy constraints:
 * - No date of birth, home address, personal phone numbers, or private contact details.
 * - No fabricated statistics, publications, or unverified claims.
 */

import { GONDAR_BSC_CURRICULUM_METADATA, GONDAR_BSC_COURSES } from './gondarBscCurriculum.js';

export const siteData = {
  personal: {
    name: 'Marye Agegn',
    headline: 'Biomedical Engineer | Clinical Operations & HTM | Graduate Researcher in Gait Analysis & Biosignal Processing',
    currentRole: 'Biomedical Engineer & M.E. Graduate Researcher',
    currentInstitution: 'Anna University, Chennai, India',
    currentFocus:
      'Graduate research in gait analysis and mobility assessment using lower-back inertial sensing, focusing on single-task and dual-task walking and explainable machine learning',
    startDate: '18 July 2025',
    status: 'Biomedical Engineer & M.E. Candidate',
    summary:
      'Biomedical engineer with 3+ years of hospital clinical engineering, zonal healthcare technology administration, and technical operations management in Ethiopia, currently pursuing an M.E. in Biomedical Engineering at Anna University, Chennai.',
  },

  home: {
    hero: {
      statusBadge: 'Biomedical Engineer • Clinical Operations & M.E. Researcher',
      name: 'Marye Agegn',
      headline: 'Biomedical Engineering Across Clinical Operations, Device Design & Applied Research',
      positioning:
        'Combining 3+ years of hands-on hospital equipment management and technical leadership in Ethiopia with graduate research in lower-back inertial sensing, gait analysis, and explainable machine learning at Anna University.',
      actions: [
        { label: 'Industry & Experience →', href: '#experience', isPrimary: true },
        { label: 'Academic Research', href: '#research', isPrimary: false },
        { label: 'Get in Touch', href: '#contact', isPrimary: false },
      ],
    },
    pillars: [
      {
        number: '01',
        title: 'Clinical Engineering & HTM',
        tagline: 'Hospital Operations & Lifecycle Governance',
        description:
          'Over 3 years leading medical equipment specification, procurement evaluation, installation, calibration, IEC 60601 safety checks, and preventive maintenance across public and private healthcare facilities.',
        link: { label: 'View Experience & Services →', href: '#experience' },
      },
      {
        number: '02',
        title: 'Medical Device Design & Hardware',
        tagline: 'Accessible Instrumentation & Safety',
        description:
          'Designing practical, safety-critical medical hardware for resource-limited environments, including a Grade-A undergraduate capstone on low-cost repetitive Transcranial Magnetic Stimulation (rTMS).',
        link: { label: 'View Engineering Projects →', href: '#projects' },
      },
      {
        number: '03',
        title: 'Graduate Research & Biomedical AI',
        tagline: 'Wearable Sensors, Gait & Explainable ML',
        description:
          'M.E. Biomedical Engineering candidate at Anna University investigating lower-back inertial sensing for single-task and dual-task walking analysis using interpretable machine learning.',
        link: { label: 'View Research Focus →', href: '#research' },
      },
    ],
  },

  navigation: [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'experience', label: 'Experience' },
    { id: 'services', label: 'Services' },
    { id: 'skills', label: 'Skills' },
    { id: 'research', label: 'Research' },
    { id: 'projects', label: 'Projects' },
    { id: 'education', label: 'Education' },
    { id: 'publications', label: 'Publications' },
    { id: 'documents', label: 'Documents & CV' },
    { id: 'blog', label: 'Blog & Notes' },
    { id: 'webinars', label: 'Webinars & Talks' },
    { id: 'media', label: 'Media' },
    { id: 'vision', label: 'Vision & BHN' },
    { id: 'contact', label: 'Contact' },
  ],

  services: [
    {
      id: 'technical-specification',
      title: 'Technical Specification & Procurement Advisory',
      category: 'Healthcare Technology Management',
      brief:
        'Technical specifications, vendor tender benchmarking, total-cost-of-ownership evaluation, replacement planning, and structured decommissioning guidance for healthcare facilities.',
      scope: [
        'Translating clinical workflow needs into clear engineering specifications',
        'Benchmarking vendor proposals against IEC safety and performance criteria',
        'Evaluating total cost of ownership, spare-parts availability, and facility power suitability',
        'Lifecycle replacement planning and safe decommissioning documentation',
      ],
    },
    {
      id: 'commissioning-and-acceptance-testing',
      title: 'Installation, Commissioning & Clinical Safety Testing',
      category: 'Clinical Engineering & Quality',
      brief:
        'Site readiness coordination, pre-clinical acceptance testing, IEC 60601 electrical safety verification, and baseline calibration before equipment enters clinical service.',
      scope: [
        'Spatial, environmental, and electrical installation readiness review',
        'Coordination with hospital engineering teams during installation and power-up',
        'Electrical safety checks (chassis leakage, earth continuity, functional checks)',
        'Baseline calibration verification and clinical handover documentation',
      ],
    },
    {
      id: 'technical-medical-technology-consultation',
      title: 'Clinical Engineering & Hospital Asset Management',
      category: 'Operations & HTM Governance',
      brief:
        'Independent advisory on hospital medical equipment inventories, preventive and corrective maintenance programs, root-cause failure analysis, and staff training.',
      scope: [
        'Hospital medical equipment inventory auditing and gap assessment',
        'Preventive maintenance scheduling and calibration workflow design',
        'Technical root-cause troubleshooting to reduce critical downtime',
        'Operator and technician training on safe use and daily care routines',
      ],
    },
    {
      id: 'medical-product-development',
      title: 'Medical Device Design & Product Development',
      category: 'Medical Product Engineering',
      brief:
        'Early-stage concept development, clinical unmet-need framing, frugal hardware design, embedded sensor prototyping, and benchtop validation planning.',
      scope: [
        'Clinical workflow mapping and product requirements definition',
        'Cost-conscious hardware architecture for low-resource environments',
        'Sensor interfacing, embedded control, and safety interlock concepts',
        'Benchtop functional testing and design documentation support',
      ],
    },
    {
      id: 'medical-device-regulations-and-standards',
      title: 'Medical Device Standards & Regulatory Guidance',
      category: 'Standards & Compliance',
      brief:
        'Practical engineering guidance on core medical device standards, quality management fundamentals, and risk documentation during development or procurement.',
      scope: [
        'IEC 60601 medical electrical safety framework alignment',
        'ISO 13485 quality management system concept review',
        'ISO 14971 risk management analysis and hazard mitigation framing',
        'Design history file and technical documentation structuring',
      ],
    },
    {
      id: 'research-and-development',
      title: 'Applied Biomedical R&D & Healthcare Digitalization',
      category: 'Research & Digital Health',
      brief:
        'Collaborative biomedical R&D in biosignal filtering, wearable inertial sensing, gait and mobility analysis, explainable ML, and digital equipment-tracking workflows.',
      scope: [
        'Biosignal conditioning, noise reduction, and feature extraction pipelines',
        'Wearable inertial sensing and single/dual-task gait modeling',
        'Interpretable machine learning for clinical movement assessment',
        'Digital asset logging, uptime tracking, and telemetry architecture concepts',
      ],
    },
  ],

  about: {
    title: 'About',
    subtitle: 'Clinical Engineering Practice & Graduate Biomedical Research',
    leadParagraph:
      'I am a biomedical engineer working at the intersection of hospital healthcare technology management and applied biomedical research. After spending over three years managing medical equipment operations across regional hospitals, zonal health administration, and private technical services in Ethiopia, I joined Anna University in Chennai to pursue an M.E. in Biomedical Engineering focused on wearable inertial sensing, gait analysis, and explainable machine learning.',
    highlights: [
      { value: '3+ Years', label: 'Clinical & HTM Practice' },
      { value: '3.78 / 4.00', label: 'B.Sc. GPA (Distinction)' },
      { value: 'M.E. Candidate', label: 'Anna University, Chennai' },
      { value: 'Grade A', label: 'rTMS Capstone Design' },
    ],
    dualTrack: [
      {
        id: 'industry-track',
        badge: 'Industry & Clinical Practice',
        title: 'Healthcare Technology Management & Field Leadership',
        points: [
          '3+ years across hospital clinical engineering, zonal asset governance, and technical service management in Ethiopia.',
          'Direct leadership in medical equipment specification, tender evaluation, installation, calibration, and IEC 60601 safety compliance.',
          'Hands-on experience reducing equipment downtime and training clinical teams across primary, secondary, and private facilities.',
        ],
      },
      {
        id: 'academic-track',
        badge: 'Academic & R&D',
        title: 'Graduate Research & Medical Device Innovation',
        points: [
          'M.E. in Biomedical Engineering (in progress) at Anna University, Chennai — researching lower-back inertial sensing, gait analysis, and explainable ML.',
          'B.Sc. in Biomedical Engineering from University of Gondar (GPA 3.78/4.00, Distinction).',
          'Grade-A capstone thesis designing a low-cost repetitive Transcranial Magnetic Stimulation (rTMS) system for resource-limited settings.',
        ],
      },
    ],
  },

  research: {
    title: 'Research & Academic Focus',
    subtitle: 'Active M.E. Investigation • Research Interests • Future Directions',

    currentResearch: {
      title: 'Lower-Back Inertial Sensing, Gait Analysis & Explainable Machine Learning',
      status: 'In Progress',
      institution: 'Anna University, Chennai, India',
      laboratory: 'M.E. Biomedical Engineering Research',
      commenced: 'July 2025',
      highLevelSummary:
        'Investigating ambulatory gait analysis and mobility assessment using a single lower-back wearable inertial sensor across single-task and dual-task walking conditions, pairing signal conditioning with explainable machine learning to identify reliable, clinically interpretable mobility parameters.',
      pillars: [
        {
          title: 'Lower-Back Inertial Sensing',
          summary:
            'Lumbar-mounted IMU data acquisition, orientation alignment, and drift-mitigated kinematic signal conditioning.',
        },
        {
          title: 'Single- & Dual-Task Gait Analysis',
          summary:
            'Spatiotemporal gait characterization under baseline walking and dual-task cognitive-motor loading protocols.',
        },
        {
          title: 'Explainable Machine Learning',
          summary:
            'Interpretable modeling approaches that surface clinically meaningful features from wearable time-series data.',
        },
        {
          title: 'Clinical Mobility Biomarkers',
          summary:
            'Translating sensor-derived indices such as stride regularity, step symmetry, and dynamic stability into practical monitoring metrics.',
        },
      ],
      notice:
        'Public summaries remain high-level. Detailed protocols, raw datasets, and unpublished thesis analyses are kept private until peer review.',
    },

    academicInterests: {
      intro: 'Primary areas of graduate study, technical inquiry, and research collaboration:',
      items: [
        { name: 'Biosignal Processing', tag: 'Signal Conditioning' },
        { name: 'Gait Analysis & Biomechanics', tag: 'Kinematics' },
        { name: 'Wearable Inertial Sensing', tag: 'Ambulatory Monitoring' },
        { name: 'Explainable AI in Healthcare', tag: 'Interpretable ML' },
        { name: 'Rehabilitation Engineering', tag: 'Assistive Technology' },
        { name: 'Medical Device Instrumentation', tag: 'Hardware Design' },
        { name: 'Healthcare Technology Management', tag: 'Clinical Systems' },
        { name: 'Digital Health Telemetry', tag: 'Monitoring Systems' },
      ],
    },

    futureDirections: [
      {
        theme: 'Low-Burden Wearable Telemetry',
        description:
          'Developing compact, reliable sensor pipelines suited for decentralized clinics and home-based mobility monitoring.',
      },
      {
        theme: 'Rehabilitation & Mobility Tracking',
        description:
          'Building objective recovery tracking methods that support clinicians in physiotherapy and assistive-device evaluation.',
      },
      {
        theme: 'Accessible Neuromodulation Hardware',
        description:
          'Advancing low-cost rTMS pulse-circuit designs toward standardized, safety-compliant platforms for resource-constrained settings.',
      },
    ],

    scopeNote:
      'Active research and future directions represent ongoing M.E. work and scholarly interests, distinct from completed clinical engineering roles.',
  },

  projects: [
    {
      id: 'rtms-low-cost-depression-treatment',
      title: 'Low-Cost Repetitive Transcranial Magnetic Stimulation (rTMS) System for Resource-Limited Clinics',
      category: 'Medical Devices',
      subCategory: 'Neuromodulation Hardware',
      status: 'Completed',
      academicLevel: 'B.Sc. Capstone Thesis',
      date: '2020 – 2021',
      period: '2020 – 2021',
      institution: 'University of Gondar, Ethiopia',
      grade: 'Grade: A',
      shortDescription:
        'Design of a simplified pulsed-discharge power circuit, safety interlock framework, and magnetic coil geometry for an affordable rTMS system targeting Major Depressive Disorder in low-resource psychiatric settings.',
      problem:
        'Commercial rTMS systems carry high capital costs and rely on active liquid cooling and specialized power infrastructure, limiting adoption in low-resource psychiatric facilities.',
      approach:
        'Modeled magnetic field attenuation, circular versus figure-of-eight coil trade-offs, and capacitor-discharge switching topologies using standard components, passive thermal dissipation, and galvanic isolation.',
      outcome:
        'Defended the theoretical design and component-level circuit feasibility study before the Department of Biomedical Engineering, earning Grade A distinction.',
      researchRelevance:
        'Built strong foundations in medical device electromagnetics, high-voltage pulse safety, and frugal hardware design that inform my current work in clinical engineering and biomedical instrumentation.',
      technologies: [
        'Electromagnetic Field Modeling',
        'High-Voltage Pulse Circuitry',
        'Capacitor Discharge Topology',
        'Coil Geometry Analysis',
        'Electrical Safety & Isolation',
        'Low-Resource Design Constraints',
      ],
      technicalSpecs: [
        {
          label: 'Pulse Circuit Topology',
          value:
            'High-voltage energy storage capacitor bank with solid-state controlled switching to deliver reproducible short-duration magnetic discharge pulses.',
        },
        {
          label: 'Coil Geometry & Field Modeling',
          value:
            'Comparative analytical evaluation of planar circular and figure-of-eight winding profiles balancing cortical penetration depth and focal specificity.',
        },
        {
          label: 'Low-Resource Adaptations',
          value:
            'Engineered around ambient air dissipation and conservative duty cycles to eliminate complex liquid-cooling infrastructure.',
        },
        {
          label: 'Electrical Safety Framework',
          value:
            'Optocoupler galvanic isolation between timing logic and high-voltage discharge stages, plus passive bleeder resistors and discharge interlocks.',
        },
      ],
      images: [],
      repository: null,
      publication: null,
      demo: null,
      artifactStatus: {
        institutionalArchive: 'Thesis records archived at University of Gondar',
        schematicsAccess: 'Summary PDF in Documents section; schematics available on inquiry',
        clinicalNotice: 'Conceptual & circuit design capstone only — no clinical trials or commercial fabrication claimed',
      },
    },
  ],

  experience: [
    {
      id: 'shine-business-plc',
      position: 'Technical Manager',
      organization: 'Shine Business PLC',
      location: 'Addis Ababa, Ethiopia',
      period: '01/11/2024 – 15/07/2025',
      tier: 'Technical Operations Leadership',
      summary:
        'Led biomedical engineering operations and client healthcare technology support, supervising service teams, reviewing procurement specifications, and overseeing installation, calibration, and safety compliance.',
      themes: [
        'Healthcare Technology Management',
        'Procurement & Specifications',
        'Installation & Commissioning',
        'Maintenance & Calibration',
        'Team Leadership',
        'Operator Training',
      ],
      responsibilities: [
        {
          focus: 'Operations & Team Coordination',
          detail: 'Supervised biomedical engineering staff and client maintenance support contracts across partner health facilities.',
        },
        {
          focus: 'Procurement & Technical Specifications',
          detail: 'Evaluated equipment procurement requests, drafted technical specifications, and conducted pre-installation site assessments.',
        },
        {
          focus: 'Installation, Maintenance & Calibration',
          detail: 'Directed installation, scheduled preventive maintenance, and performance calibration of diagnostic and therapeutic systems.',
        },
        {
          focus: 'Technical Support & Training',
          detail: 'Trained operators and technicians on electrical safety, routine care, and systematic troubleshooting.',
        },
      ],
    },
    {
      id: 'central-gondar-zone-health-dept',
      position: 'Biomedical Officer',
      organization: 'Central Gondar Zone Health Department',
      location: 'Gondar, Ethiopia',
      period: '28/12/2023 – 30/10/2024',
      tier: 'Zonal Healthcare Administration',
      summary:
        'Managed zonal healthcare technology planning and medical equipment oversight across primary and secondary public health facilities through audits, preventive scheduling, and corrective maintenance.',
      themes: [
        'Healthcare Technology Management',
        'Equipment Auditing',
        'Preventive Maintenance',
        'Technical Evaluation Reports',
        'Public Health Asset Planning',
      ],
      responsibilities: [
        {
          focus: 'Zonal Asset Planning & Inventory',
          detail: 'Maintained zonal equipment inventories, maintenance schedules, and planning across primary and secondary facilities.',
        },
        {
          focus: 'Facility Audits & Safety Compliance',
          detail: 'Performed facility-level audits verifying equipment status, electrical safety compliance, and decommissioning needs.',
        },
        {
          focus: 'Corrective Maintenance & Calibration',
          detail: 'Executed repairs and calibration checks on patient monitoring, diagnostic, and clinical laboratory equipment.',
        },
        {
          focus: 'Administrative Advisories',
          detail: 'Prepared technical evaluation reports guiding equipment allocation and infrastructure readiness decisions.',
        },
      ],
    },
    {
      id: 'amhara-regional-health-bureau',
      position: 'Biomedical Engineer',
      organization: 'Amhara National Regional State Health Bureau',
      location: 'Debre Birhan & Debark, Ethiopia',
      period: '09/04/2022 – 27/12/2023',
      tier: 'Hospital Clinical Engineering',
      summary:
        'Delivered frontline hospital clinical engineering across public regional facilities, handling installation, corrective repairs, electrical safety testing, and clinical staff training to maximize equipment uptime.',
      themes: [
        'Clinical Engineering',
        'Installation & Commissioning',
        'Corrective Repair',
        'Electrical Safety & QA',
        'Hospital Coordination',
        'Clinical Staff Training',
      ],
      responsibilities: [
        {
          focus: 'Hospital Device Maintenance & Repair',
          detail: 'Executed installation, acceptance testing, routine maintenance, and emergency repairs on critical care and diagnostic devices.',
        },
        {
          focus: 'Quality Control & Electrical Safety',
          detail: 'Applied quality assurance procedures, electrical safety verification, and periodic performance calibration.',
        },
        {
          focus: 'User Safety & Operator Training',
          detail: 'Trained hospital clinicians and technicians on standard operating procedures, safe operation, and preventive care.',
        },
        {
          focus: 'Downtime Reduction & Documentation',
          detail: 'Maintained technical service logs and coordinated with hospital leadership to minimize equipment downtime.',
        },
      ],
    },
  ],

  education: [
    {
      id: 'anna-university-meng',
      degree: 'Master of Engineering (M.E.)',
      field: 'Biomedical Engineering',
      curriculum: 'Anna University Regulations 2023 (CBCS) — Department of Biomedical Engineering',
      institution: 'Anna University',
      location: 'Chennai, India',
      period: 'July 2025 – Present',
      status: 'In Progress',
      grade: null,
      thesis: {
        title: 'Lower-Back Inertial Sensing, Gait Analysis & Explainable Machine Learning',
        status: 'Active M.E. Research Thesis',
        institution: 'Anna University, Chennai',
      },
      researchConnection:
        'Integrates M.E. coursework in Biosignal Processing, Rehabilitation Engineering, and Medical Embedded Systems with single- and dual-task wearable gait assessment.',
      coreCourses: [
        {
          code: 'BO3107',
          name: 'Biosignal Processing',
          type: 'Professional Core Course & Lab',
          credits: '5 Credits (3-0-4)',
          highlights: 'Pan-Tompkin QRS detection, HRV spectral estimation, EEG/EMG filtering, adaptive noise cancellation, wavelet denoising, PCA feature extraction',
        },
        {
          code: 'BO3203',
          name: 'Medical Image Processing',
          type: 'Professional Core Course & Lab',
          credits: '5 Credits (3-0-4)',
          highlights: 'Python edge detection, ROI segmentation, DWT analysis, image registration & fusion, deep learning classification, CT/MRI/PET reconstruction',
        },
        {
          code: 'BO3106',
          name: 'Medical Imaging Systems and Radio Therapy',
          type: 'Professional Core Course',
          credits: '3 Credits',
          highlights: 'Physics of radiography, CT generations & reconstruction, MRI/fMRI pulse sequencing & RF coils, ultrasound Doppler & thermography, radiation dosimetry',
        },
        {
          code: 'BO3251',
          name: 'Rehabilitation Engineering and Assistive Technology',
          type: 'Professional Core Course',
          credits: '3 Credits',
          highlights: 'Gait analysis & mobility rehabilitation assessment, functional electrical stimulation (FES), neuromodulation techniques, bionic arm, sensory substitution',
        },
        {
          code: 'BO3204',
          name: 'Medical Embedded Systems',
          type: 'Professional Core Course & Lab',
          credits: '5 Credits (3-0-4)',
          highlights: 'ARM Cortex-M architecture, Raspberry Pi vital sign monitoring, sensor interfacing, Bluetooth/WiFi telemetry, single & multi-channel ECG/EMG PCB design',
        },
        {
          code: 'BO3102',
          name: 'Diagnostic and Therapeutic Equipment',
          type: 'Professional Core Course',
          credits: '3 Credits',
          highlights: 'Bio-potential recording (ECG, EEG, EMG), cardiac pacemakers & defibrillators, heart-lung machines & assist devices, medical stimulators, IEC 60601 safety',
        },
        {
          code: 'BO3201',
          name: 'Hospital Administration and Equipment Management',
          type: 'Professional Core Course',
          credits: '3 Credits',
          highlights: 'Healthcare technology management (HTM), medical equipment life cycle, maintenance guidelines, 5S tools, hospital safety & SOPs',
        },
        {
          code: 'BO3112',
          name: 'Advanced Biomedical Instrumentation Laboratory',
          type: 'Practical Laboratory Course',
          credits: '2 Credits (0-0-4)',
          highlights: 'Bio-amplifiers simulation & design, physiological signal recording, patient monitoring biotelemetry, surgical diathermy testing, electrical safety analyzers',
        },
        {
          code: 'RM3151',
          name: 'Research Methodology and IPR',
          type: 'Research & Intellectual Property',
          credits: '3 Credits',
          highlights: 'Research problem formulation, statistical experimental design, data analysis, patent filing, intellectual property rights (IPR)',
        },
      ],
      specializedElectives: [
        {
          code: 'BO3015',
          name: 'Biomechanics of Human Movement and Wearable Robotic Systems',
          desc: 'Lower-limb exoskeleton control based on learned gait patterns, human movement kinematics, stance stabilization',
        },
        {
          code: 'BO3029',
          name: 'Wearable Body Area Networks',
          desc: 'Inertia movement sensors, wearable ground reaction force sensors, optimal signal processing for wearables, gait analysis',
        },
        {
          code: 'BO3019',
          name: 'Neural Networks and Deep Learning',
          desc: 'Deep feed-forward networks, CNN simulation for biosignals and medical images, regularization, early stopping',
        },
        {
          code: 'BO3022',
          name: 'Medical Device Regulations and Standards',
          desc: 'IEC 60601 safety standards, ISO 13485 quality management, ISO/IEC 17025 testing and calibration',
        },
      ],
      keyFocus: [
        'Biosignal Processing (BO3107)',
        'Medical Image Processing (BO3203)',
        'Medical Imaging Systems (BO3106)',
        'Gait & Rehabilitation Engineering (BO3251)',
        'Medical Embedded Systems (BO3204)',
        'Hospital Administration & HTM (BO3201)',
      ],
    },
    {
      id: 'university-of-gondar-bsc',
      degree: 'Bachelor of Science (B.Sc.)',
      field: 'Biomedical Engineering',
      institution: 'University of Gondar',
      location: 'Gondar, Ethiopia',
      period: '2016 – 2021',
      status: 'Completed',
      grade: 'GPA: 3.78 / 4.00 (Distinction)',
      thesis: {
        title: 'Design of a simple low-cost repetitive Transcranial Magnetic Stimulation system for Major Depressive Disorder treatment in low-resource settings',
        status: 'B.Sc. Capstone Thesis',
        grade: 'Grade: A',
      },
      researchConnection:
        'Built core engineering training in medical device design, electromagnetic modeling, instrumentation, and clinical systems.',
      curriculum: {
        ...GONDAR_BSC_CURRICULUM_METADATA,
        courses: GONDAR_BSC_COURSES,
      },
      keyFocus: [
        'Medical Device Design & Simulation',
        'Biomechanics & Physiological Modeling',
        'Clinical Engineering & HTM',
        'Medical Instrumentation & Safety',
        'Biomaterials Fundamentals',
      ],
    },
  ],

  publications: {
    statusNote: 'Peer-reviewed manuscripts from ongoing M.E. research are in preparation.',
    editorialContext:
      'Verified journal articles and conference papers will be added here upon submission and publication. You can follow persistent scholarly records via ORCID.',
    orcidUrl: 'https://orcid.org/0009-0000-3831-7618',
    orcidId: '0009-0000-3831-7618',
    items: [],
    plannedDirections: [
      {
        topic: 'Lower-Back Inertial Sensing & Dual-Task Gait Analysis with Explainable ML',
        institution: 'Anna University',
        status: 'M.E. thesis research in progress',
      },
      {
        topic: 'Biosignal Conditioning & Feature Extraction for Wearable Mobility Monitoring',
        institution: 'Anna University',
        status: 'Active methodological work',
      },
      {
        topic: 'Low-Cost Repetitive Transcranial Magnetic Stimulation (rTMS) Design',
        institution: 'University of Gondar',
        status: 'Completed B.Sc. capstone (Grade A)',
      },
    ],
  },

  skills: {
    categories: [
      {
        id: 'clinical-engineering-htm',
        name: 'Clinical Engineering & Healthcare Technology Management',
        description: 'End-to-end hospital equipment lifecycle governance, clinical operations, and compliance.',
        skills: [
          'Healthcare Technology Management (HTM)',
          'Technical Specification & Tender Evaluation',
          'Procurement & Total Cost of Ownership Review',
          'Installation, Commissioning & Acceptance Testing',
          'Preventive & Corrective Maintenance Systems',
          'IEC 60601 Electrical Safety & Calibration',
          'Hospital Asset Auditing & Decommissioning',
          'Clinical & Technician Training',
        ],
      },
      {
        id: 'medical-devices-hardware',
        name: 'Medical Device Design & Instrumentation',
        description: 'Hardware architecture, safety-critical circuitry, and regulatory foundations.',
        skills: [
          'Low-Cost Medical Device Architecture',
          'rTMS Pulse-Discharge & Coil Design Concepts',
          'Galvanic Isolation & Safety Interlocks',
          'Embedded Sensor Interfacing (ARM / Microcontroller)',
          'SolidWorks 3D CAD & Enclosure Concepts',
          'ISO 13485 & ISO 14971 Fundamentals',
        ],
      },
      {
        id: 'biosignals-biomechanics',
        name: 'Biosignal Processing & Biomechanics',
        description: 'Time-series conditioning and movement analysis from wearable and physiological sensors.',
        skills: [
          'Lower-Back Inertial Sensing (IMU)',
          'Single-Task & Dual-Task Gait Analysis',
          'ECG, EMG & EEG Signal Conditioning',
          'Digital Filtering & Wavelet Denoising',
          'Sensor Orientation & Drift Mitigation',
          'Spatiotemporal Mobility Biomarkers',
        ],
      },
      {
        id: 'scientific-computing-ml',
        name: 'Scientific Computing & Applied Machine Learning',
        description: 'Data analysis pipelines, reproducible experiments, and interpretable healthcare modeling.',
        skills: [
          'Python (NumPy, SciPy, Pandas)',
          'MATLAB (Signal & Image Processing)',
          'Explainable Machine Learning (Feature Attribution)',
          'Deep Learning Fundamentals for Biosignals',
          'Statistical Experimental Design',
          'Technical Documentation & Git',
        ],
      },
    ],
  },

  contact: {
    title: 'Contact & Inquiries',
    subtitle: 'Industry Consulting • Research Collaboration • BHN Network',
    professionalNote:
      'Available for healthcare technology management consultations, medical device engineering discussions, and academic research collaborations.',
    channels: {
      studentEmail: {
        label: 'Institutional Email',
        institution: 'Anna University',
        value: '2025254026@student.annauniv.edu',
        url: 'mailto:2025254026@student.annauniv.edu',
        type: 'email',
        note: 'Academic inquiries and research correspondence',
      },
      personalEmail: {
        label: 'Direct Email',
        institution: 'Personal',
        value: 'maryeagegn2022@gmail.com',
        url: 'mailto:maryeagegn2022@gmail.com',
        type: 'email',
        note: 'Industry, consulting, and general inquiries',
      },
      linkedin: {
        label: 'LinkedIn',
        institution: 'Professional Network',
        value: 'marye-agegn-88267a212',
        url: 'https://www.linkedin.com/in/marye-agegn-88267a212/',
        type: 'profile',
        note: 'Career history and professional connections',
      },
      orcid: {
        label: 'ORCID',
        institution: 'Scholarly Identifier',
        value: '0009-0000-3831-7618',
        url: 'https://orcid.org/0009-0000-3831-7618',
        type: 'academic',
        note: 'Persistent academic identity',
      },
      github: {
        label: 'GitHub',
        institution: 'Code & Repositories',
        value: 'MARYE-AGEGN',
        url: 'https://github.com/MARYE-AGEGN',
        type: 'code',
        note: 'Public repositories and project code',
      },
    },
    privacyNotice:
      'Privacy Notice: Residential addresses, date of birth, personal phone numbers, and private messaging handles are intentionally omitted.',
  },

  // --------------------------------------------------------------------------
  // DYNAMIC CONTENT BASELINE (Used by contentStore when offline or unconfigured)
  // --------------------------------------------------------------------------
  posts: [
    {
      id: 'post-1',
      title: 'Why Frontline Clinical Engineering Matters for Healthcare AI',
      slug: 'bridging-clinical-engineering-and-wearable-ai',
      excerpt:
        'Lessons from three years in hospital engineering on why practical reliability, maintenance feasibility, and interpretability determine whether health technology succeeds after deployment.',
      content: `### Moving Beyond Benchmark Datasets

Models trained on curated laboratory datasets often perform very differently inside busy clinics. Sensors shift during daily care, power quality fluctuates, staff work under time pressure, and clinicians rightly question outputs they cannot interpret physiologically.

### Lessons from Hospital Operations

Over three years working as a hospital biomedical engineer, zonal biomedical officer, and technical manager in Ethiopia, I saw capable equipment sit idle not because the underlying physics failed, but because procurement skipped spare-parts planning, operator training, or realistic maintenance schedules.

### Engineering for Real-World Use

My graduate work at Anna University applies that same operational mindset to wearable inertial sensing and explainable machine learning: favoring clear signal pipelines, low participant burden, and interpretable outputs that clinicians can evaluate with confidence.`,
      cover_image: null,
      category: 'Clinical Engineering',
      tags: ['Clinical Engineering', 'Healthcare Technology', 'Explainable ML', 'Medical Devices'],
      reading_time: '4 min read',
      status: 'published',
      created_at: '2025-08-15T10:00:00Z',
      published_at: '2025-08-15T10:00:00Z',
    },
    {
      id: 'post-2',
      title: 'Practical Considerations for Lower-Back Inertial Gait Monitoring',
      slug: 'wearable-inertial-sensors-in-biomechanics',
      excerpt:
        'Key engineering trade-offs—sensor alignment, drift handling, and dual-task protocols—when using a single lumbar IMU outside motion-capture laboratories.',
      content: `### Moving Gait Assessment Beyond Motion Labs

Optical motion-capture systems and force plates remain reference standards in biomechanics, yet their cost, floor space, and setup time restrict routine use in smaller clinics and community studies.

### Advantages of a Single Lumbar Sensor

1. **Low burden:** A single sensor near the body's center of mass reduces setup time and encourages natural walking.
2. **Continuous capture:** Portable MEMS accelerometers and gyroscopes record extended bouts across single-task and dual-task conditions.
3. **Scalability:** Lower hardware cost supports multi-site research and future decentralized screening workflows.

### Signal Processing Priorities

Extracting dependable spatiotemporal metrics requires careful attention to mounting consistency, axis alignment, drift mitigation, and artifact rejection before feeding features into statistical or machine learning models.`,
      cover_image: null,
      category: 'Biosignal Processing',
      tags: ['Wearable Sensors', 'Gait Analysis', 'Signal Processing', 'Biomechanics'],
      reading_time: '4 min read',
      status: 'published',
      created_at: '2025-09-02T14:30:00Z',
      published_at: '2025-09-02T14:30:00Z',
    },
  ],

  researchUpdates: [
    {
      id: 'ru-1',
      title: 'M.E. Biomedical Engineering Enrollment at Anna University',
      summary:
        'Commenced graduate studies in Biomedical Engineering at Anna University, Chennai, focusing on biosignal processing, rehabilitation engineering, and wearable gait analysis.',
      category: 'Milestone',
      status: 'published',
      visibility: 'public',
      created_at: '2025-07-18T09:00:00Z',
      published_at: '2025-07-18T09:00:00Z',
    },
    {
      id: 'ru-2',
      title: 'Inertial Signal Conditioning & Preprocessing Evaluation',
      summary:
        'Evaluating digital filtering, coordinate alignment, and feature extraction pipelines for lower-back inertial gait recordings.',
      category: 'Experiment',
      status: 'published',
      visibility: 'public',
      created_at: '2025-08-28T11:00:00Z',
      published_at: '2025-08-28T11:00:00Z',
    },
  ],

  documents: [
    {
      id: 'doc-1',
      title: 'Academic & Industry Curriculum Vitae — Marye Agegn',
      description:
        'Curriculum vitae covering clinical engineering roles, healthcare technology management, B.Sc. capstone distinction, and M.E. research at Anna University.',
      category: 'CV',
      file_url: './assets/documents/Marye_Agegn_Academic_CV.pdf',
      file_type: 'PDF',
      file_size: '240 KB',
      version: 'v2.1',
      is_current_cv: true,
      last_updated: 'August 2025',
      status: 'published',
      created_at: '2025-08-20T10:00:00Z',
    },
    {
      id: 'doc-2',
      title: 'B.Sc. Capstone Summary — Low-Cost rTMS System',
      description:
        'Technical summary of the undergraduate thesis on capacitor-discharge pulse circuitry, safety isolation, and coil modeling for low-resource clinics (Grade A).',
      category: 'Report',
      file_url: './assets/documents/rTMS_Capstone_Summary_Marye_Agegn.pdf',
      file_type: 'PDF',
      file_size: '380 KB',
      version: 'v1.0',
      is_current_cv: false,
      last_updated: 'July 2021',
      status: 'published',
      created_at: '2021-07-15T12:00:00Z',
    },
  ],

  media: [],

  vision: {
    title: 'Future Vision & Biomedical Horizon Network',
    subtitle: 'Connecting Clinical Engineering, Applied Research & Practical Health Technology',
    leadStatement:
      'My long-term goal is to strengthen healthcare systems through dependable medical technology management, practical device engineering, and evidence-based digital health tools—especially in resource-constrained settings where uptime and accessibility directly affect patient care.',
    bhnInitiative: {
      name: 'Biomedical Horizon Network (BHN)',
      status: 'Developing Professional & Academic Network',
      badge: 'Developing Network',
      summary:
        'An emerging interdisciplinary network connecting biomedical engineers, clinicians, researchers, and healthcare technology professionals.',
      areas: [
        'Clinical Engineering & HTM',
        'Medical Device Innovation',
        'Biomedical Research Collaboration',
        'Digital Health Systems',
        'Professional Development',
      ],
      coreProblem:
        'Across many developing healthcare systems, diagnostic and therapeutic equipment suffers premature downtime due to fragmented procurement, limited maintenance capacity, incomplete technical specifications, and gaps in operator training.',
      pillars: [
        {
          number: '01',
          title: 'Healthcare Technology Management',
          description:
            'Promoting preventive maintenance routines, IEC 60601 electrical safety checks, and structured hospital asset management.',
        },
        {
          number: '02',
          title: 'Evidence-Based Procurement',
          description:
            'Sharing practical guidance for specification writing, vendor comparison, spare-parts planning, and site readiness.',
        },
        {
          number: '03',
          title: 'Research Collaboration',
          description:
            'Connecting engineers, clinicians, and academics around accessible medical devices, biosignal analysis, and digital health.',
        },
        {
          number: '04',
          title: 'Capacity Building',
          description:
            'Supporting peer knowledge exchange, technical documentation standards, and ongoing clinical engineering training.',
        },
      ],
      disclaimer:
        'Note: BHN is currently under active organization. Membership inquiries are reviewed individually before activation.',
    },
  },
};

export default siteData;
