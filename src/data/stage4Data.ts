import { AuditLogEntry, ComplaintRecord, VerificationRequest } from '../types';

export const COMMUNITY_GUIDELINES = [
  {
    id: 'cg-1',
    title: '01. Honest Authorship & Attribution',
    detail:
      'Credit every student, mentor, lab, or co-creator who contributed to a concept, design, or prototype. Misrepresenting third-party work may lead to removal after moderator review.',
  },
  {
    id: 'cg-2',
    title: '02. Respectful Collaboration & Fair Conduct',
    detail:
      'Harassment, discriminatory language, deceptive outreach, or pressuring creators to disclose proprietary schematics without agreement is prohibited.',
  },
  {
    id: 'cg-3',
    title: '03. Transparent Listings & Demo Labelling',
    detail:
      'Clearly state the real stage of development (Concept, Prototype, Pilot, Ready to Scale). Do not fabricate funding commitments, partnerships, or institutional endorsements.',
  },
  {
    id: 'cg-4',
    title: '04. Good-Faith Reporting & Anti-Fraud',
    detail:
      'Report suspicious listings, impersonation attempts, or fraud promptly using objective facts and evidence. Submitting intentionally false grievances undermines fair review.',
  },
  {
    id: 'cg-5',
    title: '05. Confidentiality & Pre-Disclosure Care',
    detail:
      'Do not publicly post trade secrets, unpatented formulas, personal IDs, or private partner contracts. Use Private or Selected collaborators visibility before legal review.',
  },
];

export const IP_AWARENESS_RESOURCES = [
  {
    id: 'ip-1',
    title: 'Why Public Disclosure Matters Before Filing',
    summary:
      'In many jurisdictions, publishing detailed technical descriptions publicly can start a narrow grace period or forfeit novelty for patent applications. Always share high-level value publicly while keeping enabling specs private until advised.',
    tag: 'Novelty & Patents',
  },
  {
    id: 'ip-2',
    title: 'Platform Timestamps Are Not Legal Patents',
    summary:
      'INNOVARA submission timestamps help track draft history inside this workspace, but they are NOT patents, copyright registrations, legal ownership certificates, or guaranteed proof of intellectual property ownership.',
    tag: 'Important Limitation',
  },
  {
    id: 'ip-3',
    title: 'Using Visibility Tiers & NDAs Wisely',
    summary:
      'Keep sensitive diagrams in Private mode. When sharing with prospective manufacturers or mentors via Selected collaborators, record who has access and consider a mutual NDA reviewed by your university tech-transfer office or legal advisor.',
    tag: 'Access Control',
  },
  {
    id: 'ip-4',
    title: 'Co-Author & Student Team Agreements',
    summary:
      'Before publishing a group capstone or hackathon build, write down each member’s contribution, repository ownership, and decision rules if someone leaves or pursues licensing later.',
    tag: 'Team Governance',
  },
  {
    id: 'ip-5',
    title: 'Open-Source vs. Proprietary Choices',
    summary:
      'Public-good tools sometimes benefit from open licences (e.g., MIT, CERN-OHL, CC BY), while hardware manufacturing ventures may retain proprietary tooling. Choose intentionally rather than defaulting.',
    tag: 'Licensing Basics',
  },
];

export const INITIAL_COMPLAINTS: ComplaintRecord[] = [
  {
    id: 'cmp-401',
    referenceCode: 'GRV-2026-4018',
    title: 'Missing co-author acknowledgement on solar filter summary',
    category: 'Attribution Concern',
    targetReference: 'INV-2026-0904-SF2',
    description:
      'A former studio partner published an updated concept summary using preliminary baffle geometry drafted jointly during our summer lab workshop without listing both contributors.',
    submittedById: 'demo-student',
    submittedByName: 'Amara Okafor',
    submittedByRole: 'student',
    evidence: [
      {
        id: 'ev-1',
        fileName: 'workshop-notebook-index.pdf',
        mimeType: 'application/pdf',
        sizeLabel: '420 KB',
        note: 'Dated lab index showing joint CAD review session (demo metadata).',
        uploadedAt: '2026-12-10',
      },
    ],
    status: 'Under Review',
    investigationNotes: [
      {
        id: 'in-1',
        author: 'Nadia Benali (Admin Demo)',
        role: 'admin',
        text: 'Initial triage completed. Both parties requested to confirm contribution timeline.',
        timestamp: '2026-12-12 09:40',
      },
    ],
    createdAt: '2026-12-10',
    updatedAt: '2026-12-12',
    isSampleData: true,
  },
  {
    id: 'cmp-402',
    referenceCode: 'GRV-2026-4092',
    title: 'Suspicious listing claiming guaranteed government procurement',
    category: 'Suspicious Listing',
    targetReference: 'LIST-DEMO-882',
    description:
      'A draft pitch posted in community forums claimed an active municipal supply contract without any verifiable tender number or official contact.',
    submittedById: 'demo-buyer',
    submittedByName: 'Daniel Lindholm',
    submittedByRole: 'buyer',
    evidence: [
      {
        id: 'ev-2',
        fileName: 'listing-excerpt-screenshot.png',
        mimeType: 'image/png',
        sizeLabel: '185 KB',
        note: 'Captured excerpt highlighting unverified procurement claim (demo metadata).',
        uploadedAt: '2026-12-08',
      },
    ],
    status: 'Resolved',
    investigationNotes: [
      {
        id: 'in-2',
        author: 'Nadia Benali (Admin Demo)',
        role: 'admin',
        text: 'Verified no procurement contract was confirmed. Requested author revise copy to remove unverified endorsement claims.',
        timestamp: '2026-12-09 14:15',
      },
    ],
    resolutionNote:
      'Listing text updated by submitter to state "Seeking pilot discussions" instead of guaranteed contract. Recorded as resolved (demo case).',
    createdAt: '2026-12-08',
    updatedAt: '2026-12-09',
    isSampleData: true,
  },
  {
    id: 'cmp-403',
    referenceCode: 'GRV-2026-4127',
    title: 'Impersonation report for demo mentorship account',
    category: 'Impersonation Report',
    targetReference: 'USER-DEMO-771',
    description:
      'Received an unsolicited message from an unverified profile claiming to represent our university lab director and requesting full CAD schematics via email.',
    submittedById: 'creator-2',
    submittedByName: 'Mei-Ling Zhou',
    submittedByRole: 'student',
    evidence: [],
    status: 'Additional Information Required',
    investigationNotes: [
      {
        id: 'in-3',
        author: 'Nadia Benali (Admin Demo)',
        role: 'admin',
        text: 'Please share the message header or date/time sent so moderators can match it against demo session logs.',
        timestamp: '2026-12-14 11:05',
      },
    ],
    createdAt: '2026-12-13',
    updatedAt: '2026-12-14',
    isSampleData: true,
  },
  {
    id: 'cmp-404',
    referenceCode: 'GRV-2026-4151',
    title: 'Fraud concern over advance fee request',
    category: 'Fraud Report',
    targetReference: 'MSG-DEMO-204',
    description:
      'An external contact requested a small processing deposit before introducing our student team to an alleged grant panel.',
    submittedById: 'demo-student',
    submittedByName: 'Amara Okafor',
    submittedByRole: 'student',
    evidence: [
      {
        id: 'ev-3',
        fileName: 'payment-request-summary.txt',
        mimeType: 'text/plain',
        sizeLabel: '12 KB',
        note: 'Redacted text summary of advance fee solicitation (demo metadata).',
        uploadedAt: '2026-12-16',
      },
    ],
    status: 'Submitted',
    investigationNotes: [],
    createdAt: '2026-12-16',
    updatedAt: '2026-12-16',
    isSampleData: true,
  },
  {
    id: 'cmp-405',
    referenceCode: 'GRV-2026-3984',
    title: 'Closed dispute on duplicate hackathon team entry',
    category: 'Dispute Resolution',
    targetReference: 'TEAM-DEMO-19',
    description:
      'Two members submitted overlapping project descriptions for the same open civic hardware challenge.',
    submittedById: 'demo-investor',
    submittedByName: 'Kiran Patel',
    submittedByRole: 'investor',
    evidence: [],
    status: 'Closed',
    investigationNotes: [
      {
        id: 'in-4',
        author: 'Nadia Benali (Admin Demo)',
        role: 'admin',
        text: 'Team confirmed duplicate entry was accidental and merged into a single dossier.',
        timestamp: '2026-12-03 16:30',
      },
    ],
    resolutionNote: 'Merged into one entry with mutual written consent from both teammates (demo record).',
    createdAt: '2026-12-01',
    updatedAt: '2026-12-03',
    isSampleData: true,
  },
  {
    id: 'cmp-406',
    referenceCode: 'GRV-2026-4169',
    title: 'Inappropriate tone during peer critique thread',
    category: 'Inappropriate Behaviour',
    targetReference: 'THREAD-DEMO-52',
    description:
      'Dismissive personal remarks made against a first-time student creator instead of constructive technical feedback.',
    submittedById: 'creator-2',
    submittedByName: 'Mei-Ling Zhou',
    submittedByRole: 'student',
    evidence: [],
    status: 'Resolved',
    investigationNotes: [
      {
        id: 'in-5',
        author: 'Nadia Benali (Admin Demo)',
        role: 'admin',
        text: 'Issued community guidelines reminder; reviewer apologized and edited critique.',
        timestamp: '2026-12-06 10:20',
      },
    ],
    resolutionNote: 'Guidelines reminder acknowledged and thread restored to constructive discussion (demo case).',
    createdAt: '2026-12-05',
    updatedAt: '2026-12-06',
    isSampleData: true,
  },
];

export const INITIAL_VERIFICATION_REQUESTS: VerificationRequest[] = [
  {
    id: 'ver-201',
    referenceCode: 'VER-2026-2011',
    subjectName: 'Nairobi Polytechnic Student Makers Lab (Demo)',
    subjectType: 'Institution',
    applicantId: 'demo-student',
    applicantName: 'Amara Okafor',
    applicantEmail: 'amara.demo@innovara.example',
    supportingDetails:
      'Simulated lab affiliation request illustrating institutional review steps before awarding a demo Verified badge.',
    evidence: [
      {
        id: 'vev-1',
        fileName: 'lab-roster-sample.pdf',
        mimeType: 'application/pdf',
        sizeLabel: '310 KB',
        note: 'Illustrative demo document metadata only.',
        uploadedAt: '2026-12-11',
      },
    ],
    status: 'Verified',
    reviewerNote: 'Approved for simulated demonstration badge only. Does not represent real-world institutional certification.',
    reviewedBy: 'Nadia Benali (Admin Demo)',
    submittedAt: '2026-12-07',
    updatedAt: '2026-12-11',
    isSampleData: true,
  },
  {
    id: 'ver-202',
    referenceCode: 'VER-2026-2045',
    subjectName: 'Northbridge Civic Procurement Group (Demo)',
    subjectType: 'Organization',
    applicantId: 'demo-buyer',
    applicantName: 'Daniel Lindholm',
    applicantEmail: 'daniel.demo@innovara.example',
    supportingDetails:
      'Requesting simulated organization verification to publish illustrative pilot procurement briefs.',
    evidence: [],
    status: 'Under Review',
    reviewerNote: 'Awaiting secondary moderator sign-off in demo queue.',
    reviewedBy: 'Nadia Benali (Admin Demo)',
    submittedAt: '2026-12-13',
    updatedAt: '2026-12-14',
    isSampleData: true,
  },
  {
    id: 'ver-203',
    referenceCode: 'VER-2026-2062',
    subjectName: 'Independent Hardware Guild (Sample)',
    subjectType: 'Organization',
    applicantId: 'creator-5',
    applicantName: 'Tomasz Nowak',
    applicantEmail: 'tomasz.demo@innovara.example',
    supportingDetails:
      'Submitted sample community workshop description requesting demo verification review.',
    evidence: [],
    status: 'Verification Requested',
    submittedAt: '2026-12-16',
    updatedAt: '2026-12-16',
    isSampleData: true,
  },
  {
    id: 'ver-204',
    referenceCode: 'VER-2026-1990',
    subjectName: 'Unnamed Consulting Collective (Sample)',
    subjectType: 'Organization',
    applicantId: 'demo-external',
    applicantName: 'External Sample Applicant',
    applicantEmail: 'sample@innovara.example',
    supportingDetails: 'Incomplete submission lacking contact domain and team member list.',
    evidence: [],
    status: 'Rejected',
    reviewerNote: 'Rejected in demo queue due to missing organizational details. Applicant may resubmit with complete info.',
    reviewedBy: 'Nadia Benali (Admin Demo)',
    submittedAt: '2026-12-02',
    updatedAt: '2026-12-04',
    isSampleData: true,
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud-1',
    actorName: 'Nadia Benali (Admin Demo)',
    actorRole: 'admin',
    action: 'Complaint status updated to Additional Information Required',
    targetType: 'Complaint',
    targetRef: 'GRV-2026-4127',
    detail: 'Requested message date/time from reporter to match demo session records.',
    timestamp: '2026-12-14 11:05',
  },
  {
    id: 'aud-2',
    actorName: 'Nadia Benali (Admin Demo)',
    actorRole: 'admin',
    action: 'Verification marked Under Review',
    targetType: 'Verification',
    targetRef: 'VER-2026-2045',
    detail: 'Started simulated organization review for Northbridge Civic Procurement Group (Demo).',
    timestamp: '2026-12-14 09:20',
  },
  {
    id: 'aud-3',
    actorName: 'Nadia Benali (Admin Demo)',
    actorRole: 'admin',
    action: 'Complaint status updated to Under Review',
    targetType: 'Complaint',
    targetRef: 'GRV-2026-4018',
    detail: 'Triaged attribution concern regarding INV-2026-0904-SF2.',
    timestamp: '2026-12-12 09:40',
  },
  {
    id: 'aud-4',
    actorName: 'Nadia Benali (Admin Demo)',
    actorRole: 'admin',
    action: 'Simulated verification approved (Verified)',
    targetType: 'Verification',
    targetRef: 'VER-2026-2011',
    detail: 'Granted demo-only Verified badge to Nairobi Polytechnic Student Makers Lab (Demo).',
    timestamp: '2026-12-11 15:48',
  },
  {
    id: 'aud-5',
    actorName: 'Nadia Benali (Admin Demo)',
    actorRole: 'admin',
    action: 'Complaint resolved',
    targetType: 'Complaint',
    targetRef: 'GRV-2026-4092',
    detail: 'Confirmed unverified procurement claim was removed by submitter.',
    timestamp: '2026-12-09 14:15',
  },
];
