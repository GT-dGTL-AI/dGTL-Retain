/* ============================================================
   dGTL Retain — AI Call Intelligence Platform
   Grant Thornton Bharat LLP | Digital & Analytics Practice
   Version 2.0 | June 2026
   ============================================================ */

// ============================================================
// STATE
// ============================================================
const STATE = {
  module: 'home',
  callStatus: 'idle',   // idle | active | ended
  callSeconds: 0,
  callInterval: null,
  scriptTimers: [],
  sentimentHistory: [],
  buyIntentHistory: [],
  engagementHistory: [],
  firedGuidance: [],    // keys of AI Copilot guidance cards fired this call
  nudgeCount: 0,
  nudgeActed: {},
  complianceDone: new Set(),
  recordingFile: null,
  isDemoFile: false,
  mgrSummaryEnabled: false,
  selectedQueueItem: 'C001',
  assignedModules: new Set(),   // moduleId → assigned
  assignedAgents: new Set(),    // agentName → all modules assigned
  mgrFilter: 'today',
  monitorTimers: [],
  dynamicFlags: [],         // ids of calls flagged for review this session
  lastCallSummary: null,    // stats from the most recently completed call, used by flagForManager()
  lastCustomRange: null,    // { agentId, days, dateRangeLabel } — replayed if Dashboard is revisited
};

// ============================================================
// DATA — LIVE CALL SCRIPT
// ============================================================
const LIVE_SCRIPT = [
  { at: 0,     speaker: 'CUSTOMER', text: 'Hello, I was looking for a life insurance plan for my family. My husband and I have two kids.', sentiment: 65, buyIntent: 40, engagement: 55, stage: 'Exploring', triggers: [] },
  { at: 4000,  speaker: 'AGENT',    text: 'Good morning Priya! That\'s a wonderful step — protecting your family\'s future is so important. May I ask a few questions to understand your situation better?', sentiment: 68, buyIntent: 42, engagement: 58, stage: 'Exploring', triggers: ['greet'] },
  { at: 9000,  speaker: 'CUSTOMER', text: 'Sure. I\'m 34, my husband is 37. We both work. Combined income is around 18 lakh rupees a year. Our kids are 6 and 9.', sentiment: 70, buyIntent: 48, engagement: 62, stage: 'Exploring', triggers: ['nudge_next_question'] },
  { at: 15000, speaker: 'AGENT',    text: 'Thank you. Do you have any life cover currently — through your employer or personally?', sentiment: 70, buyIntent: 48, engagement: 62, stage: 'Needs Analysis', triggers: [] },
  { at: 20000, speaker: 'CUSTOMER', text: 'We have some group cover through work, maybe 10 lakh rupees each. But honestly I worry it\'s not enough, especially if something happens to both of us.', sentiment: 72, buyIntent: 60, engagement: 66, stage: 'Needs Analysis', triggers: ['nudge_coverage_gap', 'nudge_compliance'] },
  { at: 27000, speaker: 'AGENT',    text: 'Thank you for sharing that, Priya. Based on your profile, you\'re significantly under-protected — let me show you what a proper plan looks like.', sentiment: 73, buyIntent: 65, engagement: 67, stage: 'Presenting', triggers: ['nudge_product_match'] },
  { at: 33000, speaker: 'AGENT',    text: 'I\'d recommend our iSelect Smart360 plan — 2 crore rupees of cover at approximately 18,400 rupees a year. This would fully protect your family\'s needs, including your children\'s education.', sentiment: 75, buyIntent: 71, engagement: 67, stage: 'Presenting', triggers: ['product_presented'] },
  { at: 40000, speaker: 'CUSTOMER', text: 'That sounds reasonable. What about critical illness cover? My father had a heart condition.', sentiment: 76, buyIntent: 74, engagement: 70, stage: 'Presenting', triggers: ['nudge_ci_rider'] },
  { at: 46000, speaker: 'AGENT',    text: 'Good question. Given your family history, I\'d strongly recommend adding our Critical Illness Rider. It covers major illnesses for a small additional premium.', sentiment: 78, buyIntent: 78, engagement: 72, stage: 'Presenting', triggers: ['rider_discussed'] },
  { at: 52000, speaker: 'CUSTOMER', text: 'Okay, that makes sense. Can you send me a detailed quote?', sentiment: 82, buyIntent: 85, engagement: 78, stage: 'Closing', triggers: [] },
  { at: 57000, speaker: 'AGENT',    text: 'Absolutely — I\'ll generate a detailed proposal for you right away with everything we discussed.', sentiment: 84, buyIntent: 88, engagement: 80, stage: 'Closing', triggers: ['close'] },
  { at: 62000, speaker: 'SYSTEM',   text: '[Call ended — Duration: 1:02 | Lead status: Warm — Proposal pending]', sentiment: null, buyIntent: null, engagement: null, stage: null, triggers: ['end_call'] },
];

const COPILOT_GUIDANCE = {
  nudge_next_question: {
    id: 'G001', color: 'n-blue', icon: '💡',
    type: 'Next Best Question',
    action: 'Ask about the younger child\'s exact age',
    script: 'Unlocks Child Future Secure upsell worth ₹8K additional premium.',
    linkLabel: 'Use this →',
    complianceTick: null,
  },
  nudge_coverage_gap: {
    id: 'G002', color: 'n-amber', icon: '⚡',
    type: 'Coverage Gap',
    action: '₹20L group cover is 89% below benchmark',
    script: 'Recommended cover is 10× income (₹1.8 Cr). Lead with this gap — it\'s your strongest anchor.',
    linkLabel: 'Use this →',
    complianceTick: null,
  },
  nudge_compliance: {
    id: 'G003', color: 'n-red', icon: '⚠️',
    type: 'Compliance',
    action: 'Complete verbal needs analysis first',
    script: 'IRDAI mandate — confirm this before presenting any premium figure.',
    linkLabel: null,
    complianceTick: 'cc-needs',
  },
  nudge_product_match: {
    id: 'G004', color: 'n-green', icon: '🎯',
    type: 'Product Match',
    action: 'iSelect Smart360 — ₹2 Cr cover at ~₹18,400 pa',
    script: 'Dual-income family with young dependents is a strong fit.',
    linkLabel: 'Present this →',
    complianceTick: 'cc-product',
  },
  nudge_ci_rider: {
    id: 'G005', color: 'n-green', icon: '🎯',
    type: 'Product Match',
    action: 'Critical Illness Rider — strong fit',
    script: 'Disclosed family health history raises acceptance probability to ~74%.',
    linkLabel: 'Present this →',
    complianceTick: 'cc-rider',
  },
};

// ============================================================
// DATA — RECORDING TRANSCRIPT
// ============================================================
const RECORDING_TRANSCRIPT = [
  { ts:'00:00', speaker:'AGENT',    text:'Good morning! Thank you for calling Axis Max Life Insurance. My name is Vikram. How may I assist you today?', sentiment:72, sLabel:'Neutral' },
  { ts:'00:10', speaker:'CUSTOMER', text:'Yes, I\'m Ramesh Sharma. My claim CL-2024-08847 has been pending for 18 days now and I have not received any update at all.', sentiment:58, sLabel:'Cautious' },
  { ts:'00:22', speaker:'AGENT',    text:'Mr. Sharma, thank you for sharing your claim number. Let me check that for you right away.', sentiment:70, sLabel:'Neutral' },
  { ts:'00:38', speaker:'CUSTOMER', text:'I have called three times already. First they said 10 days, then 18 days — how much longer exactly?', sentiment:42, sLabel:'Cautious' },
  { ts:'01:05', speaker:'AGENT',    text:'I can see the system is showing that some additional documents are still required. Have you submitted the medical reports?', sentiment:62, sLabel:'Neutral' },
  { ts:'01:22', speaker:'CUSTOMER', text:'I have submitted everything! I emailed it on the 2nd. I have proof. Please check your end first.', sentiment:35, sLabel:'Frustrated' },
  { ts:'02:10', speaker:'AGENT',    text:'Sir, it is not reflecting in our system. Could you try resending? Sometimes emails do get missed on our end.', sentiment:40, sLabel:'Cautious' },
  { ts:'02:30', speaker:'CUSTOMER', text:'What! How many times do I have to send it? Is that your solution? I want to speak to a supervisor.', sentiment:28, sLabel:'Frustrated' },
  { ts:'02:52', speaker:'AGENT',    text:'Sir, the supervisor is currently in a meeting. Let me make a note of your concern.', sentiment:45, sLabel:'Cautious' },
  { ts:'03:10', speaker:'CUSTOMER', text:'Stop making notes and do something! It has been 18 days! This is completely unacceptable!', sentiment:22, sLabel:'Frustrated' },
  { ts:'03:30', speaker:'AGENT',    text:'Sir, I understand but we cannot commit to an exact timeline. There is a process we have to follow.', sentiment:38, sLabel:'Frustrated', flag:'compliance', flagText:'⚠ Deflection language used — IRDAI Grievance Redressal script was required here' },
  { ts:'03:52', speaker:'CUSTOMER', text:'Process! I will take this to the consumer forum. My money has been stuck for 18 days — this is a fraud!', sentiment:18, sLabel:'Frustrated' },
  { ts:'04:12', speaker:'AGENT',    text:'We cannot commit to a timeline at this stage. Please understand, the process takes time.', sentiment:25, sLabel:'Frustrated', flag:'compliance', flagText:'🔴 COMPLIANCE VIOLATION — Avoidance behaviour. Surrender signal imminent. IRDAI script not recited.' },
  { ts:'04:28', speaker:'CUSTOMER', text:'I am going to surrender my policy! Axis Max Life has been of no help to me! This is absolutely useless!', sentiment:15, sLabel:'Frustrated', flag:'churn', flagText:'🔴 EXPLICIT CHURN SIGNAL — "surrender my policy" at 4:28. IRDAI Grievance script should have fired immediately.' },
  { ts:'04:52', speaker:'AGENT',    text:'Sir, surrendering would not be the right decision. Please calm down. I genuinely want to help you.', sentiment:32, sLabel:'Frustrated' },
  { ts:'05:18', speaker:'CUSTOMER', text:'Calm down! The case has been pending for three weeks — you want me to calm down? Nobody is listening to me.', sentiment:28, sLabel:'Frustrated' },
  { ts:'05:42', speaker:'AGENT',    text:'Sir, I am listening to you. I am raising a priority escalation ticket right now.', sentiment:45, sLabel:'Cautious' },
  { ts:'06:05', speaker:'CUSTOMER', text:'Priority? You said that before too. How many days will it take to resolve?', sentiment:50, sLabel:'Cautious' },
  { ts:'06:18', speaker:'AGENT',    text:'Sir, the senior claims team will call you back within 48 hours. I will personally make sure of it.', sentiment:55, sLabel:'Cautious' },
  { ts:'06:30', speaker:'CUSTOMER', text:'Alright. Listen — my daughter\'s college starts next year. I was depending on this insurance for that. Do you have any education plan at Axis Max Life?', sentiment:58, sLabel:'Cautious', flag:'upsell', flagText:'✓ UPSELL SIGNAL at 6:30 — Education plan opportunity (confidence: 0.81). Agent acknowledged but did NOT present product. Est. revenue missed: ₹18,000/yr.' },
  { ts:'06:55', speaker:'AGENT',    text:'Yes, we do have education plans. We can go through that during the callback.', sentiment:60, sLabel:'Neutral' },
  { ts:'07:22', speaker:'CUSTOMER', text:'Okay. What is the ticket number?', sentiment:62, sLabel:'Neutral' },
  { ts:'07:35', speaker:'AGENT',    text:'It is ESC-2024-1847. You will receive an SMS within 5 minutes and a callback from the senior team within 48 hours.', sentiment:65, sLabel:'Neutral' },
  { ts:'08:02', speaker:'CUSTOMER', text:'Alright. Let us see.', sentiment:63, sLabel:'Neutral' },
  { ts:'08:18', speaker:'AGENT',    text:'Is there anything else I can help you with today?', sentiment:68, sLabel:'Neutral' },
  { ts:'08:30', speaker:'CUSTOMER', text:'No, that is all for now. Thank you.', sentiment:65, sLabel:'Neutral' },
  { ts:'08:42', speaker:'AGENT',    text:'Thank you for calling Axis Max Life Insurance, Mr. Sharma. Have a wonderful day.', sentiment:70, sLabel:'Neutral' },
  { ts:'09:42', speaker:'SYSTEM',   text:'[Call ended — Duration: 9m 42s | Escalation Ticket: ESC-2024-1847]', sentiment:null, sLabel:null },
];

// ============================================================
// DATA — AGENT SCORECARDS
// ============================================================
const AGENTS = [
  { id:'A01', name:'Vikram Nair',    av:'VN', calls:18, score:54, compliance:62, churn:2, missed:1, status:'coaching', statusLabel:'🔴 Coaching Required', avatarBg:'#DC2626' },
  { id:'A02', name:'Priya Kapoor',   av:'PK', calls:22, score:71, compliance:84, churn:0, missed:0, status:'monitor',  statusLabel:'⚠ Monitor',           avatarBg:'#D97706' },
  { id:'A03', name:'Rohan Shah',     av:'RS', calls:19, score:82, compliance:91, churn:0, missed:0, status:'ok',       statusLabel:'✅ On Track',          avatarBg:'#059669' },
  { id:'A04', name:'Anjali Rao',     av:'AR', calls:15, score:77, compliance:88, churn:1, missed:0, status:'monitor',  statusLabel:'⚠ Monitor',           avatarBg:'#D97706' },
  { id:'A05', name:'Suresh Kumar',   av:'SK', calls:21, score:69, compliance:79, churn:1, missed:1, status:'monitor',  statusLabel:'⚠ Monitor',           avatarBg:'#D97706' },
];

// ============================================================
// DATA — DASHBOARD TIMEFRAME FILTERS
// ============================================================
const MGR_FILTER_DATA = {
  today: {
    label: 'Today', dateRange: '18 Jun 2026',
    callsCount: 124, callsMult: 1,
    avgScore: 67, avgScoreStatus: '⚠ Below target (75)', avgScoreClass: 's-amber', kpiWarn: true,
    flaggedCount: 12, flaggedStatus: '🔴 Require review',
    activeLive: 3,
    donut: { pos: 45, neu: 35, neg: 20 },
    compliance: 77,
  },
  week: {
    label: 'This Week', dateRange: '12–18 Jun 2026',
    callsCount: 812, callsMult: 6.5,
    avgScore: 70, avgScoreStatus: '⚠ Below target (75)', avgScoreClass: 's-amber', kpiWarn: true,
    flaggedCount: 58, flaggedStatus: '🔴 Require review',
    activeLive: 3,
    donut: { pos: 49, neu: 33, neg: 18 },
    compliance: 80,
  },
  mtd: {
    label: 'Month to Date', dateRange: '1–18 Jun 2026',
    callsCount: 2104, callsMult: 17,
    avgScore: 72, avgScoreStatus: '🟢 Near target (75)', avgScoreClass: 's-green', kpiWarn: false,
    flaggedCount: 146, flaggedStatus: '🔴 Require review',
    activeLive: 3,
    donut: { pos: 52, neu: 31, neg: 17 },
    compliance: 83,
  },
};

// ============================================================
// DATA — FLAGGED CALLS
// ============================================================
const FLAGGED_CALLS = {
  C001: { customer:'Ramesh Sharma', agent:'Vikram Nair', agentId:'A01', time:'10:42 AM', duration:'9m 42s', score:54, flag:'Compliance + Churn Risk', severity:'critical', summary:'Customer threatened policy surrender at 4:28. IRDAI Grievance script not recited. Two critical compliance failures identified. Upsell opportunity missed.' },
  C002: { customer:'Deepa Menon',   agent:'Suresh Kumar',agentId:'A05', time:'09:18 AM', duration:'6m 15s', score:62, flag:'Missed Upsell', severity:'moderate', summary:'Customer mentioned retirement planning at 3:45. Agent did not present annuity product. Compliance adherence was acceptable. Overall handling adequate.' },
  C003: { customer:'Anil Verma',    agent:'Anjali Rao',  agentId:'A04', time:'11:05 AM', duration:'8m 30s', score:67, flag:'Escalation', severity:'moderate', summary:'Customer raised claim delay concern. Escalation ticket raised appropriately. Sentiment stabilised by end of call. Minor empathy gaps noted.' },
  C004: { customer:'Sunita Patel',  agent:'Priya Kapoor', agentId:'A02', time:'09:55 AM', duration:'7m 12s', score:71, flag:'Churn Risk', severity:'moderate', summary:'Customer indicated switching intent mid-call. Agent applied partial de-escalation. Churn risk reduced but not eliminated. Follow-up scheduled.' },
};

// ============================================================
// DATA — COACHING MODULES
// ============================================================
const COACHING_MODULES = [
  { id:'CM01', name:'Handling Claim Delay Objections', duration:'18 min', priority:'High',      priorityClass:'cm-p-high',      desc:'Techniques for managing customer frustration around delayed claims. Includes objection-handling scripts, empathy frameworks, and timeline communication best practices.' },
  { id:'CM02', name:'Empathetic De-escalation Techniques', duration:'22 min', priority:'High', priorityClass:'cm-p-high',      desc:'Advanced de-escalation module covering emotional tone management, active listening signals, and scripted responses for aggressive customer scenarios.' },
  { id:'CM03', name:'IRDAI Compliance Scripts',        duration:'8 min',  priority:'Mandatory', priorityClass:'cm-p-mandatory', desc:'Mandatory compliance training covering IRDAI Grievance Redressal procedures, complaint channel disclosure obligations, and trigger-phrase recognition.' },
];

// ============================================================
// NAVIGATION
// ============================================================
function switchModule(module, fromHistory) {
  // Home always redirects to the dashboard
  if (module === 'home') module = 'manager';

  // Push a history entry so the browser back button works
  if (!fromHistory) {
    history.pushState({ module }, '', '#' + module);
  }

  document.querySelectorAll('.screen').forEach(s => s.style.display = 'none');
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));

  STATE.module = module;

  // Show correct screen
  if (module === 'live') {
    document.getElementById('screen-live').style.display = 'flex';
    document.getElementById('tab-live').classList.add('active');
    document.querySelectorAll('.lst-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('lst-copilot').classList.add('active');
    refreshLiveSubtabs();
  } else if (module === 'recording') {
    document.getElementById('screen-recording').style.display = '';
    document.getElementById('tab-recording').classList.add('active');
  } else if (module === 'manager') {
    document.getElementById('screen-manager').style.display = 'flex';
    document.getElementById('tab-manager').classList.add('active');
    initManagerView();
  } else if (module === 'postcall') {
    document.getElementById('screen-postcall').style.display = '';
  }
}

// Enable the "Post-Call Analysis" sub-tab once a call summary exists
function refreshLiveSubtabs() {
  const btn = document.getElementById('lst-postcall');
  if (!btn) return;
  const content = document.getElementById('postcallContent');
  btn.disabled = !(content && content.innerHTML.trim().length > 0);
}

function showLiveSubview(view) {
  if (view === 'postcall') {
    switchModule('postcall');
  }
}

// ============================================================
// MODULE 1 — LIVE CALL SIMULATION
// ============================================================
// Static transcript data for monitored calls
const MONITOR_TRANSCRIPTS = {
  'Rohan Shah': [
    { speaker: 'AGENT',    text: 'Good morning! Thank you for calling Axis Max Life Insurance. My name is Rohan. How may I help you today?', sentiment: 78, label: 'Neutral' },
    { speaker: 'CUSTOMER', text: 'Hi Rohan, this is Kavita Singh. I just wanted to check the maturity details for my policy KS-77321.', sentiment: 76, label: 'Neutral' },
    { speaker: 'AGENT',    text: 'Of course, Ms. Singh. Let me pull that up for you right away. Could you please confirm your date of birth for verification?', sentiment: 78, label: 'Neutral' },
    { speaker: 'CUSTOMER', text: 'Sure, it is 14th March 1985.', sentiment: 78, label: 'Neutral' },
    { speaker: 'AGENT',    text: 'Thank you. I can see your policy matures on 1st September 2026. The maturity benefit is ₹8,50,000 plus applicable bonuses.', sentiment: 80, label: 'Neutral' },
    { speaker: 'CUSTOMER', text: 'That is great. Will the amount be directly credited to my bank account?', sentiment: 80, label: 'Neutral' },
    { speaker: 'AGENT',    text: 'Yes, absolutely. It will be credited to the registered bank account ending in 4821 within 7 working days of maturity.', sentiment: 82, label: 'Neutral' },
    { speaker: 'CUSTOMER', text: 'Perfect. Thank you so much, Rohan. That was very helpful.', sentiment: 84, label: 'Neutral' },
  ],
  'Priya Kapoor': [
    { speaker: 'AGENT',    text: 'Good morning! Thank you for calling Axis Max Life Insurance. My name is Priya. How can I assist you today?', sentiment: 72, label: 'Neutral' },
    { speaker: 'CUSTOMER', text: 'Hello, I am Mohan Das. I have been trying to update my nominee details for the past two weeks but nothing has changed.', sentiment: 58, label: 'Cautious' },
    { speaker: 'AGENT',    text: 'Mr. Das, I apologise for the delay. Let me check the status of your nominee update request right now.', sentiment: 65, label: 'Neutral' },
    { speaker: 'CUSTOMER', text: 'I submitted the form online. I even got a confirmation email. But when I log in, the old nominee name is still showing.', sentiment: 52, label: 'Cautious' },
    { speaker: 'AGENT',    text: 'I understand how concerning that must be. I can see the request is in our processing queue. It typically takes 10 to 14 business days.', sentiment: 58, label: 'Cautious' },
    { speaker: 'CUSTOMER', text: 'It has already been 14 days. I really need this sorted out. This is important to me.', sentiment: 46, label: 'Cautious' },
    { speaker: 'AGENT',    text: 'I completely understand, Mr. Das. Let me escalate this to our policy servicing team directly. I will ensure you get a confirmation within 24 hours.', sentiment: 55, label: 'Cautious' },
    { speaker: 'CUSTOMER', text: 'Alright. I hope this gets resolved this time. I have been waiting long enough.', sentiment: 54, label: 'Cautious' },
  ],
};

function monitorCall(agentName, customerName, avatarBg, initials, sentiment, sentLabel, duration, nudges) {
  // Clear any pending timers from a previously monitored call
  STATE.monitorTimers.forEach(t => clearTimeout(t));
  STATE.monitorTimers = [];

  document.getElementById('callIdle').style.display = 'none';
  document.getElementById('callActive').style.display = 'flex';

  // Patch slim header — keep the AGENT prominent (that's the card you clicked),
  // customer shown as the secondary subtitle and in the middle pill.
  document.getElementById('lchCustName').textContent = agentName;
  document.getElementById('lchCustSub').textContent = `Monitoring call with ${customerName}`;
  document.getElementById('lchAgentLbl').textContent = `Customer: ${customerName}`;
  document.getElementById('callTimerDisplay').textContent = duration;

  // Hide Priya-Sharma-specific panels while monitoring a different agent's call
  const custSection = document.getElementById('custProfileSection');
  const sigSection = document.getElementById('signalsSection');
  if (custSection) custSection.style.display = 'none';
  if (sigSection) sigSection.style.display = 'none';
  const stageBadge = document.getElementById('stageBadge');
  if (stageBadge) stageBadge.textContent = 'Monitoring';
  const sentPill = document.getElementById('sentimentBadgePill');
  if (sentPill) { sentPill.textContent = `${sentLabel === 'Positive' ? '😊' : sentLabel === 'Cautious' ? '😐' : '😟'} ${sentLabel}`; }

  // Render live transcript for this call
  const feed = document.getElementById('transcriptFeed');
  feed.innerHTML = '';

  // Small supervisor badge at top
  const badge = document.createElement('div');
  badge.style.cssText = 'background:#F5F3FF;border:1px solid rgba(105,65,198,0.25);border-radius:6px;padding:6px 12px;margin-bottom:10px;font-size:11px;color:#6941C6;display:flex;align-items:center;gap:6px';
  badge.innerHTML = '<span>👁</span> <span>Supervisor view — <strong>' + agentName + ' × ' + customerName + '</strong> · Read-only</span>';
  feed.appendChild(badge);

  // Render each utterance with a brief stagger
  const lines = MONITOR_TRANSCRIPTS[agentName] || [];
  lines.forEach((line, i) => {
    const lineTimer = setTimeout(() => {
      const el = document.createElement('div');
      const spLower = line.speaker.toLowerCase();
      el.className = `utterance ${spLower}`;
      const avText    = spLower === 'agent' ? initials : customerName.split(' ').map(w => w[0]).join('').toUpperCase();
      const avBg      = spLower === 'agent' ? avatarBg : '#92400E';
      const avClass   = spLower === 'agent' ? 'av-agent' : 'av-customer';
      const spLabel   = spLower === 'agent' ? `AGENT (${agentName.split(' ')[0]})` : `CUSTOMER (${customerName.split(' ')[0]})`;
      const bClass    = { Neutral:'badge-neutral', Cautious:'badge-cautious', Frustrated:'badge-frustrated' }[line.label] || 'badge-neutral';
      el.innerHTML = `
        <div class="utt-avatar ${avClass}" style="background:${avBg}">${avText}</div>
        <div class="utt-body">
          <div class="utt-meta">
            <span class="utt-speaker">${spLabel}</span>
            <span class="utt-badge ${bClass}">${line.label}</span>
          </div>
          <div class="utt-bubble">${line.text}</div>
        </div>`;
      feed.appendChild(el);
      feed.scrollTop = feed.scrollHeight;
    }, i * 280);
    STATE.monitorTimers.push(lineTimer);
  });

  // Assist panel — show monitoring status instead of live nudges
  document.getElementById('nudgeCount').textContent = nudges > 0 ? `${nudges} active` : 'No active nudges';
  document.getElementById('nudgeCards').innerHTML = `
    <div class="lac-monitor-note">${nudges > 0 ? `De-escalation script sent to ${agentName}` : `${agentName} handling well — no intervention needed`}</div>
    <button class="btn btn-outline btn-sm" style="width:100%;margin-top:8px" onclick="stopMonitoring()">← Back to All Calls</button>`;

  // Once the monitored transcript finishes, mark the call ended and build its scorecard
  const endTimer = setTimeout(() => {
    const sysEl = document.createElement('div');
    sysEl.className = 'utterance system';
    sysEl.innerHTML = `<div class="utt-avatar av-system">⚙</div><div class="utt-body"><div class="utt-bubble">[Call ended — Duration: ${duration}]</div></div>`;
    feed.appendChild(sysEl);
    feed.scrollTop = feed.scrollHeight;

    buildMonitoredCallSummary(agentName, customerName, duration);

    document.getElementById('nudgeCards').innerHTML = `
      <div class="lac-monitor-note">✓ Call ended — see the "Post-Call Analysis" tab above</div>
      <button class="btn btn-outline btn-sm" style="width:100%;margin-top:8px" onclick="stopMonitoring()">← Back to All Calls</button>`;
  }, lines.length * 280 + 700);
  STATE.monitorTimers.push(endTimer);

  showToast(`Monitoring ${agentName}'s call`, 'info');
}

function stopMonitoring() {
  STATE.monitorTimers.forEach(t => clearTimeout(t));
  STATE.monitorTimers = [];
  document.getElementById('callActive').style.display = 'none';
  document.getElementById('callIdle').style.display = '';
  // Restore transcript feed for Ramesh's call
  document.getElementById('transcriptFeed').innerHTML = `
    <div class="tx-placeholder" id="txPlaceholder">
      <div class="tx-dots"><span></span><span></span><span></span></div>
      <p>Waiting for conversation to begin…</p>
    </div>`;
  // Restore header defaults
  document.getElementById('lchCustName').textContent = 'Priya Sharma';
  document.getElementById('lchCustSub').textContent = 'Software Manager · Bengaluru';
  document.getElementById('lchAgentLbl').textContent = 'Agent: Ramesh K.';
  // Restore Priya-Sharma-specific panels
  const custSection = document.getElementById('custProfileSection');
  const sigSection = document.getElementById('signalsSection');
  if (custSection) custSection.style.display = '';
  if (sigSection) sigSection.style.display = '';
  const stageBadge = document.getElementById('stageBadge');
  if (stageBadge) stageBadge.textContent = 'Exploring';
  const sentPill = document.getElementById('sentimentBadgePill');
  if (sentPill) { sentPill.textContent = '😊 Positive'; sentPill.className = 'sentiment-badge sp-positive'; }
}

function startSimulatedCall() {
  STATE.monitorTimers.forEach(t => clearTimeout(t));
  STATE.monitorTimers = [];
  STATE.callStatus = 'active';
  STATE.callSeconds = 0;
  STATE.sentimentHistory = [];
  STATE.buyIntentHistory = [];
  STATE.engagementHistory = [];
  STATE.firedGuidance = [];
  STATE.nudgeCount = 0;
  STATE.nudgeActed = {};
  STATE.complianceDone = new Set();

  document.getElementById('callIdle').style.display = 'none';
  document.getElementById('callActive').style.display = 'flex';
  document.getElementById('onCallBadge').style.display = 'flex';

  // Reset header (in case we just came from monitoring another agent)
  document.getElementById('lchCustName').textContent = 'Priya Sharma';
  document.getElementById('lchCustSub').textContent = 'Software Manager · Bengaluru';
  document.getElementById('lchAgentLbl').textContent = 'Agent: Ramesh K.';

  // Restore Priya-Sharma-specific panels (in case we just came from monitoring)
  const custSection = document.getElementById('custProfileSection');
  const sigSection = document.getElementById('signalsSection');
  if (custSection) custSection.style.display = '';
  if (sigSection) sigSection.style.display = '';

  // Reset transcript header badges
  document.getElementById('stageBadge').textContent = 'Exploring';
  const sentPill = document.getElementById('sentimentBadgePill');
  sentPill.textContent = '😊 Positive';
  sentPill.className = 'sentiment-badge sp-positive';

  // Reset conversation signals
  document.getElementById('sigBuyIntent').textContent = '40%';
  document.getElementById('sigSentiment').textContent = '65%';
  document.getElementById('sigEngagement').textContent = '55%';

  // Reset transcript
  document.getElementById('transcriptFeed').innerHTML = `
    <div class="tx-placeholder" id="txPlaceholder" style="display:none">
      <div class="tx-dots"><span></span><span></span><span></span></div>
      <p>Waiting for conversation to begin…</p>
    </div>`;

  // Reset assist panel — AI Copilot guidance
  document.getElementById('nudgeCards').innerHTML = '<div class="lac-empty" id="nudgePlaceholder">Analysing conversation…</div>';
  document.getElementById('nudgeCount').textContent = 'Monitoring…';

  // Reset sales compliance checklist
  document.getElementById('complianceList').innerHTML = `
    <div class="cc-item" id="cc-greet">  <span class="cc-icon pending">○</span><span class="cc-text">Greeting</span></div>
    <div class="cc-item" id="cc-needs">   <span class="cc-icon fail">○</span><span class="cc-text cc-fail">Needs analysis completed</span></div>
    <div class="cc-item" id="cc-product"> <span class="cc-icon pending">○</span><span class="cc-text">Product presented</span></div>
    <div class="cc-item" id="cc-rider">   <span class="cc-icon pending">○</span><span class="cc-text">Rider discussed</span></div>
    <div class="cc-item" id="cc-close">   <span class="cc-icon pending">○</span><span class="cc-text">Professional closing</span></div>`;

  // Reset detected signals
  document.getElementById('intentsList').innerHTML = `<div class="intent-row"><span class="ir-name">Life Insurance Inquiry</span><span class="ir-score">0.95</span></div>`;

  // Start timer
  STATE.callInterval = setInterval(() => {
    STATE.callSeconds++;
    const m = String(Math.floor(STATE.callSeconds / 60)).padStart(2, '0');
    const s = String(STATE.callSeconds % 60).padStart(2, '0');
    const time = `${m}:${s}`;
    document.getElementById('callTimerDisplay').textContent = time;
    document.getElementById('navTimer').textContent = time;
  }, 1000);

  // Schedule utterances
  STATE.scriptTimers = [];
  LIVE_SCRIPT.forEach(line => {
    const t = setTimeout(() => processLiveUtterance(line), line.at);
    STATE.scriptTimers.push(t);
  });
}

function processLiveUtterance(line) {
  if (STATE.callStatus !== 'active') return;

  // Show typing indicator briefly
  const typingRow = document.getElementById('typingRow');
  typingRow.style.display = 'flex';

  setTimeout(() => {
    typingRow.style.display = 'none';

    if (line.speaker === 'SYSTEM') {
      appendUtterance(line.speaker, line.text, line.at);
      handleTriggers(line.triggers, line);
      return;
    }

    // Update conversation signals + stage/sentiment badges
    if (line.sentiment !== null) {
      STATE.sentimentHistory.push(line.sentiment);
      STATE.buyIntentHistory.push(line.buyIntent);
      STATE.engagementHistory.push(line.engagement);
      updateSignals(line.buyIntent, line.sentiment, line.engagement);
      updateSentimentPill(line.sentiment);
    }
    if (line.stage) updateStageBadge(line.stage);

    // Append transcript bubble
    appendUtterance(line.speaker, line.text, line.at);

    // Handle triggers
    handleTriggers(line.triggers || [], line);
  }, 600);
}

function updateSignals(buyIntent, sentiment, engagement) {
  const bi = document.getElementById('sigBuyIntent');
  const se = document.getElementById('sigSentiment');
  const en = document.getElementById('sigEngagement');
  if (bi) bi.textContent = `${buyIntent}%`;
  if (se) se.textContent = `${sentiment}%`;
  if (en) en.textContent = `${engagement}%`;
}

function updateStageBadge(stage) {
  const el = document.getElementById('stageBadge');
  if (el) el.textContent = stage;
}

function updateSentimentPill(sentiment) {
  const el = document.getElementById('sentimentBadgePill');
  if (!el) return;
  let emoji = '😐', label = 'Neutral', cls = 'sp-neutral';
  if (sentiment >= 75) { emoji = '😊'; label = 'Positive'; cls = 'sp-positive'; }
  else if (sentiment < 55) { emoji = '😟'; label = 'Cautious'; cls = 'sp-cautious'; }
  el.textContent = `${emoji} ${label}`;
  el.className = `sentiment-badge ${cls}`;
}

function formatCallTime(ms) {
  const totalSec = Math.floor(ms / 1000);
  const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function appendUtterance(speaker, text, atMs) {
  const feed = document.getElementById('transcriptFeed');
  const el = document.createElement('div');
  const spLower = speaker.toLowerCase();
  el.className = `utterance ${spLower}`;

  let avatarClass = 'av-agent';
  let avText = 'RK';
  if (spLower === 'customer') { avatarClass = 'av-customer'; avText = 'PS'; }
  if (spLower === 'system') { avatarClass = 'av-system'; avText = '⚙'; }

  const ts = atMs != null ? formatCallTime(atMs) : '';

  if (spLower === 'system') {
    el.innerHTML = `<div class="utt-avatar ${avatarClass}">${avText}</div><div class="utt-body"><div class="utt-bubble">${text}</div></div>`;
  } else {
    const spLabel = spLower === 'agent' ? 'AGENT · RAMESH K.' : 'CUSTOMER · PRIYA S.';
    el.innerHTML = `
      <div class="utt-avatar ${avatarClass}">${avText}</div>
      <div class="utt-body">
        <div class="utt-meta"><span class="utt-speaker">${spLabel}</span></div>
        <div class="utt-bubble">${text}</div>
        <div class="utt-ts">${ts}</div>
      </div>`;
  }

  feed.appendChild(el);
  feed.scrollTop = feed.scrollHeight;
}

function handleTriggers(triggers, line) {
  triggers.forEach(trigger => {
    switch(trigger) {
      case 'greet':            tickCompliance('cc-greet'); break;
      case 'close':            tickCompliance('cc-close'); break;
      case 'product_presented':tickCompliance('cc-product'); break;
      case 'rider_discussed':  tickCompliance('cc-rider'); break;
      case 'nudge_next_question':
        setTimeout(() => fireNudge('nudge_next_question'), 600);
        break;
      case 'nudge_coverage_gap':
        setTimeout(() => fireNudge('nudge_coverage_gap'), 600);
        break;
      case 'nudge_compliance':
        setTimeout(() => fireNudge('nudge_compliance'), 1000);
        break;
      case 'nudge_product_match':
        setTimeout(() => fireNudge('nudge_product_match'), 600);
        break;
      case 'nudge_ci_rider':
        setTimeout(() => fireNudge('nudge_ci_rider'), 600);
        showIntent('intentHealth');
        break;
      case 'end_call':
        endCall();
        break;
    }
  });
}

function tickCompliance(itemId) {
  const el = document.getElementById(itemId);
  if (!el) return;
  STATE.complianceDone.add(itemId);
  const icon = el.querySelector('.cc-icon');
  if (icon) {
    icon.classList.remove('pending', 'fail', 'warn');
    icon.classList.add('done');
    icon.textContent = '✓';
  }
  const text = el.querySelector('.cc-text');
  if (text) text.classList.remove('cc-fail', 'cc-warn-text');
}

// Compact, actionable live-assist guidance card (right panel)
function fireNudge(nudgeKey) {
  const nudge = COPILOT_GUIDANCE[nudgeKey];
  if (!nudge) return;
  STATE.nudgeCount++;
  STATE.firedGuidance.push(nudgeKey);

  const placeholder = document.getElementById('nudgePlaceholder');
  if (placeholder) placeholder.style.display = 'none';

  const nshCount = document.getElementById('nudgeCount');
  if (nshCount) nshCount.textContent = `${STATE.nudgeCount} active`;

  const cards = document.getElementById('nudgeCards');
  const card = document.createElement('div');
  card.className = `nudge-compact ${nudge.color}`;
  card.id = `nudge-${nudge.id}`;
  card.innerHTML = `
    <div class="nc-type">${nudge.icon} ${nudge.type}</div>
    <div class="nc-action">${nudge.action}</div>
    <div class="nc-script">${nudge.script}</div>
    ${nudge.linkLabel ? `<button class="nc-done-btn" onclick="actOnNudge('${nudgeKey}','${nudge.id}',this)">${nudge.linkLabel}</button>` : ''}
  `;
  cards.appendChild(card);
  showToast(nudge.action, 'warning');
}

function actOnNudge(nudgeKey, nudgeId, btn) {
  if (STATE.nudgeActed[nudgeId]) return;
  STATE.nudgeActed[nudgeId] = true;
  const card = document.getElementById(`nudge-${nudgeId}`);
  if (card) card.classList.add('acted');
  btn.textContent = '✓ Used';
  btn.disabled = true;

  const nudge = COPILOT_GUIDANCE[nudgeKey];
  if (nudge && nudge.complianceTick) tickCompliance(nudge.complianceTick);
  showToast('Marked done — compliance checklist updated', 'success');
}

function showIntent(id) {
  if (document.getElementById(id)) return; // already shown
  const intents = {
    intentHealth: { name: 'Family Health History Disclosed', score: '0.88', cls: 'intent-row-good' },
  };
  const intent = intents[id];
  if (!intent) return;
  const list = document.getElementById('intentsList');
  if (!list) return;
  const row = document.createElement('div');
  row.className = `intent-row ${intent.cls}`;
  row.id = id;
  row.innerHTML = `<span class="ir-name">${intent.name}</span><span class="ir-score">${intent.score}</span>`;
  list.appendChild(row);
}

function endCall() {
  if (STATE.callStatus !== 'active') return;
  STATE.callStatus = 'ended';
  clearInterval(STATE.callInterval);
  STATE.scriptTimers.forEach(t => clearTimeout(t));
  document.getElementById('onCallBadge').style.display = 'none';
  showToast('Call ended — generating call scorecard…', 'info');
  setTimeout(() => buildPostCallSummary(), 1500);
}

function handleSimInput() {
  const input = document.getElementById('simInput');
  const val = input.value.trim();
  if (!val) return;
  appendUtterance('CUSTOMER', val, STATE.callSeconds * 1000);
  input.value = '';
  showToast('AI Copilot listening for new signals…', 'info');
}

function generateQuote() {
  showToast('Quote generated — iSelect Smart360, ₹2Cr cover, ₹18,400/yr + CI Rider', 'success');
}

function buildPostCallSummary() {
  const duration = `${String(Math.floor(STATE.callSeconds/60)).padStart(2,'0')}:${String(STATE.callSeconds%60).padStart(2,'0')}`;
  const needsCompleted = STATE.complianceDone.has('cc-needs');
  const ciDiscussed = STATE.nudgeActed['G005'];
  const signalsCaught = STATE.firedGuidance.length;
  const complianceMiss = needsCompleted ? 0 : 1;
  const lastBuyIntent = STATE.buyIntentHistory.length ? STATE.buyIntentHistory[STATE.buyIntentHistory.length - 1] : 70;
  const productMatch = STATE.firedGuidance.includes('nudge_ci_rider') ? 91 : STATE.firedGuidance.includes('nudge_product_match') ? 78 : 55;
  const leadQuality = lastBuyIntent >= 80 ? 'Hot' : lastBuyIntent >= 55 ? 'Warm' : 'Cold';
  const leadColor = lastBuyIntent >= 80 ? '#DC2626' : lastBuyIntent >= 55 ? '#D97706' : '#3B82F6';

  const skills = [
    { name: 'Probing',            score: 82,                          color: '#059669' },
    { name: 'Objection Handling', score: ciDiscussed ? 75 : 55,        color: ciDiscussed ? '#059669' : '#D97706' },
    { name: 'Product Knowledge',  score: 88,                          color: '#059669' },
    { name: 'Compliance',         score: needsCompleted ? 75 : 40,    color: needsCompleted ? '#059669' : '#DC2626' },
    { name: 'Closing',            score: 67,                          color: '#3B82F6' },
    { name: 'Rapport Building',   score: 90,                          color: '#059669' },
  ];
  const overallScore = Math.round(skills.reduce((sum, s) => sum + s.score, 0) / skills.length);
  const overallColor = overallScore >= 75 ? '#059669' : overallScore >= 55 ? '#D97706' : '#DC2626';

  const feedback = [
    { type: 'ok',   icon: '✓', text: 'Excellent opener — warm tone established immediately. Customer opened up within 2 turns. Maintain this consultative approach.' },
    { type: 'ok',   icon: '✓', text: 'Coverage gap correctly identified and pivoted to iSelect Smart360 — textbook signal-to-product alignment.' },
    { type: 'warn', icon: '⚠', text: `Objection handling score at ${ciDiscussed ? 75 : 55}. ${ciDiscussed ? 'CI Rider concern addressed, but could probe deeper into the father\'s specific condition.' : 'CI Rider question was answered quickly without exploring the father\'s specific condition. Use the family-health-history probing script next time.'}` },
    needsCompleted
      ? { type: 'ok',   icon: '✓', text: 'Full verbal needs analysis was completed before the premium figure was presented — IRDAI mandate satisfied.' }
      : { type: 'crit', icon: '✕', text: 'Compliance miss: Full verbal needs analysis was not completed before the premium figure (₹18,400 pa) was presented. Mandatory under IRDAI needs-analysis guidelines. This must be corrected in every call.' },
    { type: 'warn', icon: '⚠', text: 'Missed Child Future Secure upsell despite the younger child being only 6 — strong eligibility signal unexplored.' },
  ];

  const kpis = [
    { val: overallScore, label: 'Overall Score', color: overallColor },
    { val: duration, label: 'Duration', color: '#3B82F6' },
    { val: signalsCaught, label: 'Signals Caught', color: '#059669' },
    { val: complianceMiss, label: 'Compliance Miss', color: complianceMiss ? '#DC2626' : '#059669' },
    { val: `${productMatch}%`, label: 'Product Match', color: '#059669' },
    { val: leadQuality, label: 'Lead Quality', color: leadColor },
  ];

  const html = renderCallScorecardHTML({
    customerName: 'Priya Sharma',
    kpis, skills, feedback,
    training: 'Module 7 — Objection Handling + IRDAI Compliance Refresh',
    showActions: true,
  });

  document.getElementById('postcallContent').innerHTML = html;
  switchModule('postcall');
  STATE.mgrSummaryEnabled = true;

  // Stash stats so "Flag for Review" can push this call into the Dashboard queue
  STATE.lastCallSummary = {
    customer: 'Priya Sharma',
    agent: 'Ramesh K.',
    time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    duration,
    score: overallScore,
    flag: complianceMiss ? 'Compliance + Mis-Sell Risk' : 'Needs Follow-up',
    severity: complianceMiss ? 'critical' : 'moderate',
    summary: `iSelect Smart360 sales call. ${complianceMiss ? 'Needs analysis was not fully completed before the premium figure was presented — IRDAI compliance gap.' : 'Needs analysis was completed appropriately.'} Lead quality: ${leadQuality}.`,
  };
}

// Shared scorecard template used by both the main sales call and monitored calls
function renderCallScorecardHTML(opts) {
  const { customerName, kpis, skills, feedback, training, showActions } = opts;
  return `
    <div class="pc-scorecard-hdr">
      <span class="pc-sc-title">Call Scorecard — ${customerName}</span>
      <span class="pc-sc-date">${new Date().toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}</span>
    </div>

    <div class="pc-kpi-strip">
      ${kpis.map(k => `<div class="pc-kpi"><div class="pc-kpi-val" style="color:${k.color}">${k.val}</div><div class="pc-kpi-lbl">${k.label}</div></div>`).join('')}
    </div>

    <div class="pc-scorecard-body">
      <div class="pc-sb-col">
        <div class="pc-sb-hdr">Skill Breakdown</div>
        ${skills.map(s => `
          <div class="skill-row">
            <span class="skill-name">${s.name}</span>
            <div class="skill-bar-track"><div class="skill-bar-fill" style="width:${s.score}%;background:${s.color}"></div></div>
            <span class="skill-val">${s.score}</span>
          </div>`).join('')}
      </div>

      <div class="pc-cf-col">
        <div class="pc-sb-hdr">AI Coaching Feedback</div>
        ${feedback.map(f => `
          <div class="cf-item cf-${f.type}">
            <span class="cf-icon">${f.icon}</span>
            <span class="cf-text">${f.text}</span>
          </div>`).join('')}

        ${training ? `
        <div class="pc-training-box">
          <div class="pt-lbl">Recommended Training</div>
          <div class="pt-name">${training}</div>
        </div>` : ''}

        ${showActions ? `
        <div class="pc-action-row">
          <button class="btn-crm" id="btnPushCrm" onclick="pushToCRM(this)">Push to CRM</button>
          <button class="btn-proposal" id="btnProposal" onclick="generateProposal(this)">Generate Proposal</button>
        </div>` : ''}
      </div>
    </div>`;
}

// Post-call scorecard for a supervisor-monitored call (Rohan Shah / Priya Kapoor)
function buildMonitoredCallSummary(agentName, customerName, duration) {
  let kpis, skills, feedback, training;
  let overallScore, flagReason, severity, summaryText;

  if (agentName === 'Rohan Shah') {
    overallScore = 91;
    flagReason = 'Service Excellence — No Action Needed';
    severity = 'moderate';
    summaryText = 'Smooth maturity benefit enquiry. Identity verified before disclosure, accurate payout details given, customer ended the call satisfied.';
    kpis = [
      { val: 91, label: 'Overall Score', color: '#059669' },
      { val: duration, label: 'Duration', color: '#3B82F6' },
      { val: 1, label: 'Signals Caught', color: '#059669' },
      { val: 0, label: 'Compliance Miss', color: '#059669' },
      { val: '100%', label: 'Resolution', color: '#059669' },
      { val: 'Resolved', label: 'Call Outcome', color: '#059669' },
    ];
    skills = [
      { name: 'Probing',            score: 85, color: '#059669' },
      { name: 'Objection Handling', score: 92, color: '#059669' },
      { name: 'Product Knowledge',  score: 90, color: '#059669' },
      { name: 'Compliance',         score: 95, color: '#059669' },
      { name: 'Closing',            score: 88, color: '#059669' },
      { name: 'Rapport Building',   score: 94, color: '#059669' },
    ];
    feedback = [
      { type: 'ok', icon: '✓', text: 'Identity verification completed before disclosing policy details — fully compliant.' },
      { type: 'ok', icon: '✓', text: 'Clear, accurate maturity benefit and payout timeline communicated to the customer.' },
      { type: 'ok', icon: '✓', text: 'Customer expressed satisfaction at call close — strong rapport maintained throughout.' },
    ];
    training = null;
  } else {
    overallScore = 64;
    flagReason = 'Service Delay — Escalated';
    severity = 'critical';
    summaryText = 'Customer frustrated over a 14-day nominee update delay. De-escalation nudge applied; agent escalated to policy servicing with a 24-hour commitment.';
    kpis = [
      { val: 64, label: 'Overall Score', color: '#D97706' },
      { val: duration, label: 'Duration', color: '#3B82F6' },
      { val: 1, label: 'Signals Caught', color: '#059669' },
      { val: 0, label: 'Compliance Miss', color: '#059669' },
      { val: '70%', label: 'Resolution', color: '#D97706' },
      { val: 'Escalated', label: 'Call Outcome', color: '#D97706' },
    ];
    skills = [
      { name: 'Probing',            score: 70, color: '#D97706' },
      { name: 'Objection Handling', score: 58, color: '#D97706' },
      { name: 'Product Knowledge',  score: 75, color: '#059669' },
      { name: 'Compliance',         score: 80, color: '#059669' },
      { name: 'Closing',            score: 65, color: '#D97706' },
      { name: 'Rapport Building',   score: 72, color: '#D97706' },
    ];
    feedback = [
      { type: 'warn', icon: '⚠', text: 'Customer expressed frustration over a 14-day nominee update delay — de-escalation nudge was sent and applied.' },
      { type: 'ok',   icon: '✓', text: 'Agent escalated to the policy servicing team with a clear 24-hour resolution commitment.' },
      { type: 'warn', icon: '⚠', text: 'Could have proactively checked escalation status before the customer had to push for an update.' },
    ];
    training = 'Module 4 — Service Recovery &amp; Proactive Updates';
  }

  const html = renderCallScorecardHTML({ customerName, kpis, skills, feedback, training, showActions: false });
  document.getElementById('postcallContent').innerHTML = html;
  refreshLiveSubtabs();

  // Stash stats so "Flag for Review" can push this call into the Dashboard queue
  STATE.lastCallSummary = {
    customer: customerName,
    agent: agentName,
    time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    duration,
    score: overallScore,
    flag: flagReason,
    severity,
    summary: summaryText,
  };
}

function pushToCRM(btn) {
  btn.textContent = '✓ Pushed to CRM';
  btn.disabled = true;
  btn.classList.add('done');
  showToast('Lead pushed to CRM', 'success');
}

function generateProposal(btn) {
  btn.textContent = '✓ Proposal Generated';
  btn.disabled = true;
  btn.classList.add('done');
  showToast('Proposal generated — iSelect Smart360 + CI Rider', 'success');
}

// ============================================================
// MODULE 2 — RECORDING INTELLIGENCE
// ============================================================
function handleFileDrop(e) {
  e.preventDefault();
  document.getElementById('uploadZone').classList.remove('dragging');
  const file = e.dataTransfer.files[0];
  if (file) processFile(file);
}

function handleFileSelect(e) {
  const file = e.target.files[0];
  if (file) processFile(file);
}

function processFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (!['wav','mp3','m4a'].includes(ext)) {
    showToast('Supported formats: WAV, MP3, M4A. Please try again.', 'error');
    return;
  }
  if (file.size > 200 * 1024 * 1024) {
    showToast('File too large. Maximum file size is 200 MB.', 'error');
    return;
  }

  STATE.recordingFile = file;
  STATE.isDemoFile = file.name.toLowerCase().includes('lp84429') || file.name.toLowerCase().includes('demo_call');

  // Show upload progress
  const uploadZone = document.getElementById('uploadZone');
  const progressArea = document.getElementById('uploadProgressArea');
  uploadZone.style.display = 'none';
  progressArea.style.display = 'block';
  document.getElementById('upaFile').textContent = `📎 ${file.name} (${(file.size/1024).toFixed(0)} KB)`;

  const fill = document.getElementById('upaFill');
  const status = document.getElementById('upaStatus');
  let pct = 0;
  const uploadInterval = setInterval(() => {
    pct += 12;
    fill.style.width = `${Math.min(pct, 100)}%`;
    status.textContent = pct < 100 ? `Uploading… ${Math.min(pct,100)}%` : 'Upload complete ✓';
    if (pct >= 100) {
      clearInterval(uploadInterval);
      setTimeout(() => startProcessing(file), 600);
    }
  }, 150);
}

function startProcessing(file) {
  document.getElementById('uploadProgressArea').style.display = 'none';
  document.getElementById('processingScreen').style.display = 'flex';

  const agents = ['transcript','sentiment','compliance','coaching'];
  const delays = [900, 1600, 2500, 3500];
  let elapsed = 0;
  const elapsedEl = document.getElementById('procElapsed');
  const elapsedTimer = setInterval(() => {
    elapsed++;
    if (elapsedEl) elapsedEl.textContent = `${elapsed}s elapsed`;
  }, 1000);

  agents.forEach((agent, i) => {
    setTimeout(() => {
      const dot = document.getElementById(`pa-${agent}`).querySelector('.pa-dot');
      const st  = document.getElementById(`pas-${agent}`);
      dot.classList.remove('running'); dot.classList.add('done');
      st.textContent = 'Complete ✓'; st.className = 'pa-st done';
    }, delays[i]);
  });

  setTimeout(() => {
    clearInterval(elapsedTimer);
    document.getElementById('processingScreen').style.display = 'none';
    showAnalysisResults(file);
  }, 4200);
}

function showAnalysisResults(file) {
  document.getElementById('analysisView').style.display = 'flex';
  document.getElementById('atbFilename').textContent = file.name;
  document.getElementById('recFileName').textContent = file.name;
  document.getElementById('recTimestamp').textContent = new Date().toLocaleString('en-IN', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });

  // Set up audio player
  const audioEl = document.getElementById('audioEl');
  if (audioEl) {
    audioEl.src = URL.createObjectURL(file);
  }

  renderWaveform();
  renderTranscript();
  renderAIReport();
  STATE.mgrSummaryEnabled = true;
}

function renderWaveform() {
  const svg = document.getElementById('waveformSvg');
  if (!svg) return;
  const bars = 70;
  const W = 280, H = 56;
  const barW = W / bars - 1;
  let svgContent = '';
  for (let i = 0; i < bars; i++) {
    const h = 8 + Math.random() * (H * 0.7);
    const y = (H - h) / 2;
    const x = i * (W / bars);
    const isPeak = (i >= 28 && i <= 36); // frustration zone ~3:10-4:28
    const color = isPeak ? '#FCA5A5' : '#D1D5DB';
    svgContent += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" fill="${color}" rx="1.5"/>`;
  }
  svg.innerHTML = svgContent;

  // Markers
  const markerLayer = document.getElementById('wfMarkerLayer');
  if (!markerLayer) return;
  // 4:12 = 252/582 = 43.3%, 6:30 = 390/582 = 67%
  markerLayer.innerHTML = `
    <div class="wf-marker" data-label="4:12" style="left:43%;background:#DC2626;opacity:0.7" onclick="seekAudio(252)" title="Surrender threat — 4:12"></div>
    <div class="wf-marker" data-label="6:30" style="left:67%;background:#059669;opacity:0.7" onclick="seekAudio(390)" title="Upsell signal — 6:30"></div>
  `;
}

function seekAudio(seconds) {
  const audioEl = document.getElementById('audioEl');
  if (audioEl && audioEl.src) {
    audioEl.currentTime = seconds;
    audioEl.play().catch(() => {});
    // Scroll transcript to relevant time
    scrollTranscriptTo(seconds);
    showToast(`Jumped to ${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`, 'info');
  }
}

function scrollTranscriptTo(seconds) {
  const rows = document.querySelectorAll('#fullTxFeed .tx-row');
  rows.forEach(row => {
    const ts = row.dataset.ts;
    if (!ts) return;
    const [m, s] = ts.split(':').map(Number);
    const rowSec = m * 60 + s;
    if (Math.abs(rowSec - seconds) < 30) {
      row.classList.add('search-highlight');
      row.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => row.classList.remove('search-highlight'), 3000);
    }
  });
}

function setSpeed(speed, btn) {
  const audioEl = document.getElementById('audioEl');
  if (audioEl) audioEl.playbackRate = speed;
  document.querySelectorAll('.sp-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function renderTranscript() {
  const feed = document.getElementById('fullTxFeed');
  if (!feed) return;

  const data = STATE.isDemoFile ? RECORDING_TRANSCRIPT : getGenericTranscript();

  feed.innerHTML = data.map(row => {
    if (!row.speaker) return '';
    const spClass = row.speaker === 'AGENT' ? 'spk-agent' : row.speaker === 'CUSTOMER' ? 'spk-customer' : 'spk-system';
    const badgeMap = { Neutral:'b-neutral', Cautious:'b-cautious', Frustrated:'b-frustrated', Calm:'b-calm' };
    const badgeClass = badgeMap[row.sLabel] || '';

    const [m, s] = (row.ts || '00:00').split(':').map(Number);
    const secTotal = m * 60 + s;

    let badge = row.sLabel && row.sLabel !== 'null' ? `<span class="tx-badge ${badgeClass}">${row.sLabel}</span>` : '';
    let flagHtml = '';
    if (row.flag === 'compliance') flagHtml = `<div class="tx-flag-tooltip tx-flag-amber">${row.flagText}</div>`;
    if (row.flag === 'churn')      flagHtml = `<div class="tx-flag-tooltip tx-flag-red">${row.flagText}</div>`;
    if (row.flag === 'upsell')     flagHtml = `<div class="tx-flag-tooltip tx-flag-green">${row.flagText}</div>`;

    return `
      <div class="tx-row" data-ts="${secTotal}" data-text="${row.text.toLowerCase()}">
        <span class="tx-ts">${row.ts || ''}</span>
        <span class="tx-spk ${spClass}">${row.speaker}</span>
        <div style="flex:1">
          <div style="display:flex;align-items:flex-start;gap:6px">
            <span class="tx-text">${row.text}</span>${badge}
          </div>
          ${flagHtml}
        </div>
      </div>`;
  }).join('');
}

function searchTranscript(query) {
  const rows = document.querySelectorAll('#fullTxFeed .tx-row');
  const q = query.toLowerCase().trim();
  rows.forEach(row => {
    const text = row.dataset.text || '';
    row.classList.toggle('hidden', q.length > 0 && !text.includes(q));
    if (q.length > 0 && text.includes(q)) row.classList.add('search-highlight');
    else row.classList.remove('search-highlight');
  });
}

function renderAIReport() {
  const container = document.getElementById('aiReportBody');
  if (!container) return;

  if (!STATE.isDemoFile) {
    container.innerHTML = renderGenericReport();
    return;
  }

  container.innerHTML = `
    <div class="score-hero">
      <div><span class="sh-number">54</span><span class="sh-denom">/100</span></div>
      <div class="sh-label">Needs Improvement</div>
    </div>

    <div>
      <p class="panel-section-title" style="border-bottom:none;padding-bottom:4px">Performance Dimensions</p>
      <div class="dim-grid">
        <div class="dim-row dim-warn"><span class="dim-name">Empathy</span><span class="dim-score-val"><span class="dim-icon">⚠</span>54/100</span></div>
        <div class="dim-row dim-crit"><span class="dim-name">Resolution</span><span class="dim-score-val"><span class="dim-icon">🔴</span>42/100</span></div>
        <div class="dim-row dim-ok">  <span class="dim-name">Clarity</span><span class="dim-score-val"><span class="dim-icon">✅</span>78/100</span></div>
        <div class="dim-row dim-crit"><span class="dim-name">Compliance</span><span class="dim-score-val"><span class="dim-icon">🔴</span>38/100</span></div>
        <div class="dim-row dim-crit"><span class="dim-name">Upsell Execution</span><span class="dim-score-val"><span class="dim-icon">🔴</span>20/100</span></div>
      </div>
    </div>

    <div class="sent-timeline-wrap">
      <p class="stw-title">Sentiment Timeline</p>
      ${renderSentimentTimeline()}
      <div style="display:flex;gap:14px;font-size:10px;color:#6B7280;margin-top:8px">
        <span><span style="color:#3B82F6">●</span> Neutral</span>
        <span><span style="color:#D97706">●</span> Cautious</span>
        <span><span style="color:#DC2626">●</span> Frustrated</span>
        <span><span style="color:#059669">●</span> Resolved</span>
      </div>
    </div>

    <div>
      <p class="panel-section-title" style="border-bottom:none;padding-bottom:4px">Compliance Flags (2 Critical)</p>
      <div class="compliance-flags">
        <div class="cf-flag"><span class="cf-icon">🔴</span><span class="cf-text">IRDAI Grievance Redressal Script not recited despite explicit churn signal at 4:28</span></div>
        <div class="cf-flag"><span class="cf-icon">🔴</span><span class="cf-text">Formal complaint channel not offered to customer</span></div>
      </div>
    </div>

    <div>
      <p class="panel-section-title" style="border-bottom:none;padding-bottom:4px">Missed Opportunity</p>
      <div class="missed-opp">
        ✓ Upsell signal detected at 6:30 (education planning). Agent acknowledged but did not present product. Estimated revenue impact: <strong>₹18,000/year premium</strong> (Education Plan).
      </div>
    </div>

    <div>
      <p class="panel-section-title" style="border-bottom:none;padding-bottom:4px">Coaching Recommendations</p>
      <div class="coaching-modules">
        ${COACHING_MODULES.map(m => `
          <div class="cm-card ${STATE.assignedModules.has(m.id) ? 'cm-assigned' : ''}" data-mod="${m.id}" onclick="openCoachingModal('${m.id}')">
            <div class="cm-card-top">
              <span class="cm-card-name">${m.name}</span>
              <span class="cm-priority ${m.priorityClass}">${m.priority}</span>
              ${STATE.assignedModules.has(m.id) ? '<span class="cm-assigned-pill">✓ Assigned</span>' : ''}
            </div>
            <div class="cm-card-meta">⏱ ${m.duration} · Click to assign</div>
          </div>`).join('')}
      </div>
    </div>`;
}

function renderSentimentTimeline() {
  const W = 260, H = 70;
  const totalSec = 582;
  const points = [
    {t:0,s:72},{t:22,s:70},{t:65,s:62},{t:82,s:35},{t:130,s:40},
    {t:150,s:28},{t:190,s:22},{t:210,s:38},{t:232,s:18},{t:252,s:25},
    {t:268,s:15},{t:292,s:32},{t:318,s:28},{t:342,s:45},{t:365,s:50},
    {t:378,s:55},{t:390,s:58},{t:415,s:60},{t:442,s:65},{t:510,s:68},{t:582,s:70}
  ];

  const xS = t => (t / totalSec * W).toFixed(1);
  const yS = s => (H - (s / 100 * H)).toFixed(1);

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xS(p.t)},${yS(p.s)}`).join(' ');
  const areaD = `${pathD} L${xS(582)},${H} L0,${H} Z`;

  // Color the area by zone
  return `
    <svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" style="overflow:visible">
      <defs>
        <linearGradient id="stGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#6941C6" stop-opacity="0.2"/>
          <stop offset="100%" stop-color="#6941C6" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <line x1="${xS(252)}" y1="0" x2="${xS(252)}" y2="${H}" stroke="#DC2626" stroke-width="1" stroke-dasharray="3,2" opacity="0.5"/>
      <line x1="${xS(390)}" y1="0" x2="${xS(390)}" y2="${H}" stroke="#059669" stroke-width="1" stroke-dasharray="3,2" opacity="0.5"/>
      <path d="${areaD}" fill="url(#stGrad)"/>
      <path d="${pathD}" fill="none" stroke="#6941C6" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      <text x="${xS(252)}" y="${H+14}" text-anchor="middle" fill="#DC2626" font-size="8">4:12</text>
      <text x="${xS(390)}" y="${H+14}" text-anchor="middle" fill="#059669" font-size="8">6:30</text>
    </svg>`;
}

function getGenericTranscript() {
  return [
    { ts:'00:00', speaker:'AGENT',    text:'Namaste! Thank you for calling. How can I assist you today?', sentiment:72, sLabel:'Neutral' },
    { ts:'00:12', speaker:'CUSTOMER', text:'Hi, I have a query about my policy.', sentiment:68, sLabel:'Neutral' },
    { ts:'00:28', speaker:'AGENT',    text:'Of course, please share your policy number and I will look into it.', sentiment:70, sLabel:'Neutral' },
    { ts:'00:45', speaker:'CUSTOMER', text:'Policy number is AML-1234. I wanted to check the premium due date.', sentiment:72, sLabel:'Neutral' },
    { ts:'01:05', speaker:'AGENT',    text:'Your next premium is due on the 15th of next month. Shall I send you a reminder?', sentiment:74, sLabel:'Neutral' },
    { ts:'01:22', speaker:'CUSTOMER', text:'Yes please. Also, can you confirm the sum assured?', sentiment:72, sLabel:'Neutral' },
    { ts:'01:38', speaker:'AGENT',    text:'Your sum assured is ₹15,00,000. Is there anything else I can help with?', sentiment:76, sLabel:'Neutral' },
    { ts:'01:55', speaker:'CUSTOMER', text:'No, that is all. Thank you.', sentiment:78, sLabel:'Neutral' },
    { ts:'02:08', speaker:'AGENT',    text:'Thank you for calling. Have a great day!', sentiment:80, sLabel:'Neutral' },
    { ts:'02:15', speaker:'SYSTEM',   text:'[Call ended]', sentiment:null, sLabel:null },
  ];
}

function renderGenericReport() {
  return `
    <div style="background:#FFFBEB;border:1px solid #FCD34D;border-radius:8px;padding:12px;margin-bottom:14px;font-size:12px;color:#92400E">
      <strong>Full analysis available for demo file.</strong><br>
      Upload <code>demo_call_recording_LP84429.wav</code> to see the complete AI intelligence report including compliance flags, sentiment timeline, and coaching recommendations.
    </div>
    <div class="score-hero">
      <div><span class="sh-number">78</span><span class="sh-denom">/100</span></div>
      <div class="sh-label" style="color:#059669">Acceptable</div>
    </div>
    <div class="dim-grid" style="margin-top:12px">
      <div class="dim-row dim-ok"><span class="dim-name">Empathy</span><span class="dim-score-val">76/100</span></div>
      <div class="dim-row dim-ok"><span class="dim-name">Resolution</span><span class="dim-score-val">80/100</span></div>
      <div class="dim-row dim-ok"><span class="dim-name">Clarity</span><span class="dim-score-val">82/100</span></div>
      <div class="dim-row dim-warn"><span class="dim-name">Compliance</span><span class="dim-score-val">72/100</span></div>
    </div>`;
}

// ============================================================
// DEMO WAV GENERATOR — creates a real downloadable WAV file
// ============================================================
async function generateDemoWAV() {
  showToast('Generating demo recording… please wait', 'info');
  try {
    const SR  = 22050;
    const DUR = 90; // 90-second excerpt — ~4 MB, clearly audible
    const ctx = new OfflineAudioContext(1, SR * DUR, SR);

    // ── Master chain ──────────────────────────────────────────
    const master = ctx.createGain();
    master.gain.value = 0.82;
    master.connect(ctx.destination);

    // Telephone bandpass (300 – 3400 Hz) gives authentic "phone" quality
    const phone = ctx.createBiquadFilter();
    phone.type = 'bandpass';
    phone.frequency.value = 1500;
    phone.Q.value = 0.55;
    phone.connect(master);

    // Slight distortion for phone crunch
    const waveShaper = ctx.createWaveShaper();
    waveShaper.curve = makeDistortionCurve(18);
    waveShaper.oversample = '2x';
    waveShaper.connect(phone);

    // ── Background line hiss ─────────────────────────────────
    const hissLen  = SR * DUR;
    const hissBuf  = ctx.createBuffer(1, hissLen, SR);
    const hissData = hissBuf.getChannelData(0);
    for (let i = 0; i < hissLen; i++) hissData[i] = (Math.random() * 2 - 1) * 0.06;
    const hissNode = ctx.createBufferSource();
    hissNode.buffer = hissBuf;
    hissNode.connect(waveShaper);
    hissNode.start(0);

    // ── Call-connect beep (dual-tone: 440 + 480 Hz) ──────────
    wavTone(ctx, waveShaper, 440, 0.1, 0.55, 0.35);
    wavTone(ctx, waveShaper, 480, 0.1, 0.55, 0.35);
    wavTone(ctx, waveShaper, 440, 0.7, 1.1,  0.35);
    wavTone(ctx, waveShaper, 480, 0.7, 1.1,  0.35);

    // ── Conversation turns ────────────────────────────────────
    // [startSec, durationSec, isAgent, emotionLevel 0-1]
    // emotionLevel drives pitch rise and amplitude for frustrated moments
    const turns = [
      [1.8,  4.2, true,  0.0],  // Agent: greeting
      [6.5,  4.8, false, 0.1],  // Customer: claim pending 18 days
      [12.0, 2.5, true,  0.0],  // Agent: will check file
      [15.2, 5.5, false, 0.3],  // Customer: called 3 times, how long?
      [21.5, 2.8, true,  0.0],  // Agent: process… (deflects)
      [25.0, 5.8, false, 0.8],  // Customer: ANGRY — surrender policy!
      [31.5, 3.2, true,  0.1],  // Agent: please hold, priority escalation
      [35.5, 6.0, false, 0.6],  // Customer: daughter's college (emotional)
      [42.5, 5.5, true,  0.0],  // Agent: 48-hour commitment, ticket raised
      [49.0, 3.5, false, 0.2],  // Customer: alright, disappointed
      [53.5, 2.5, true,  0.0],  // Agent: personally ensure callback
      [57.0, 2.5, false, 0.1],  // Customer: ok, will wait
      [60.5, 3.5, true,  0.0],  // Agent: thank you, goodbye
    ];

    turns.forEach(([start, dur, isAgent, emotion]) =>
      wavVoice(ctx, waveShaper, start, dur, isAgent, emotion)
    );

    // ── Hang-up tone at end (425 Hz) ─────────────────────────
    wavTone(ctx, waveShaper, 425, DUR - 3.0, DUR - 2.5, 0.4);
    wavTone(ctx, waveShaper, 425, DUR - 2.2, DUR - 1.7, 0.4);
    wavTone(ctx, waveShaper, 425, DUR - 1.4, DUR - 1.0, 0.4);

    const rendered = await ctx.startRendering();
    const wavData  = encodeWAV(rendered);
    const blob     = new Blob([wavData], { type: 'audio/wav' });
    const url      = URL.createObjectURL(blob);
    const a        = document.createElement('a');
    a.href         = url;
    a.download     = 'demo_call_recording_LP84429.wav';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 8000);
    showToast('Demo recording downloaded — upload it here to see the full AI analysis', 'success');
  } catch (err) {
    console.error(err);
    showToast('WAV generation failed. Please use Chrome or Edge.', 'error');
  }
}

// Helper: add a pure sine tone
function wavTone(ctx, dest, freq, start, end, gain) {
  const osc = ctx.createOscillator();
  const g   = ctx.createGain();
  osc.type  = 'sine';
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(gain, start + 0.025);
  g.gain.setValueAtTime(gain, end - 0.025);
  g.gain.linearRampToValueAtTime(0, end);
  osc.connect(g); g.connect(dest);
  osc.start(start); osc.stop(end);
}

// Helper: simulate a voiced speech turn using formant synthesis
function wavVoice(ctx, dest, start, duration, isAgent, emotion) {
  // Fundamental pitch: agent ~115 Hz (male, calm), customer ~140 Hz (rises with emotion)
  const basePitch   = isAgent ? 115 : 138;
  const pitch       = basePitch * (1 + emotion * (isAgent ? 0.05 : 0.28));
  const baseGain    = isAgent ? 0.38 : 0.42;
  const voiceGain   = baseGain * (1 + emotion * 0.5);

  // Sawtooth source (voiced sound, rich in harmonics)
  const src = ctx.createOscillator();
  src.type  = 'sawtooth';
  src.frequency.value = pitch;

  // Formant peak 1 (vowel character)
  const fp1 = ctx.createBiquadFilter();
  fp1.type  = 'peaking';
  fp1.frequency.value = isAgent ? 720  : 850;
  fp1.gain.value      = isAgent ? 14   : 12;
  fp1.Q.value         = 2.5;

  // Formant peak 2
  const fp2 = ctx.createBiquadFilter();
  fp2.type  = 'peaking';
  fp2.frequency.value = isAgent ? 1180 : 1700;
  fp2.gain.value      = 9;
  fp2.Q.value         = 3;

  // Formant peak 3 (presence/brightness)
  const fp3 = ctx.createBiquadFilter();
  fp3.type  = 'peaking';
  fp3.frequency.value = isAgent ? 2500 : 2700;
  fp3.gain.value      = 6;
  fp3.Q.value         = 4;

  // Speech rhythm: syllable-rate AM at 4–6 Hz using gain automation
  const syllableRate = 4.5 + emotion * 1.5;
  const g = ctx.createGain();
  // Automate gain to create natural syllable rhythm
  const syllableCount = Math.round(duration * syllableRate);
  const syllableDur   = duration / syllableCount;
  g.gain.setValueAtTime(0, start);
  for (let i = 0; i < syllableCount; i++) {
    const t0 = start + i * syllableDur;
    const t1 = t0 + syllableDur * 0.55; // voiced portion
    const t2 = t0 + syllableDur;        // gap/closure
    g.gain.linearRampToValueAtTime(voiceGain * (0.7 + Math.random() * 0.3), t0 + 0.02);
    g.gain.linearRampToValueAtTime(voiceGain * (0.5 + Math.random() * 0.5), t1);
    g.gain.linearRampToValueAtTime(voiceGain * 0.1, t2 - 0.02);
  }
  g.gain.linearRampToValueAtTime(0, start + duration);

  src.connect(fp1); fp1.connect(fp2); fp2.connect(fp3); fp3.connect(g); g.connect(dest);
  src.start(start); src.stop(start + duration);
}

// Helper: soft-clipping distortion curve for phone crunch
function makeDistortionCurve(amount) {
  const n = 256, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((Math.PI + amount) * x) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

function encodeWAV(audioBuffer) {
  const numCh      = 1;
  const sr         = audioBuffer.sampleRate;
  const samples    = audioBuffer.getChannelData(0);
  const len        = samples.length;
  const dataLen    = len * 2;
  const ab         = new ArrayBuffer(44 + dataLen);
  const view       = new DataView(ab);
  const ws         = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); view.setUint32(4, 36 + dataLen, true);
  ws(8, 'WAVE'); ws(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numCh, true);
  view.setUint32(24, sr, true);
  view.setUint32(28, sr * numCh * 2, true);
  view.setUint16(32, numCh * 2, true);
  view.setUint16(34, 16, true);
  ws(36, 'data'); view.setUint32(40, dataLen, true);
  let offset = 44;
  for (let i = 0; i < len; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    offset += 2;
  }
  return ab;
}

// ============================================================
// SPEECH SYNTHESIS — play transcript aloud line by line
// ============================================================
const TTS = { active: false, idx: 0 };

function playTranscriptAloud() {
  if (!('speechSynthesis' in window)) {
    showToast('Speech synthesis not supported in this browser. Try Chrome or Edge.', 'error');
    return;
  }

  if (TTS.active) {
    window.speechSynthesis.cancel();
    TTS.active = false;
    document.getElementById('ttsBtn').textContent = '🔊 Play Call Aloud';
    document.getElementById('ttsStatus').textContent = 'Reads the transcript using AI voice synthesis';
    document.querySelectorAll('#fullTxFeed .tx-row').forEach(r => r.classList.remove('tts-active-row'));
    return;
  }

  const lines = (STATE.isDemoFile ? RECORDING_TRANSCRIPT : getGenericTranscript())
    .filter(r => r.speaker && r.speaker !== 'SYSTEM');

  if (!lines.length) { showToast('Load a recording first', 'warning'); return; }

  TTS.active = true;
  TTS.idx    = 0;
  document.getElementById('ttsBtn').textContent = '⏹ Stop Playback';

  const voices   = window.speechSynthesis.getVoices();
  const enVoices = voices.filter(v => v.lang.startsWith('en'));
  const agentV   = enVoices.find(v => v.name.includes('Male') || v.name.includes('David') || v.name.includes('James')) || enVoices[0] || null;
  const custV    = enVoices.find(v => v.name.includes('Female') || v.name.includes('Zira') || v.name.includes('Susan')) || enVoices[1] || null;

  const rows = document.querySelectorAll('#fullTxFeed .tx-row');

  function speakNext() {
    if (!TTS.active || TTS.idx >= lines.length) {
      TTS.active = false;
      document.getElementById('ttsBtn').textContent = '🔊 Play Call Aloud';
      document.getElementById('ttsStatus').textContent = 'Playback complete';
      rows.forEach(r => r.classList.remove('tts-active-row'));
      return;
    }

    const line = lines[TTS.idx];
    const rowIdx = TTS.idx;
    TTS.idx++;

    // Highlight current line
    rows.forEach(r => r.classList.remove('tts-active-row'));
    if (rows[rowIdx]) {
      rows[rowIdx].classList.add('tts-active-row');
      rows[rowIdx].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    document.getElementById('ttsStatus').textContent = `${line.speaker}: ${line.text.substring(0, 60)}…`;

    const utt    = new SpeechSynthesisUtterance(line.text);
    utt.rate     = 0.95;
    utt.pitch    = line.speaker === 'AGENT' ? 1.05 : 0.9;
    utt.volume   = 1;
    if (line.speaker === 'AGENT' && agentV) utt.voice = agentV;
    if (line.speaker === 'CUSTOMER' && custV) utt.voice = custV;
    utt.onend    = speakNext;
    utt.onerror  = speakNext;
    window.speechSynthesis.speak(utt);
  }

  // Chrome bug: voices may load async
  if (window.speechSynthesis.getVoices().length === 0) {
    window.speechSynthesis.onvoiceschanged = () => speakNext();
  } else {
    speakNext();
  }
}

function resetRecording() {
  // Stop any active TTS
  if (TTS.active) { window.speechSynthesis.cancel(); TTS.active = false; }
  document.getElementById('analysisView').style.display = 'none';
  document.getElementById('processingScreen').style.display = 'none';
  document.getElementById('uploadProgressArea').style.display = 'none';
  document.getElementById('uploadZone').style.display = '';
  document.getElementById('uploadView').style.display = '';
  document.getElementById('fileInput').value = '';
  STATE.recordingFile = null;
  // Reset agent dots
  ['transcript','sentiment','compliance','coaching'].forEach(a => {
    const dot = document.getElementById(`pa-${a}`)?.querySelector('.pa-dot');
    const st = document.getElementById(`pas-${a}`);
    if (dot) { dot.classList.add('running'); dot.classList.remove('done'); }
    if (st)  { st.textContent = 'Running…'; st.className = 'pa-st'; }
  });
}

function flagRecordingForManager() {
  showToast('Flagging for Manager review…', 'info');
  setTimeout(() => {
    showToast('Added to Manager View queue — Ramesh Sharma (AML-LP84429)', 'success');
    STATE.mgrSummaryEnabled = true;
  }, 1200);
}

function exportRecordingReport() {
  const filename = STATE.recordingFile ? STATE.recordingFile.name : 'call_recording';
  const reportEl = document.getElementById('aiReportBody');
  const txEl     = document.getElementById('fullTxFeed');
  if (!reportEl) { showToast('No report loaded — upload a recording first', 'warning'); return; }

  const reportHTML = reportEl.innerHTML;
  const txHTML     = txEl ? txEl.innerHTML : '';
  const timestamp  = new Date().toLocaleString('en-IN', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });

  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8">
  <title>AI Call Intelligence Report — dGTL Retain</title>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 12px; color: #111827; background: #fff; padding: 32px; }
    .pdf-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 2px solid #6941C6; }
    .pdf-brand { font-size: 18px; font-weight: 800; color: #6941C6; }
    .pdf-brand-sub { font-size: 11px; color: #6B7280; margin-top: 2px; }
    .pdf-meta { text-align: right; font-size: 11px; color: #6B7280; }
    .pdf-meta strong { color: #111827; }
    h2 { font-size: 16px; font-weight: 700; color: #111827; margin: 20px 0 10px; border-bottom: 1px solid #E5E7EB; padding-bottom: 6px; }
    h3 { font-size: 13px; font-weight: 700; color: #374151; margin: 14px 0 8px; }
    p  { line-height: 1.7; color: #374151; margin-bottom: 8px; }
    .score-hero { text-align: center; padding: 16px; background: #FFF7ED; border: 1px solid #FCD34D; border-radius: 8px; margin-bottom: 16px; }
    .sh-number { font-size: 48px; font-weight: 800; color: #D97706; }
    .dim-grid { display: grid; grid-template-columns: repeat(2,1fr); gap: 8px; margin-bottom: 16px; }
    .dim-row { display: flex; justify-content: space-between; align-items: center; padding: 7px 10px; border-radius: 6px; font-size: 12px; }
    .dim-ok   { background: #F0FDF4; }
    .dim-warn { background: #FFFBEB; }
    .dim-crit { background: #FEF2F2; }
    .dim-name { color: #374151; font-weight: 500; }
    .dim-score-val { font-weight: 700; }
    .dim-ok   .dim-score-val { color: #059669; }
    .dim-warn .dim-score-val { color: #D97706; }
    .dim-crit .dim-score-val { color: #DC2626; }
    .dim-icon { margin-right: 4px; }
    .cf-flag { display: flex; align-items: flex-start; gap: 8px; padding: 8px; background: #FEF2F2; border-radius: 6px; margin-bottom: 6px; font-size: 12px; color: #991B1B; }
    .missed-opp { background: #F0FDF4; border: 1px solid #6EE7B7; border-radius: 6px; padding: 10px 12px; font-size: 12px; color: #065F46; margin-bottom: 12px; }
    .cm-card { padding: 10px 12px; border: 1px solid #E5E7EB; border-radius: 6px; margin-bottom: 7px; }
    .cm-card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
    .cm-card-name { font-size: 12px; font-weight: 600; color: #111827; }
    .cm-priority { font-size: 10px; font-weight: 700; border-radius: 4px; padding: 2px 7px; }
    .cm-p-high { background: #FEF2F2; color: #DC2626; }
    .cm-p-mandatory { background: #FEF3C7; color: #B45309; }
    .cm-card-meta { font-size: 11px; color: #6B7280; }
    .panel-section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.6px; color: #6B7280; margin-bottom: 8px; }
    .sent-timeline-wrap { margin: 12px 0; }
    .stw-title { font-size: 11px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; }
    /* Transcript */
    .tx-section { margin-top: 24px; }
    .tx-row { display: flex; gap: 10px; padding: 7px 0; border-bottom: 1px solid #F3F4F6; font-size: 11px; }
    .tx-ts  { color: #9CA3AF; white-space: nowrap; min-width: 36px; }
    .tx-spk { font-weight: 700; min-width: 70px; }
    .tx-spk.spk-agent    { color: #6941C6; }
    .tx-spk.spk-customer { color: #92400E; }
    .tx-spk.spk-system   { color: #9CA3AF; }
    .tx-text { flex: 1; color: #374151; line-height: 1.6; }
    .tx-flag-tooltip { margin-top: 3px; font-size: 10px; padding: 3px 7px; border-radius: 4px; display: inline-block; }
    .tx-flag-red   { background: #FEF2F2; color: #DC2626; }
    .tx-flag-amber { background: #FFFBEB; color: #D97706; }
    .tx-flag-green { background: #F0FDF4; color: #059669; }
    .pdf-footer { margin-top: 32px; padding-top: 12px; border-top: 1px solid #E5E7EB; font-size: 10px; color: #9CA3AF; display: flex; justify-content: space-between; }
    @media print {
      body { padding: 20px; }
      button { display: none !important; }
      .no-print { display: none !important; }
    }
  </style></head><body>
  <div class="pdf-header">
    <div>
      <div class="pdf-brand">dGTL Retain</div>
      <div class="pdf-brand-sub">AI Call Intelligence Report · Grant Thornton Bharat LLP</div>
    </div>
    <div class="pdf-meta">
      <div><strong>File:</strong> ${filename}</div>
      <div><strong>Generated:</strong> ${timestamp}</div>
      <div><strong>Analyst:</strong> Axis Max Life Insurance</div>
    </div>
  </div>

  <h2>AI Intelligence Report</h2>
  ${reportHTML}

  <div class="tx-section">
    <h2>Full Call Transcript</h2>
    ${txHTML}
  </div>

  <div class="pdf-footer">
    <span>dGTL Retain v2.0 · Grant Thornton Bharat LLP · Digital &amp; Analytics Practice</span>
    <span>CONFIDENTIAL — Internal Use Only</span>
  </div>

  <script>window.onload = function(){ window.print(); }<\/script>
  </body></html>`);
  win.document.close();
  showToast('Print dialog opened — choose "Save as PDF"', 'success');
}

// ============================================================
// MODULE 3 — DASHBOARD
// ============================================================
function initManagerView() {
  if (STATE.mgrFilter === 'custom' && STATE.lastCustomRange) {
    const { agentId, days, dateRangeLabel } = STATE.lastCustomRange;
    reapplyCustomRange(agentId, days, dateRangeLabel, false);
  } else {
    applyMgrFilter(STATE.mgrFilter);
  }
  renderCoachingQueue();
  // Pre-select first flagged call
  selectQueueItem('C001', document.getElementById('qi-C001'));
}

function renderLeaderboard() {
  const el = document.getElementById('leaderboard');
  if (!el) return;
  const d = MGR_FILTER_DATA[STATE.mgrFilter] || MGR_FILTER_DATA.today;
  const sorted = [...AGENTS].sort((a, b) => b.score - a.score);
  el.innerHTML = sorted.map((agent, i) => {
    const scoreColor = agent.score >= 75 ? '#059669' : agent.score >= 60 ? '#D97706' : '#DC2626';
    const rank = i + 1;
    const rankSymbol = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;
    const scaledCalls = Math.round(agent.calls * d.callsMult);
    return `
      <div class="lb-row" onclick="openScorecardModal('${agent.id}')">
        <span class="lb-rank">${rankSymbol}</span>
        <div class="lb-avatar" style="background:${agent.avatarBg}">${agent.av}</div>
        <div class="lb-info">
          <div class="lb-name">${agent.name}</div>
          <div class="lb-sub">${scaledCalls} calls · ${agent.compliance}% compliance</div>
        </div>
        <span class="lb-score" style="color:${scoreColor}">${agent.score}</span>
      </div>`;
  }).join('');
}

function renderDonutChart() {
  const svg = document.getElementById('donutSvg');
  if (!svg) return;
  const d = MGR_FILTER_DATA[STATE.mgrFilter] || MGR_FILTER_DATA.today;
  const cx = 70, cy = 70, r = 52, strokeW = 18;
  const circ = 2 * Math.PI * r;
  const posFrac = d.donut.pos / 100, neuFrac = d.donut.neu / 100, negFrac = d.donut.neg / 100;
  const segments = [
    { pct: posFrac, color: '#059669', offset: 0 },
    { pct: neuFrac, color: '#3B82F6', offset: posFrac },
    { pct: negFrac, color: '#DC2626', offset: posFrac + neuFrac },
  ];
  let svgContent = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#F3F4F6" stroke-width="${strokeW}"/>`;
  segments.forEach(seg => {
    const dash = circ * seg.pct;
    const gap  = circ - dash;
    const rot  = -90 + 360 * seg.offset;
    svgContent += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${seg.color}" stroke-width="${strokeW}" stroke-dasharray="${dash.toFixed(1)} ${gap.toFixed(1)}" transform="rotate(${rot} ${cx} ${cy})" stroke-linecap="butt"/>`;
  });
  const totalLabel = d.callsCount >= 1000 ? `${(d.callsCount / 1000).toFixed(1)}k` : d.callsCount;
  svgContent += `<text x="${cx}" y="${cy-4}" text-anchor="middle" fill="#111827" font-size="16" font-weight="800">${totalLabel}</text>
    <text x="${cx}" y="${cy+14}" text-anchor="middle" fill="#6B7280" font-size="10">calls · ${d.label.toLowerCase()}</text>`;
  svg.innerHTML = svgContent;
}

function renderCoachingQueue() {
  const el = document.getElementById('coachingQueueList');
  if (!el) return;
  const agentsNeedCoaching = AGENTS.filter(a => a.status !== 'ok');
  el.innerHTML = agentsNeedCoaching.map(agent => {
    const moduleCount = agent.status === 'coaching' ? 3 : 1;
    const priorityClass = agent.status === 'coaching' ? 'priority-high' : 'priority-med';
    const priorityLabel = agent.status === 'coaching' ? 'High Priority' : 'Medium';
    return `
      <div class="cq-item" style="border-left:3px solid ${agent.status === 'coaching' ? '#DC2626' : '#D97706'}">
        <div class="cq-top">
          <span class="cq-agent">${agent.name}</span>
          <span class="cq-priority ${priorityClass}">${priorityLabel}</span>
        </div>
        <div class="cq-modules">${moduleCount} module${moduleCount > 1 ? 's' : ''} pending</div>
        <button class="cq-assign-btn" onclick="assignCoaching('${agent.name}')">Assign Module${moduleCount > 1 ? 's' : ''}</button>
      </div>`;
  }).join('');
}

// Scroll the queue column to a section and flash it, so the KPI cards feel connected
// to the actual list below them rather than being decorative numbers.
function focusQueueSection(section) {
  const id = section === 'live' ? 'qSectionLive' : 'qSectionCritical';
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  el.classList.remove('q-section-flash');
  // restart animation
  void el.offsetWidth;
  el.classList.add('q-section-flash');
}

// The number of flagged calls actually visible/clickable in the queue right now
// (the 4 demo entries + anything added via "Flag for Review"). KPI/badge numbers
// always match this exactly — no number is shown that doesn't open to something real.
function getRealFlaggedCount() {
  return 4 + STATE.dynamicFlags.length;
}

function setMgrFilter(filter, btn) {
  document.querySelectorAll('.mft-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  STATE.mgrFilter = filter;
  applyMgrFilter(filter);
  const d = MGR_FILTER_DATA[filter];
  showToast(`Showing ${d.label} (${d.dateRange})`, 'info');
}

function applyMgrFilter(filter) {
  const d = MGR_FILTER_DATA[filter] || MGR_FILTER_DATA.today;

  const labelMap = { today: 'Calls Today', week: 'Calls This Week', mtd: 'Calls MTD' };
  document.getElementById('kpiLabel1').textContent = labelMap[filter];
  document.getElementById('kpiValue1').textContent = d.callsCount.toLocaleString('en-IN');
  document.getElementById('kpiStatus1').textContent = filter === 'today' ? '🟢 Live count' : '🟢 Total count';

  document.getElementById('kpiValue2').innerHTML = `${d.avgScore}<span class="mkc-unit">/100</span>`;
  const status2 = document.getElementById('kpiStatus2');
  status2.textContent = d.avgScoreStatus;
  status2.className = `mkc-status ${d.avgScoreClass}`;
  document.getElementById('kpiCard2').className = `mgr-kpi-card${d.kpiWarn ? ' mkc-warn' : ''}`;

  const flaggedTotal = getRealFlaggedCount();
  document.getElementById('kpiValue3').textContent = flaggedTotal.toLocaleString('en-IN');
  document.getElementById('kpiStatus3').textContent = d.flaggedStatus;

  document.getElementById('kpiLabel4').textContent = 'Active Live Calls';
  document.getElementById('kpiValue4').textContent = d.activeLive;
  document.getElementById('kpiStatus4').textContent = '🟢 In progress';

  const queueBadge = document.getElementById('queueBadge');
  if (queueBadge) queueBadge.textContent = flaggedTotal.toLocaleString('en-IN');

  document.getElementById('donutPosLbl').textContent = `Positive — ${d.donut.pos}%`;
  document.getElementById('donutNeuLbl').textContent = `Neutral — ${d.donut.neu}%`;
  document.getElementById('donutNegLbl').textContent = `Negative — ${d.donut.neg}%`;

  document.getElementById('cpFill').style.width = `${d.compliance}%`;
  document.getElementById('cpVal').textContent = `${d.compliance}%`;

  renderDonutChart();
  renderLeaderboard();
  renderDynamicFlags();
}

// ============================================================
// CUSTOM DATE RANGE + PER-AGENT PERFORMANCE
// ============================================================
function toggleCustomRangePanel() {
  const panel = document.getElementById('customRangeInline');
  const willShow = panel.style.display === 'none';
  panel.style.display = willShow ? 'flex' : 'none';
  document.querySelectorAll('.mft-btn').forEach(b => b.classList.remove('active'));
  if (willShow) document.getElementById('mftCustomBtn').classList.add('active');
}

function applyCustomRange() {
  const agentId = document.getElementById('crmAgentSelect').value;
  const startStr = document.getElementById('crmStartDate').value;
  const endStr = document.getElementById('crmEndDate').value;
  if (!startStr || !endStr) { showToast('Please select both start and end dates', 'warning'); return; }
  const start = new Date(startStr);
  const end = new Date(endStr);
  if (end < start) { showToast('End date must be on or after the start date', 'warning'); return; }

  const days = Math.max(1, Math.round((end - start) / 86400000) + 1);
  const dateRangeLabel = `${start.toLocaleDateString('en-IN', { day:'numeric', month:'short' })} – ${end.toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}`;

  STATE.mgrFilter = 'custom';
  STATE.lastCustomRange = { agentId, days, dateRangeLabel };
  document.querySelectorAll('.mft-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('mftCustomBtn').classList.add('active');

  reapplyCustomRange(agentId, days, dateRangeLabel, true);
}

// Rebuilds the custom-range view. showMsg=false suppresses the toast/auto-modal
// so simply navigating back to the Dashboard doesn't re-trigger them.
function reapplyCustomRange(agentId, days, dateRangeLabel, showMsg) {
  // Team-level numbers always get computed for this range (donut + compliance reflect the whole team)
  const callsCount  = Math.round(124 * days * 0.92);
  const avgScore     = Math.min(78, Math.round(67 + days * 0.25));
  const flaggedCount = Math.round(12 * days * 0.8);
  const compliance   = Math.min(92, Math.round(77 + days * 0.35));
  const posPct = Math.min(60, 45 + Math.round(days * 0.4));
  const negPct = Math.max(10, 20 - Math.round(days * 0.2));
  const neuPct = 100 - posPct - negPct;
  const warn = avgScore < 75;

  MGR_FILTER_DATA.custom = {
    label: 'Custom Range', dateRange: dateRangeLabel,
    callsCount, callsMult: days * 0.92,
    avgScore, avgScoreStatus: warn ? '⚠ Below target (75)' : '🟢 Near target (75)',
    avgScoreClass: warn ? 's-amber' : 's-green', kpiWarn: warn,
    flaggedCount, flaggedStatus: '🔴 Require review',
    activeLive: 3,
    donut: { pos: posPct, neu: neuPct, neg: negPct },
    compliance,
  };

  document.getElementById('donutPosLbl').textContent = `Positive — ${posPct}%`;
  document.getElementById('donutNeuLbl').textContent = `Neutral — ${neuPct}%`;
  document.getElementById('donutNegLbl').textContent = `Negative — ${negPct}%`;
  document.getElementById('cpFill').style.width = `${compliance}%`;
  document.getElementById('cpVal').textContent = `${compliance}%`;
  renderDonutChart();

  if (agentId === 'all') {
    document.getElementById('kpiLabel1').textContent = 'Calls (Custom)';
    document.getElementById('kpiValue1').textContent = callsCount.toLocaleString('en-IN');
    document.getElementById('kpiStatus1').textContent = '🟢 Total count';

    document.getElementById('kpiValue2').innerHTML = `${avgScore}<span class="mkc-unit">/100</span>`;
    const status2 = document.getElementById('kpiStatus2');
    status2.textContent = MGR_FILTER_DATA.custom.avgScoreStatus;
    status2.className = `mkc-status ${MGR_FILTER_DATA.custom.avgScoreClass}`;
    document.getElementById('kpiCard2').className = `mgr-kpi-card${warn ? ' mkc-warn' : ''}`;

    const flaggedTotal = getRealFlaggedCount();
    document.getElementById('kpiValue3').textContent = flaggedTotal.toLocaleString('en-IN');
    document.getElementById('kpiStatus3').textContent = '🔴 Require review';

    document.getElementById('kpiLabel4').textContent = 'Active Live Calls';
    document.getElementById('kpiValue4').textContent = 3;
    document.getElementById('kpiStatus4').textContent = '🟢 In progress';

    const queueBadge = document.getElementById('queueBadge');
    if (queueBadge) queueBadge.textContent = flaggedTotal.toLocaleString('en-IN');

    renderLeaderboard();
    renderDynamicFlags();
    if (showMsg) showToast(`Showing ${dateRangeLabel} — All Agents`, 'info');
  } else {
    applyCustomAgentFilter(agentId, days, dateRangeLabel, showMsg);
  }
}

function applyCustomAgentFilter(agentId, days, dateRangeLabel, showMsg) {
  const agent = AGENTS.find(a => a.id === agentId);
  if (!agent) return;
  const scaledCalls = Math.round(agent.calls * days);

  document.getElementById('kpiLabel1').textContent = `${agent.name} — Calls`;
  document.getElementById('kpiValue1').textContent = scaledCalls.toLocaleString('en-IN');
  document.getElementById('kpiStatus1').textContent = '🟢 Total count';

  document.getElementById('kpiValue2').innerHTML = `${agent.score}<span class="mkc-unit">/100</span>`;
  const status2 = document.getElementById('kpiStatus2');
  const warn = agent.score < 75;
  status2.textContent = warn ? '⚠ Below target (75)' : '🟢 Near target (75)';
  status2.className = `mkc-status ${warn ? 's-amber' : 's-green'}`;
  document.getElementById('kpiCard2').className = `mgr-kpi-card${warn ? ' mkc-warn' : ''}`;

  document.getElementById('kpiValue3').textContent = `${agent.compliance}%`;
  document.getElementById('kpiStatus3').textContent = agent.compliance >= 85 ? '🟢 Compliant' : '🔴 Below target';

  document.getElementById('kpiLabel4').textContent = 'Churn Flags';
  document.getElementById('kpiValue4').textContent = agent.churn;
  document.getElementById('kpiStatus4').textContent = agent.churn > 0 ? '🔴 Review required' : '🟢 None';

  const agentFlagged = Object.values(FLAGGED_CALLS).filter(c => c.agent === agent.name).length;
  const queueBadge = document.getElementById('queueBadge');
  if (queueBadge) queueBadge.textContent = agentFlagged;

  renderLeaderboardFiltered(agentId, days);
  renderDynamicFlags();

  if (showMsg) {
    showToast(`Showing ${dateRangeLabel} — ${agent.name}`, 'info');
    // Open the full scorecard for a deep-dive on this agent
    openScorecardModal(agentId);
  }
}

function renderLeaderboardFiltered(agentId, days) {
  const el = document.getElementById('leaderboard');
  if (!el) return;
  const sorted = [...AGENTS].sort((a, b) => b.score - a.score);
  el.innerHTML = sorted.map((agent, i) => {
    const scoreColor = agent.score >= 75 ? '#059669' : agent.score >= 60 ? '#D97706' : '#DC2626';
    const rank = i + 1;
    const rankSymbol = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;
    const scaledCalls = Math.round(agent.calls * days);
    const isSelected = agent.id === agentId;
    return `
      <div class="lb-row ${isSelected ? 'lb-highlighted' : 'lb-dimmed'}" onclick="openScorecardModal('${agent.id}')">
        <span class="lb-rank">${rankSymbol}</span>
        <div class="lb-avatar" style="background:${agent.avatarBg}">${agent.av}</div>
        <div class="lb-info">
          <div class="lb-name">${agent.name}</div>
          <div class="lb-sub">${scaledCalls} calls · ${agent.compliance}% compliance</div>
        </div>
        <span class="lb-score" style="color:${scoreColor}">${agent.score}</span>
      </div>`;
  }).join('');
}

// Renders calls flagged via "Flag for Review" into the Critical section of the queue
function renderDynamicFlags() {
  const container = document.getElementById('dynamicFlaggedItems');
  if (!container) return;
  container.innerHTML = STATE.dynamicFlags.map(id => {
    const c = FLAGGED_CALLS[id];
    if (!c) return '';
    const scoreClass = c.score >= 70 ? 'sc-mid' : 'sc-low';
    const sevClass = c.severity === 'critical' ? 'q-critical' : 'q-moderate';
    const flagClass = c.severity === 'critical' ? 'qi-flag-red' : 'qi-flag-amber';
    return `
      <div class="q-item ${sevClass}" id="qi-${id}" onclick="selectQueueItem('${id}',this)">
        <div class="qi-top"><span class="qi-cust">${c.customer}</span><span class="qi-sc ${scoreClass}">${c.score}</span></div>
        <div class="qi-agent-line">Agent: ${c.agent} · ${c.time}</div>
        <div class="qi-flag ${flagClass}">${c.flag} · <span class="qi-new-tag">New</span></div>
      </div>`;
  }).join('');
}

function selectQueueItem(callId, el) {
  document.querySelectorAll('.q-item').forEach(i => i.classList.remove('q-selected'));
  if (el) el.classList.add('q-selected');
  STATE.selectedQueueItem = callId;
  const call = FLAGGED_CALLS[callId];
  if (!call) return;

  document.getElementById('mgrDetailTitle').textContent = `${call.customer} — ${call.flag}`;
  document.getElementById('coachingNoteRow').style.display = 'flex';
  document.getElementById('coachingNoteInput').placeholder = `Send a coaching note to ${call.agent}…`;

  const scoreColor = call.score >= 70 ? '#059669' : call.score >= 55 ? '#D97706' : '#DC2626';
  const agentObj = AGENTS.find(a => a.name === call.agent);

  document.getElementById('mgrDetailBody').innerHTML = `
    <div class="detail-card">
      <div class="dc-hdr">Call Overview</div>
      <div class="dc-row"><span class="dc-lbl">Customer</span><span class="dc-val">${call.customer}</span></div>
      <div class="dc-row"><span class="dc-lbl">Agent</span><span class="dc-val">${call.agent}</span></div>
      <div class="dc-row"><span class="dc-lbl">Time</span><span class="dc-val">${call.time}</span></div>
      <div class="dc-row"><span class="dc-lbl">Duration</span><span class="dc-val">${call.duration}</span></div>
      <div class="dc-row"><span class="dc-lbl">Call Score</span><span class="dc-val" style="color:${scoreColor};font-size:16px;font-weight:800">${call.score}/100</span></div>
      <div class="dc-row"><span class="dc-lbl">Flag Reason</span><span class="dc-val" style="color:#DC2626">${call.flag}</span></div>
    </div>

    <div class="detail-card">
      <div class="dc-hdr">AI Summary</div>
      <p style="font-size:12px;color:#6B7280;line-height:1.7">${call.summary}</p>
    </div>

    ${agentObj ? `<div class="detail-card">
      <div class="dc-hdr">Agent Quick Stats — ${agentObj.name}</div>
      <div class="dc-row"><span class="dc-lbl">Calls Today</span><span class="dc-val">${agentObj.calls}</span></div>
      <div class="dc-row"><span class="dc-lbl">Avg Score</span><span class="dc-val" style="color:${agentObj.score >= 75 ? '#059669' : agentObj.score >= 60 ? '#D97706' : '#DC2626'}">${agentObj.score}/100</span></div>
      <div class="dc-row"><span class="dc-lbl">Compliance</span><span class="dc-val">${agentObj.compliance}%</span></div>
      <div class="dc-row"><span class="dc-lbl">Churn Flags</span><span class="dc-val" style="color:${agentObj.churn > 0 ? '#DC2626' : '#059669'}">${agentObj.churn}</span></div>
      <div style="margin-top:8px">
        <button class="btn btn-outline" style="font-size:11px;padding:5px 10px;margin-right:6px" onclick="openScorecardModal('${agentObj.id}')">View Full Scorecard</button>
        <button class="btn btn-outline" style="font-size:11px;padding:5px 10px" onclick="switchModule('recording');setTimeout(()=>showToast('Pre-loading ${call.customer} recording…','info'),300)">Review Recording</button>
      </div>
    </div>` : ''}

    <div class="detail-card">
      <div class="dc-hdr">Coaching Recommendations</div>
      ${COACHING_MODULES.slice(0, call.score < 60 ? 3 : 1).map(m => `
        <div class="cm-card ${STATE.assignedModules.has(m.id) ? 'cm-assigned' : ''}" data-mod="${m.id}" style="margin-bottom:8px" onclick="openCoachingModal('${m.id}')">
          <div class="cm-card-top">
            <span class="cm-card-name">${m.name}</span>
            <span class="cm-priority ${m.priorityClass}">${m.priority}</span>
            ${STATE.assignedModules.has(m.id) ? '<span class="cm-assigned-pill">✓ Assigned</span>' : ''}
          </div>
          <div class="cm-card-meta">⏱ ${m.duration}</div>
        </div>`).join('')}
    </div>`;
}

// Live call metadata for Dashboard "Active Now" entries that map to a monitorable call
const LIVE_CALL_META = {
  'Rohan Shah|Kavita Singh':   { avatarBg: '#059669', initials: 'RS', sentiment: 78, sentLabel: 'Positive', duration: '02:15', nudges: 0 },
  'Priya Kapoor|Mohan Das':    { avatarBg: '#D97706', initials: 'PK', sentiment: 54, sentLabel: 'Cautious', duration: '05:30', nudges: 1 },
};

// Clicking a live call on the Dashboard takes you into the real Live Call screen
// and starts the same monitoring/demo experience — no separate fake preview.
function selectLiveCall(agentName, customerName) {
  switchModule('live');

  if (agentName === 'Ramesh K.' && customerName === 'Priya Sharma') {
    startSimulatedCall();
    return;
  }

  const meta = LIVE_CALL_META[`${agentName}|${customerName}`];
  if (meta) {
    monitorCall(agentName, customerName, meta.avatarBg, meta.initials, meta.sentiment, meta.sentLabel, meta.duration, meta.nudges);
  } else {
    showToast(`No live monitoring data available for ${customerName}`, 'warning');
  }
}

function sendCoachingNote() {
  const input = document.getElementById('coachingNoteInput');
  const note = input.value.trim();
  if (!note) { showToast('Please type a coaching note first', 'warning'); return; }
  const call = FLAGGED_CALLS[STATE.selectedQueueItem];
  const agentName = call ? call.agent : 'Agent';
  showToast(`Note sent to ${agentName}`, 'success');
  input.value = '';
}

function assignCoaching(agentName) {
  STATE.assignedAgents.add(agentName);
  // Mark all 3 modules as assigned
  COACHING_MODULES.forEach(m => STATE.assignedModules.add(m.id));
  markAllCmCards();
  // Update coaching queue item button
  document.querySelectorAll('.cq-item').forEach(item => {
    if (item.querySelector('.cq-agent') && item.querySelector('.cq-agent').textContent === agentName) {
      item.classList.add('cq-assigned');
      const btn = item.querySelector('.cq-assign-btn');
      if (btn) { btn.textContent = '✓ Assigned'; btn.classList.add('cq-assigned-btn'); btn.disabled = true; }
    }
  });
  showToast(`All coaching modules assigned to ${agentName}`, 'success');
  STATE.mgrSummaryEnabled = true;
}

// ============================================================
// MANAGER SUMMARY MODAL
// ============================================================
function openManagerSummary() {
  showModal('summary');
  const sumFill = document.getElementById('sumFill');
  const sumLoading = document.getElementById('summaryLoading');
  const sumOutput = document.getElementById('summaryOutput');
  sumLoading.style.display = '';
  sumOutput.style.display = 'none';
  sumFill.style.width = '0%';

  let pct = 0;
  const prog = setInterval(() => {
    pct += 6;
    sumFill.style.width = `${Math.min(pct, 100)}%`;
    if (pct >= 100) {
      clearInterval(prog);
      setTimeout(() => {
        sumLoading.style.display = 'none';
        sumOutput.style.display = '';
        document.getElementById('sumOutBody').innerHTML = buildManagerSummaryHTML();
        STATE.mgrSummaryEnabled = true;
      }, 300);
    }
  }, 70);
}

function buildManagerSummaryHTML() {
  return `
    <h4>Team Performance Summary — Today · 18 June 2026</h4>
    <p>The contact centre team processed <strong>124 calls today</strong>, with an average call score of <strong>67/100</strong> — 8 points below the 75-point performance target. Compliance adherence stands at <strong>77%</strong>, significantly below the 90% target.</p>

    <div class="sum-highlight">
      <strong>⚠ Critical Alert:</strong> Vikram Nair registered a compliance score of 38/100 across 18 calls today. IRDAI Grievance Redressal script was absent in 2 flagged interactions where explicit churn signals were present.
    </div>

    <h4>Agent Performance Snapshot</h4>
    <p><strong>Top Performer:</strong> Rohan Shah (82/100, 91% compliance, zero churn flags). <strong>Needs Immediate Attention:</strong> Vikram Nair (54/100, 62% compliance, 2 churn flags, 1 missed upsell).</p>
    <p>Priya Kapoor, Anjali Rao, and Suresh Kumar are operating in the <strong>Monitor</strong> band — above critical threshold but below target. Targeted coaching recommended within 48 hours.</p>

    <h4>Retention Signal Intelligence</h4>
    <p>12 calls were flagged for review today. Of these, <strong>1 is classified Critical</strong> (Ramesh Sharma / Vikram Nair — compliance failure + churn signal). 4 flagged calls involve upsell opportunities that were not converted, representing an estimated <strong>₹72,000+ annualised revenue pipeline</strong> at risk.</p>

    <h4>Key Actions Required</h4>
    <p>
      1. <strong>Immediate:</strong> Assign IRDAI Compliance Scripts module (8 min, Mandatory) to Vikram Nair before next shift.<br>
      2. <strong>This Week:</strong> Team briefing on grievance redressal script triggers — particularly on surrender/churn language keywords.<br>
      3. <strong>Ongoing:</strong> Upsell conversion coaching for Suresh Kumar and Vikram Nair — life-event keyword recognition training.
    </p>

    <div class="sum-highlight">
      <strong>Projected Impact:</strong> Completing the coaching queue for 3 agents is estimated to raise average team score by <strong>+8 pts</strong> within 10 working days (based on comparable cohort data from prior coaching cycles).
    </div>`;
}

function exportManagerSummaryPDF() {
  const bodyEl = document.getElementById('sumOutBody');
  if (!bodyEl || !bodyEl.innerHTML.trim()) {
    showToast('Generate the summary first before exporting', 'warning');
    return;
  }
  const timestamp = new Date().toLocaleString('en-IN', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8">
  <title>Team Performance Summary — dGTL Retain</title>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; color: #111827; background: #fff; padding: 36px; max-width: 820px; margin: 0 auto; }
    .pdf-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; padding-bottom: 16px; border-bottom: 2px solid #6941C6; }
    .pdf-brand { font-size: 20px; font-weight: 800; color: #6941C6; }
    .pdf-brand-sub { font-size: 11px; color: #6B7280; margin-top: 3px; }
    .pdf-meta { text-align: right; font-size: 11px; color: #6B7280; line-height: 1.8; }
    h4 { font-size: 14px; font-weight: 700; color: #111827; margin: 20px 0 8px; }
    p  { line-height: 1.8; color: #374151; margin-bottom: 10px; }
    .sum-highlight { background: #F5F3FF; border-left: 3px solid #6941C6; border-radius: 0 6px 6px 0; padding: 12px 16px; margin: 12px 0; }
    .sum-highlight strong { color: #6941C6; }
    .pdf-footer { margin-top: 40px; padding-top: 12px; border-top: 1px solid #E5E7EB; font-size: 10px; color: #9CA3AF; display: flex; justify-content: space-between; }
    @media print { body { padding: 20px; } .no-print { display:none !important; } }
  </style></head><body>
  <div class="pdf-header">
    <div>
      <div class="pdf-brand">dGTL Retain</div>
      <div class="pdf-brand-sub">Team Performance Summary · Grant Thornton Bharat LLP</div>
    </div>
    <div class="pdf-meta">
      <div><strong>Generated:</strong> ${timestamp}</div>
      <div><strong>Period:</strong> Today · 18 June 2026</div>
      <div><strong>Prepared by:</strong> Manager Intelligence Agent</div>
    </div>
  </div>
  ${bodyEl.innerHTML}
  <div class="pdf-footer">
    <span>dGTL Retain v2.0 · Grant Thornton Bharat LLP · Digital &amp; Analytics Practice</span>
    <span>CONFIDENTIAL — Internal Use Only</span>
  </div>
  <script>window.onload = function(){ window.print(); }<\/script>
  </body></html>`);
  win.document.close();
  showToast('Print dialog opened — choose "Save as PDF"', 'success');
}

// ============================================================
// COACHING MODULE MODAL
// ============================================================
function openCoachingModal(moduleId) {
  const mod = COACHING_MODULES.find(m => m.id === moduleId);
  if (!mod) return;
  const alreadyAssigned = STATE.assignedModules.has(mod.id);
  document.getElementById('coachingModalTitle').textContent = mod.name;
  document.getElementById('coachingModalBody').innerHTML = `
    <div style="display:flex;gap:10px;align-items:center;margin-bottom:16px">
      <span class="cm-priority ${mod.priorityClass}">${mod.priority}</span>
      <span style="font-size:12px;color:#6B7280">⏱ Duration: ${mod.duration}</span>
      ${alreadyAssigned ? '<span class="cm-assigned-pill">✓ Assigned</span>' : ''}
    </div>
    <p style="font-size:13px;color:#6B7280;line-height:1.7;margin-bottom:20px">${mod.desc}</p>
    <div style="background:#F5F3FF;border:1px solid rgba(105,65,198,0.2);border-radius:8px;padding:12px;margin-bottom:20px;font-size:12px;color:#5B21B6">
      <strong>Recommended for:</strong> Vikram Nair (AML-LP84429 case), Suresh Kumar
    </div>
    <div style="display:flex;gap:8px">
      ${alreadyAssigned
        ? '<button class="btn btn-outline" disabled style="color:#059669;border-color:#059669;cursor:default">✓ Already Assigned</button>'
        : `<button class="btn btn-purple" onclick="confirmCoachingAssign('${mod.name}','${mod.id}')">Assign to Vikram Nair</button>`}
      <button class="btn btn-outline" onclick="closeModal('coaching')">Close</button>
    </div>`;
  showModal('coaching');
}

function confirmCoachingAssign(moduleName, moduleId) {
  STATE.assignedModules.add(moduleId);
  markAllCmCards();
  closeModal('coaching');
  showToast(`"${moduleName}" assigned to Vikram Nair`, 'success');
}

// Mark every rendered cm-card whose data-mod is in STATE.assignedModules
function markAllCmCards() {
  document.querySelectorAll('.cm-card[data-mod]').forEach(card => {
    if (STATE.assignedModules.has(card.dataset.mod)) {
      card.classList.add('cm-assigned');
      // Replace or add the assigned badge in the top row
      let badge = card.querySelector('.cm-assigned-pill');
      if (!badge) {
        const top = card.querySelector('.cm-card-top');
        if (top) {
          badge = document.createElement('span');
          badge.className = 'cm-assigned-pill';
          badge.textContent = '✓ Assigned';
          top.appendChild(badge);
        }
      }
    }
  });
}

// ============================================================
// AGENT SCORECARD MODAL
// ============================================================
function openScorecardModal(agentId) {
  const agent = AGENTS.find(a => a.id === agentId);
  if (!agent) return;
  const scoreColor = agent.score >= 75 ? '#059669' : agent.score >= 60 ? '#D97706' : '#DC2626';
  document.getElementById('scorecardModalTitle').textContent = `${agent.name} — Scorecard`;
  document.getElementById('scorecardModalBody').innerHTML = `
    <div class="sc-agent-hdr">
      <div class="sc-big-avatar" style="background:${agent.avatarBg}">${agent.av}</div>
      <div>
        <div class="sc-name">${agent.name}</div>
        <div class="sc-status-lbl">${agent.statusLabel}</div>
      </div>
    </div>
    <div class="sc-kpi-grid">
      <div class="sc-kpi"><div class="sc-kpi-label">Calls Today</div><div class="sc-kpi-val" style="color:#111827">${agent.calls}</div></div>
      <div class="sc-kpi"><div class="sc-kpi-label">Avg Call Score</div><div class="sc-kpi-val" style="color:${scoreColor}">${agent.score}/100</div></div>
      <div class="sc-kpi"><div class="sc-kpi-label">Compliance Rate</div><div class="sc-kpi-val" style="color:${agent.compliance >= 85 ? '#059669' : '#D97706'}">${agent.compliance}%</div></div>
      <div class="sc-kpi"><div class="sc-kpi-label">Churn Flags</div><div class="sc-kpi-val" style="color:${agent.churn > 0 ? '#DC2626' : '#059669'}">${agent.churn}</div></div>
      <div class="sc-kpi"><div class="sc-kpi-label">Missed Upsells</div><div class="sc-kpi-val" style="color:${agent.missed > 0 ? '#D97706' : '#059669'}">${agent.missed}</div></div>
      <div class="sc-kpi"><div class="sc-kpi-label">Status</div><div class="sc-kpi-val" style="font-size:12px">${agent.statusLabel}</div></div>
    </div>
    ${agent.status === 'coaching' ? `
    <div style="background:#FEF2F2;border:1px solid #FCA5A5;border-radius:8px;padding:10px 12px;margin-bottom:16px;font-size:12px;color:#991B1B">
      <strong>🔴 Coaching Required</strong><br>
      3 coaching modules pending. Call score and compliance are below minimum thresholds.
    </div>` : ''}
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-purple btn-sm" onclick="assignCoaching('${agent.name}');closeModal('scorecard')">Assign Coaching</button>
      <button class="btn btn-outline btn-sm" onclick="showToast('Sending coaching note to ${agent.name}…','info');closeModal('scorecard')">Send Note</button>
      <button class="btn btn-outline btn-sm" onclick="closeModal('scorecard')">Close</button>
    </div>`;
  showModal('scorecard');
}

// ============================================================
// MODAL HELPERS
// ============================================================
function showModal(name) {
  document.getElementById(`${name}Overlay`).classList.add('visible');
  document.getElementById(`${name}Modal`).classList.add('visible');
}
function closeModal(name) {
  document.getElementById(`${name}Overlay`).classList.remove('visible');
  document.getElementById(`${name}Modal`).classList.remove('visible');
}
function closeSummaryModal() { closeModal('summary'); }

// ============================================================
function exportPostCallPDF() {
  const el = document.getElementById('postcallContent');
  if (!el || !el.innerHTML.trim()) { showToast('No summary to export yet', 'warning'); return; }
  const timestamp = new Date().toLocaleString('en-IN', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8">
  <title>Call Scorecard — dGTL Retain</title>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; color: #111827; padding: 36px; max-width: 1000px; margin: 0 auto; }
    .pdf-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; padding-bottom: 14px; border-bottom: 2px solid #6941C6; }
    .pdf-brand { font-size: 18px; font-weight: 800; color: #6941C6; }
    .pdf-brand-sub { font-size: 11px; color: #6B7280; margin-top: 2px; }
    .pdf-meta { text-align: right; font-size: 11px; color: #6B7280; line-height: 1.8; }
    .pc-scorecard-hdr { display: flex; justify-content: space-between; margin-bottom: 14px; }
    .pc-sc-title { font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; }
    .pc-sc-date { font-size: 12px; color: #6B7280; }
    .pc-kpi-strip { display: grid; grid-template-columns: repeat(6,1fr); gap: 10px; margin-bottom: 18px; }
    .pc-kpi { border: 1px solid #E5E7EB; border-radius: 8px; padding: 12px 8px; text-align: center; }
    .pc-kpi-val { font-size: 20px; font-weight: 800; }
    .pc-kpi-lbl { font-size: 9px; color: #6B7280; text-transform: uppercase; letter-spacing: 0.4px; margin-top: 4px; }
    .pc-scorecard-body { display: flex; gap: 16px; }
    .pc-sb-col, .pc-cf-col { flex: 1; border: 1px solid #E5E7EB; border-radius: 8px; padding: 16px; }
    .pc-sb-hdr { font-size: 11px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 14px; }
    .skill-row { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
    .skill-name { font-size: 12px; color: #374151; width: 130px; flex-shrink: 0; }
    .skill-bar-track { flex: 1; height: 7px; background: #F3F4F6; border-radius: 4px; overflow: hidden; }
    .skill-bar-fill { height: 100%; border-radius: 4px; }
    .skill-val { font-size: 12px; font-weight: 700; width: 24px; text-align: right; }
    .cf-item { display: flex; align-items: flex-start; gap: 8px; padding: 8px 0; border-bottom: 1px solid #F3F4F6; font-size: 12px; }
    .cf-icon { flex-shrink: 0; }
    .cf-item.cf-warn .cf-text { color: #92400E; }
    .cf-item.cf-crit .cf-text { color: #991B1B; }
    .pc-training-box { margin-top: 10px; padding: 10px 12px; background: #FFFBEB; border: 1px solid #FCD34D; border-radius: 6px; }
    .pt-lbl { font-size: 9px; font-weight: 700; color: #92400E; text-transform: uppercase; }
    .pt-name { font-size: 12px; font-weight: 700; color: #92400E; }
    .pc-action-row { display: none; }
    .pdf-footer { margin-top: 36px; padding-top: 12px; border-top: 1px solid #E5E7EB; font-size: 10px; color: #9CA3AF; display: flex; justify-content: space-between; }
    @media print { body { padding: 20px; } }
  </style></head><body>
  <div class="pdf-header">
    <div>
      <div class="pdf-brand">dGTL Retain</div>
      <div class="pdf-brand-sub">Call Scorecard · Grant Thornton Bharat LLP</div>
    </div>
    <div class="pdf-meta">
      <div><strong>Agent:</strong> Ramesh K.</div>
      <div><strong>Customer:</strong> Priya Sharma</div>
      <div><strong>Exported:</strong> ${timestamp}</div>
    </div>
  </div>
  ${el.innerHTML}
  <div class="pdf-footer">
    <span>dGTL Retain v2.0 · Grant Thornton Bharat LLP · Digital &amp; Analytics Practice</span>
    <span>CONFIDENTIAL — Internal Use Only</span>
  </div>
  <script>window.onload = function(){ window.print(); }<\/script>
  </body></html>`);
  win.document.close();
  showToast('Print dialog opened — choose "Save as PDF"', 'success');
}

// ============================================================
// POST CALL — FLAG FOR MANAGER
// ============================================================
function flagForManager() {
  if (!STATE.lastCallSummary) {
    showToast('No call summary available to flag yet', 'warning');
    return;
  }
  const c = STATE.lastCallSummary;
  const id = 'CFLAG' + Date.now();
  FLAGGED_CALLS[id] = {
    customer: c.customer, agent: c.agent, agentId: null,
    time: c.time, duration: c.duration,
    score: c.score, flag: c.flag, severity: c.severity, summary: c.summary,
  };
  STATE.dynamicFlags.unshift(id);
  STATE.mgrSummaryEnabled = true;
  showToast('Added to Dashboard flagged queue', 'success');
}

// ============================================================
// TOAST NOTIFICATIONS
// ============================================================
function showToast(message, type = 'info') {
  const icons = { success:'✓', error:'✕', warning:'⚠', info:'ℹ' };
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || 'ℹ'}</span> ${message}`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('toast-out');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ============================================================
// INITIALISATION
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  // Seed the initial history entry so back has somewhere to go
  const initModule = location.hash.replace('#', '') || 'manager';
  history.replaceState({ module: initModule }, '', '#' + initModule);
  switchModule(initModule, true);

  // Handle browser back / forward buttons
  window.addEventListener('popstate', e => {
    const module = (e.state && e.state.module) ? e.state.module : 'manager';
    switchModule(module, true);
  });

  // Close context menus on click outside
  document.addEventListener('click', e => {
    if (!e.target.closest('.ctx-menu')) {
      document.querySelectorAll('.ctx-menu').forEach(m => m.style.display = 'none');
    }
  });
});
