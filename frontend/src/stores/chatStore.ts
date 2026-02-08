import { create } from 'zustand';
import type { Message, Source, Language, ThinkingPhaseConfig } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   CHAT STORE — State Management + Mock Response Engine
   Simulates WebSocket behavior with thinking phases
   ═══════════════════════════════════════════════════════════════ */

const THINKING_PHASES: ThinkingPhaseConfig[] = [
  { label: 'INITIALIZING QUERY ANALYSIS', duration: 500 },
  { label: 'SCANNING KNOWLEDGE BASE', duration: 900 },
  { label: 'CROSS-REFERENCING SOURCES', duration: 900 },
  { label: 'COMPOSING RESPONSE', duration: 600 },
];

interface MockResponse {
  content: string;
  confidence: number;
  sources: Source[];
}

const RESPONSES: Record<string, MockResponse> = {
  pdpa: {
    content: `Under Singapore's Personal Data Protection Act (PDPA), your business must adhere to several key obligations:

1. **Consent Obligation** — Obtain clear, informed consent before collecting, using, or disclosing personal data. This applies to all customer touchpoints including web forms, email signups, and in-store registrations.

2. **Purpose Limitation** — Personal data may only be used for purposes that a reasonable person would consider appropriate under the circumstances.

3. **Data Protection Officer** — Appoint at least one individual as your Data Protection Officer (DPO) to oversee PDPA compliance. This applies regardless of company size.

4. **Retention Limitation** — Cease retention of personal data when it is no longer needed for legal or business purposes. Implement systematic purging schedules.

5. **Access & Correction** — Individuals have the right to request access to and correction of their personal data held by your organization.

For SMBs, I recommend starting with the PDPC's free compliance toolkit, which includes templates for consent forms and data protection policies. The maximum financial penalty for PDPA breaches is S$1 million.`,
    confidence: 0.94,
    sources: [
      { id: 1, title: 'PDPA Guidelines 2024 — PDPC', snippet: 'Section 13-18: Consent obligations require organizations to notify individuals of purposes for data collection prior to or at the time of collection...', relevance: 0.96 },
      { id: 2, title: 'SMB Data Protection Handbook', snippet: 'Chapter 4: Practical steps for small businesses to achieve PDPA compliance with minimal overhead, including template policies and consent forms...', relevance: 0.89 },
      { id: 3, title: 'PDPC Advisory Guidelines on Key Concepts', snippet: 'Organizations must designate a Data Protection Officer regardless of company size to ensure accountability in data protection practices...', relevance: 0.82 },
    ],
  },
  gst: {
    content: `Here's what Singapore SMBs need to know about Goods & Services Tax (GST):

**Registration Threshold:** Your business must register for GST if annual taxable turnover exceeds S$1 million. Voluntary registration is available below this threshold but comes with a minimum 2-year commitment.

**Current Rate:** GST increased to 9% from 1 January 2024 (up from 8% in 2023).

**Filing Frequency:** Most SMBs file quarterly GST returns (GST F5) within one month after the accounting period ends.

**Key Deadlines for 2024:**
- Q1 (Jan–Mar): Due by 30 April
- Q2 (Apr–Jun): Due by 31 July
- Q3 (Jul–Sep): Due by 31 October
- Q4 (Oct–Dec): Due by 31 January 2025

**Input Tax Claims:** You can claim GST paid on business purchases (input tax) against GST collected from customers (output tax).

I'd recommend using IRAS's myTax Portal for e-filing. Note that specific deadline dates should be verified against the latest IRAS circulars as extensions may apply.`,
    confidence: 0.87,
    sources: [
      { id: 1, title: 'IRAS GST Registration Guide', snippet: 'Businesses with taxable turnover exceeding S$1M in the past 12 months or expected to exceed S$1M in the next 12 months must apply for GST registration within 30 days...', relevance: 0.93 },
      { id: 2, title: 'Budget 2024 — GST Rate Changes', snippet: 'The second step of the planned GST rate increase to 9% takes effect from 1 January 2024, completing the two-step increase announced in Budget 2022...', relevance: 0.85 },
    ],
  },
  employment: {
    content: `Under the Singapore Employment Act, here are the key provisions relevant to your SMB:

**Coverage:** The Employment Act covers all employees under a contract of service, with limited exceptions for seafarers, domestic workers, and statutory board employees.

**Working Hours & Overtime:**
- Maximum 44 hours per week, or 8 hours per day
- Overtime capped at 72 hours per month for non-workmen earning ≤S$2,600/month
- Overtime rate: 1.5× hourly basic rate of pay

**Leave Entitlements:**
- **Annual Leave:** Minimum 7 days for first year, increasing by 1 day per year of service up to 14 days
- **Sick Leave:** 14 days outpatient + 60 days hospitalization (inclusive) per year
- **Maternity:** 16 weeks (Government-Paid Maternity Leave scheme)
- **Paternity:** 2 weeks (Government-Paid Paternity Leave)

**Key Employment Terms (KETs):** Employers must issue written KETs within 14 days of employment start date for employees employed ≥14 days.

Employment regulations are nuanced — I recommend consulting MOM's website or an employment law specialist for situation-specific guidance.`,
    confidence: 0.78,
    sources: [
      { id: 1, title: 'MOM Employment Act — Part IV', snippet: 'Part IV stipulates rest days, hours of work, overtime provisions, and other conditions of service applicable to employees covered under the Act...', relevance: 0.88 },
      { id: 2, title: 'Tripartite Guidelines on Fair Employment', snippet: 'Employers should adopt fair and merit-based employment practices. Key employment terms must be provided in writing within 14 days...', relevance: 0.76 },
    ],
  },
  business: {
    content: `To register a business in Singapore through ACRA (Accounting and Corporate Regulatory Authority):

**Step 1 — Choose Business Structure:**
- Sole Proprietorship: Simplest, personal liability, annual renewal
- Partnership: 2–20 partners, shared liability
- Private Limited Company (Pte Ltd): Recommended for growth — limited liability, separate legal entity

**Step 2 — Reserve Business Name:**
- Apply via BizFile+ portal (bizfile.gov.sg)
- Application fee: S$15
- Name must be unique and not infringe existing trademarks
- Reserved for 120 days

**Step 3 — Register via BizFile+:**
- Sole Proprietorship / Partnership: S$115/year registration
- Private Limited Company (Pte Ltd): S$315 one-time incorporation fee
- Typical processing: 15 minutes for straightforward applications

**Step 4 — Post-Registration Requirements:**
- Obtain industry-specific licenses (Food, Retail, etc.)
- Open a corporate bank account (DBS, OCBC, UOB)
- Register as CPF employer within 14 days of hiring
- Consider GST registration if turnover ≥ S$1M

The entire process can typically be completed within 1–2 business days for Pte Ltd incorporations.`,
    confidence: 0.91,
    sources: [
      { id: 1, title: 'ACRA Business Registration Guide 2024', snippet: 'All businesses operating in Singapore must be registered with ACRA under the Business Names Registration Act 2014 or Companies Act 1967...', relevance: 0.94 },
      { id: 2, title: 'BizFile+ User Guide — Company Incorporation', snippet: 'Step-by-step instructions for using the BizFile+ online portal to incorporate a private limited company in Singapore...', relevance: 0.87 },
      { id: 3, title: 'Comparison of Business Structures in SG', snippet: 'Detailed comparison of sole proprietorship, partnership, LLP, and Pte Ltd structures including liability, taxation, and compliance requirements...', relevance: 0.81 },
    ],
  },
  grants: {
    content: `Singapore offers several grants and support schemes specifically designed for SMBs:

**Productivity Solutions Grant (PSG):**
- Up to 50% funding support for pre-approved IT solutions
- Covers accounting, HR, CRM, digital marketing tools
- Apply via Business Grants Portal (BGP)

**Enterprise Development Grant (EDG):**
- Up to 50% support (70% for SMEs in transition)
- Covers business strategy, innovation, capability development
- Minimum project value: S$30,000

**Market Readiness Assistance (MRA):**
- Up to 70% of eligible costs, capped at S$100,000 per new market
- Supports overseas market expansion activities
- Includes market setup, identification, and promotion

**SkillsFuture Enterprise Credit (SFEC):**
- One-off S$10,000 credit for enterprise transformation
- Covers workforce transformation and skills training
- Valid until 30 June 2025

**How to Apply:**
- Most grants are accessible via the Business Grants Portal at businessgrants.gov.sg
- Ensure your company is registered with ACRA and meets SME criteria (≤S$100M turnover or ≤200 employees)

I'd recommend consulting Enterprise Singapore's website for the most current eligibility criteria and application windows.`,
    confidence: 0.83,
    sources: [
      { id: 1, title: 'Enterprise Singapore — SME Grants Overview', snippet: 'Comprehensive guide to government grants available for Singapore SMEs including eligibility criteria and application procedures...', relevance: 0.91 },
      { id: 2, title: 'Business Grants Portal — User Guide', snippet: 'How to navigate and apply for grants through the centralized Business Grants Portal...', relevance: 0.79 },
    ],
  },
  greeting: {
    content: `Welcome to the Singapore SMB Support Agent. I'm equipped with a comprehensive knowledge base covering:

→ **PDPA Compliance** — Data protection obligations and best practices
→ **GST & Taxation** — Registration, filing deadlines, and rate changes
→ **Employment Act** — HR policies, leave entitlements, and labor regulations
→ **Business Registration** — ACRA procedures, structures, and licensing
→ **Government Grants** — PSG, EDG, MRA, and other SME support schemes

I provide source-cited responses with confidence indicators so you can assess the reliability of each answer. For complex queries, I'll recommend escalation to a human specialist.

All interactions comply with PDPA. This session expires automatically after 30 minutes. No personal data is retained beyond the session window.

How can I assist your business today?`,
    confidence: 0.97,
    sources: [],
  },
  unknown: {
    content: `I appreciate your question, but I'm not confident I have sufficient information in my knowledge base to provide a verified answer on this topic.

**What I can do:**
→ Search for related information in our 47 indexed documents
→ Connect you with a human support specialist
→ Log this query for our knowledge base improvement team

**Recommended action:** I'd suggest escalating this to our human support team who can provide a verified answer. Would you like me to create a support ticket?

⚠️ My confidence on this topic is below our 70% reliability threshold. In the interest of accuracy, I prefer to acknowledge uncertainty rather than risk providing incorrect guidance.`,
    confidence: 0.52,
    sources: [],
  },
};

function matchResponse(query: string): MockResponse {
  const q = query.toLowerCase();

  if (/pdpa|data\s*protect|personal\s*data|privacy|consent|dpo/.test(q)) {
    return RESPONSES.pdpa;
  }
  if (/gst|tax|iras|filing|goods.*service|9\s*%/.test(q)) {
    return RESPONSES.gst;
  }
  if (/employ|leave|salary|overtime|hr|work\s*hour|cpf|maternity|paternity|mom\b/.test(q)) {
    return RESPONSES.employment;
  }
  if (/register|acra|business|incorporat|company|bizfile|pte\s*ltd/.test(q)) {
    return RESPONSES.business;
  }
  if (/grant|fund|psg|edg|mra|subsid|support\s*scheme|skillsfuture/.test(q)) {
    return RESPONSES.grants;
  }
  if (/^(hello|hi|hey|help|what\s*can|start|good\s*(morning|afternoon|evening))/i.test(q)) {
    return RESPONSES.greeting;
  }

  return RESPONSES.unknown;
}

/* ─── Store Interface ───────────────────────────────────────── */

interface ChatState {
  messages: Message[];
  isThinking: boolean;
  thinkingPhase: string;
  thinkingProgress: number;
  sessionStartedAt: number;
  language: Language;
  isConnected: boolean;
  activeSources: Source[];
  selectedSourceId: number | null;
  isSending: boolean;

  sendMessage: (content: string) => void;
  setLanguage: (lang: Language) => void;
  selectSource: (id: number | null) => void;
  resetSession: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  isThinking: false,
  thinkingPhase: '',
  thinkingProgress: 0,
  sessionStartedAt: Date.now(),
  language: 'EN',
  isConnected: true,
  activeSources: [],
  selectedSourceId: null,
  isSending: false,

  sendMessage: (content: string) => {
    if (get().isSending || get().isThinking) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}-u`,
      role: 'user',
      content: content.trim(),
      timestamp: Date.now(),
    };

    set(state => ({
      messages: [...state.messages, userMsg],
      isThinking: true,
      isSending: true,
      thinkingProgress: 0,
    }));

    // Cycle through thinking phases
    let accumulated = 0;
    const totalDuration = THINKING_PHASES.reduce((s, p) => s + p.duration, 0);

    THINKING_PHASES.forEach(({ label, duration }) => {
      const delay = accumulated;
      setTimeout(() => {
        if (get().isThinking) {
          set({
            thinkingPhase: label,
            thinkingProgress: (delay + duration) / totalDuration,
          });
        }
      }, delay);
      accumulated += duration;
    });

    // Deliver response
    setTimeout(() => {
      const response = matchResponse(content);
      const agentMsg: Message = {
        id: `msg-${Date.now()}-a`,
        role: 'agent',
        content: response.content,
        timestamp: Date.now(),
        confidence: response.confidence,
        sources: response.sources.length > 0 ? response.sources : undefined,
      };

      set(state => ({
        messages: [...state.messages, agentMsg],
        isThinking: false,
        isSending: false,
        thinkingPhase: '',
        thinkingProgress: 0,
        activeSources: response.sources,
        selectedSourceId: null,
      }));
    }, accumulated + 250);
  },

  setLanguage: (language) => set({ language }),

  selectSource: (selectedSourceId) => set({ selectedSourceId }),

  resetSession: () =>
    set({
      messages: [],
      isThinking: false,
      isSending: false,
      thinkingPhase: '',
      thinkingProgress: 0,
      sessionStartedAt: Date.now(),
      activeSources: [],
      selectedSourceId: null,
    }),
}));
