/**
 * UAE version of the home page: for students and parents who already live in the UAE.
 * Each key matches a <!--r:key--> marker in index.html. See ../edge-functions/region.mjs.
 * The chat answers for this version are in /assets/js/chat-kb-ae.js.
 *
 * Sponsorship ages (sons to 25, unmarried daughters with no age limit): u.ae,
 * "Residence visa for family members", checked December 2026.
 */

// Dubai details first, India second.
const flipRows = (html) => html.split(/(?=<(?:a|div) class="tcf-row")/).reverse().join('')

const cta = '<a class="faq-cta" href="#student-profile-form" data-dest="UAE Inquiry: Talk to a UAE counsellor">Talk to a UAE Counsellor →</a>'

export default {
  // ---------- head
  title: '<title>Study in Dubai &amp; the UAE for UAE Residents | Tutee Connect</title>',
  description: '<meta name="description" content="Already living in the UAE? Compare 92 CAA-licensed universities, school-certificate equivalency, family or university visa sponsorship, scholarships and fees in AED with Tutee Connect in Dubai.">',
  'chat-kb': '<script src="./assets/js/chat-kb-ae.js" defer="defer"></script>',

  // ---------- hero
  'hero-eyebrow': 'For UAE residents',
  'hero-sub': 'Already living in the UAE? Study at a CAA-licensed university without leaving home. We handle admissions, school-certificate equivalency, the right visa route and your career plan, guided by our Dubai office.',
  'window-a': 'Stay in the UAE.',
  'window-b': 'Your campus is closer than you think.',

  // ---------- why the UAE
  'why-strip': 'Earn a British, Australian, American, French, or Indian degree without leaving the UAE—with 0% income tax on what you earn.',

  // ---------- services
  'svc-lede-1': 'You already live here, so the plan is different: equivalency instead of overseas paperwork, and a visa route that fits your family.',
  'svc-lede-2': 'You already live here, so the plan is different: equivalency instead of overseas paperwork, and a visa route that fits your family.',
  'svc-1-tag': 'Your Next Step After School in the UAE',
  'svc-4-tag': 'Equivalency and Attestation, Sorted',
  'svc-5-tag': 'Family Sponsorship or University Sponsorship',
  'svc-5-lead': 'If you already hold UAE residence, you may not need a new visa to study. Many students stay on a parent’s sponsorship; others move to a Student Residence Visa sponsored by their university. We compare both with you, confirm what your chosen university accepts, and check whether your certificates need Ministry equivalency or attestation.',
  'svc-7-loans': 'Our education-loan partners are mainly Indian banks and lenders, so what you can borrow depends on your nationality and co-applicant. We check that first and tell you plainly, then compare it with scholarships and with any instalment plan your university offers.',
  'svc-8-lead': 'You know the UAE already, so this service is about the switch from school or work to campus life.',
  'svc-8-body': 'Your consultant from Tutee Connect will help you find housing near campus if you are moving out, change your visa sponsor if you need to, keep your Emirates ID and health insurance current through the change, and get your institution’s No Objection Certificate if you intend to work.',

  // ---------- universities
  shortlist: 'Short on time? Let our Dubai counsellors shortlist the best 5 for your profile →',

  // ---------- journey
  'jr-h': 'From first call <em>to first class.</em>',
  'jr-stamp': 'Enrolled · UAE resident',
  'jr-lede': 'You already have UAE residence, so your route is shorter. The main questions are your school certificate and who sponsors your visa while you study.',
  'jr-1-body': 'We review your grades, budget and goals, and look at your current visa so we know which study routes are open to you.',
  'jr-1-tag': 'Dubai office',
  'jr-4-label': 'Equivalency',
  'jr-4-title': 'Get your school certificate accepted',
  'jr-4-body': 'If you finished school in the UAE, universities often ask for a Ministry of Education equivalency certificate; the conditions depend on your curriculum. Certificates from another country may need attestation too. We check which applies to you and start early.',
  'jr-4-tag': 'CBSE, British, American, IB and more',
  'jr-5-label': 'Visa route',
  'jr-5-title': 'Choose who sponsors your visa',
  'jr-5-body': 'Stay on your parent’s sponsorship if you qualify, or move to a Student Residence Visa sponsored by your university or its free zone. UAE residents can sponsor sons until 25, and unmarried daughters with no age limit. We confirm your university accepts your route.',
  'jr-5-tag': 'Family or university',
  'jr-6-title': 'Keep your residency in order',
  'jr-6-body': 'If your sponsor changes, a medical fitness test, Emirates ID and health insurance follow. A Student Residence Visa is issued for one year and renewed on a continuation-of-study letter.',
  'jr-6-tag': 'If you switch sponsor',
  'jr-7-label': 'On campus',
  'jr-7-title': 'Start on campus',
  'jr-7-body': 'Help with housing near campus if you are moving out, and your institution’s No Objection Certificate if you plan to work.',

  // ---------- funding
  'loan-body': 'Our lending partners are mainly Indian banks and lenders, so eligibility depends on your nationality and co-applicant. We check that before you apply, and compare it with any instalment plan your university offers.',
  'earn-3-title': 'Put it towards fees',
  'earn-3-body': 'Tax-free earnings can go straight towards your next semester or your transport and books.',

  // ---------- residence pathway
  'res-lede': 'You may be on a family visa today. These are the routes to standing on your own: from study into work, and then into long-term, self-sponsored residence.',
  'rc-1-body': 'Your own visa, sponsored by your institution, if you are not staying on a parent’s sponsorship. What comes next depends on the job or residence route you qualify for.',

  // ---------- student life
  'lo-home': '<p class="lo-k">Your week · Home to campus</p> <svg class="lo-arc" viewBox="0 0 220 90"><path class="lo-arc-p" d="M14 76 Q110 -14 206 76"/><circle cx="14" cy="76" r="5"/><circle cx="206" cy="76" r="5"/><g class="lo-plane"><circle r="4"/></g></svg> <p class="lo-codes"><b>Home</b><span>no flight needed</span><b>Campus</b></p>',
  'lo-first-k': 'Your first term',
  'lo-first': '<li>Housing, if moving out</li><li>Visa sponsor</li><li>Nol transport card</li><li>Health insurance</li>',
  'lf-3-title': 'Family close by',
  'lf-3-body': 'Live at home and commute, or move near campus and be back for the weekend.',
  'lf-4-title': 'Ready for your first term',
  'lf-4-body': 'We help with housing if you are moving out, a change of visa sponsor, transport and the health insurance every resident must hold.',
  'fam-title': 'Sponsoring <em>your own family?</em>',

  // ---------- at a glance
  'glance-tile': '<button type="button" class="gl-card" aria-expanded="false"><span class="gl-front"><b>7</b><span>emirates to choose from</span></span><span class="gl-back">The same residence rules apply in all seven.</span></button><a class="gl-go" href="#destinations">Compare them</a>',
  'glance-caption': 'Key facts for UAE residents, December 2026',
  'glance-visa': 'A parent, if you qualify (sons until 25; unmarried daughters with no age limit), or your licensed university or free-zone authority through ICP or GDRFA Dubai',
  'glance-local': '<th scope="row">School certificate</th><td>Ministry of Education equivalency is often required if you finished school in the UAE; conditions depend on your curriculum</td>',
  'glance-cost': 'Request a free institution-specific AED breakdown',

  // ---------- FAQ
  'faq-1-a': `<p>To study at a UAE university as a resident you need your passport, Emirates ID and residence visa, your school or university transcripts, proof of English (bachelor’s applicants from English-medium schools are often exempt), and an offer from a university licensed by the Commission for Academic Accreditation (CAA). If you finished school in the UAE, universities often ask for a Ministry of Education equivalency certificate, and the conditions depend on your curriculum. Certificates issued in another country may also need attestation. Each university sets its own English requirement; as a benchmark, the former CAA minimums were IELTS Academic 5.0 for an undergraduate program and 6.0 for a graduate one. Some graduate programs, MBAs in particular, may also ask for a GMAT score or work experience.</p>`,
  // quick questions above the chat box on phones; each must match a question in chat-kb-ae.js
  'ask-quick': '<div class="ak-quick mb-only"><button type="button" data-ak-ask="Do I need a student visa if I already live in the UAE?">Do I need a student visa?</button><button type="button" data-ak-ask="Can I work while I study in the UAE?">Can I work?</button><button type="button" data-ak-ask="Are there scholarships?">Are there scholarships?</button><button type="button" data-ak-ask="Can I sponsor my own family while I study?">Can I sponsor my family?</button></div>',
  'faq-2-q': 'Do I need a student visa if I already live in the UAE?',
  'faq-2-a': `<p>Not always. If you live here on a parent’s sponsorship, you can often stay on it while you study: UAE residents can sponsor sons until the age of 25, and unmarried daughters with no age limit. Otherwise your university (or, at many Dubai free-zone campuses, the free-zone authority) can sponsor a Student Residence Visa through ICP, or GDRFA Dubai. That involves a medical fitness test, Emirates ID and health insurance, and is issued for one year at a time. Confirm with your chosen university which route it accepts; we check this with you before you apply. ${cta}</p>`,
  'faq-3-a': `<p>Yes, though your options depend on your profile. UAE universities offer merit scholarships; a few cover full tuition, though most awards are partial. Our lending partners are mainly Indian banks and private lenders, so an education loan depends on your nationality and co-applicant. Some families prefer to pay by instalment, so we also ask your university what it offers. We compare all three and help with the essays and documents. ${cta}</p>`,
  'faq-4-q': 'Can I sponsor my own family while I study?',
  'faq-7-q': 'Do you help with housing if I move closer to campus?',
  'faq-7-a': '<p>Yes. If you are moving out of the family home or to another emirate, we help you find student housing near your campus through our housing partners. We also guide you through a change of visa sponsor, keeping your Emirates ID and health insurance current, and your university’s No Objection Certificate if you plan to work.</p>',
  'faq-8-q': 'How much does it cost to study in Dubai for UAE residents?',
  'faq-8-a': `<p>It depends mainly on the university you choose: local UAE universities and the British, Australian, American and Indian branch campuses in Dubai International Academic City (DIAC) and Dubai Knowledge Park (DKP) each set their own tuition, which varies by programme and emirate, so no single average figure is accurate. Living at home can remove the cost of student housing. Some institutional scholarships cover up to 100% of tuition, though most awards are partial. Ask us for a free, institution-specific breakdown in AED. ${cta}</p>`,
  'faq-9-q': 'Can I stay in the UAE on my own visa after I graduate?',
  'faq-9-a': `<p>Yes, if you qualify. The usual route is a job, when your employer sponsors an Employment Residence Visa. You may also qualify for the five-year, self-sponsored Green Residence as a skilled employee, freelancer or investor, or for the ten-year Golden Residence if you meet its criteria for outstanding graduates. Plan early if you are on a parent’s sponsorship, because it has age limits for sons. UAE residence is renewable rather than permanent, and there is no settlement or citizenship route. ${cta}</p>`,

  // ---------- enquiry form
  'contact-offices': 'Our office in Dubai',
  'lead-source': '<input type="hidden" name="lead_source" value="UAE Landing Page (UAE resident version)">',
  'code-ae': '<option value="+971" selected="selected">AE (+971)</option>',
  'code-in': '<option value="+91">IN (+91)</option>',

  // ---------- footer
  'foot-calls': flipRows,
  'foot-offices': flipRows,
}
