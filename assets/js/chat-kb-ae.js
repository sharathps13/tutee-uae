/* Chat answers for the UAE version of the page. Loaded after chat-kb.js, only for visitors in the UAE. */
(function () {
  'use strict'
  var data = window.AE_KB
  if (!data) return

  // old question -> [new question or null, extra keywords, answer]
  var changes = {
    'How much does it cost to study in Dubai for Indian students?': ['How much does it cost to study in Dubai for UAE residents?', 'cost fees tuition price budget resident aed', 'It depends mainly on the university you choose: each one sets its own tuition, which varies by programme and emirate, so no single average figure is accurate. Living at home can remove the cost of student housing. Some scholarships cover up to 100% of tuition, though most awards are partial. Ask us for a free, institution-specific breakdown in AED.'],
    'Can Indian students get PR or a Golden Visa after studying in Dubai?': ['Can I stay in the UAE on my own visa after I graduate?', 'pr permanent residency golden visa green residence own visa after study parent sponsorship', 'Yes, if you qualify: through a job, when your employer sponsors an Employment Residence Visa; through the five-year Green Residence for skilled employees, freelancers and investors; or through the ten-year Golden Residence for outstanding graduates who meet its criteria. UAE residence is renewable rather than permanent.'],
    'What are the basic requirements to study in the UAE?': [null, 'requirements documents equivalency emirates id', 'As a UAE resident you need your passport, Emirates ID and residence visa, your transcripts, proof of English (applicants from English-medium schools are often exempt), and an offer from a CAA-licensed university. If you finished school in the UAE, universities often ask for a Ministry of Education equivalency certificate; the conditions depend on your curriculum.'],
    'How does the UAE Student Residence Visa process work?': ['Do I need a student visa if I already live in the UAE?', 'visa student residence process parent sponsor family sponsorship already live resident', 'Not always. If you live here on a parent’s sponsorship you can often stay on it while you study: residents can sponsor sons until 25, and unmarried daughters with no age limit. Otherwise your university or its free zone can sponsor a Student Residence Visa through ICP or GDRFA Dubai. Confirm with your university which route it accepts; we check this with you.'],
    'How does the UAE student visa work?': [null, 'criteria visa student process parent sponsor resident', 'If you already live in the UAE you can often stay on a parent’s sponsorship while you study (sons until 25, unmarried daughters with no age limit). Otherwise your university or its free zone sponsors a Student Residence Visa, issued for one year at a time, with a medical fitness test, Emirates ID and health insurance.'],
    'Can I work while I study?': [null, 'work part-time job earn noc permit hours salary part time', null],
    'Can I get financial aid or an education loan?': [null, 'loan finance aid scholarship instalment', 'Your options depend on your profile. UAE universities offer merit scholarships, most of them partial. Our lending partners are mainly Indian banks and lenders, so a loan depends on your nationality and co-applicant. We also ask your university about instalment plans and compare all three.'],
    'Can I get an education loan?': [null, 'loan bank finance collateral lender instalment', 'Possibly. Our 10 lending partners are mainly Indian banks and private lenders, so it depends on your nationality and co-applicant. We check that before you apply, and compare it with scholarships and any instalment plan your university offers.'],
    'Do you help with accommodation and pre-departure?': ['Do you help with housing if I move closer to campus?', 'accommodation housing rent move campus', 'Yes. We help you find student housing near your campus through our housing partners, and guide you through a change of visa sponsor, Emirates ID, health insurance and your university’s No Objection Certificate if you plan to work.'],
    'Can my family relocate with me to the UAE?': ['Can I sponsor my own family while I study?', 'family spouse children sponsor dependant', null],
    'How do I attest my certificates?': ['Do I need equivalency for my school certificate?', 'attest attestation equivalency certificates documents ministry education cbse british american ib', 'If you finished school in the UAE, universities often ask for a Ministry of Education equivalency certificate, and the conditions depend on your curriculum. Certificates issued in another country may also need attestation. We check which applies to you and start early.'],
    'What is life like in Dubai?': ['What changes when I start university here?', 'life living city campus commute home nol housing', 'You can live at home and commute, or move near campus and be back for the weekend. We help with housing if you move out, a change of visa sponsor, transport and the health insurance every resident must hold. There is no income tax on part-time pay or your first salary.'],
    'How do I contact you?': [null, 'contact call phone whatsapp email office dubai counsellor talk', 'Call our Dubai office on +971 55 379 9068, message us on WhatsApp (+91 73583 64959), email info@tuteeconnect.com, or leave your details in the enquiry form and we’ll call you.'],
  }

  changes['Student Visa & Attestation'] = [null, null, 'If you already hold UAE residence, you may not need a new visa to study. We compare staying on a parent’s sponsorship with a Student Residence Visa sponsored by your university, confirm what the university accepts, and check whether your certificates need Ministry equivalency or attestation.']

  var renamed = {}
  data.kb.forEach(function (entry) {
    var c = Object.prototype.hasOwnProperty.call(changes, entry.q) && changes[entry.q]
    if (!c) return
    if (c[0]) { renamed[entry.q] = c[0]; entry.q = c[0] }
    if (c[1]) entry.k = c[1]
    if (c[2]) entry.a = c[2]
  })
  function rename(list) { return (list || []).map(function (q) { return renamed[q] || q }) }
  data.all = rename(data.all)
  data.suggest = rename(data.suggest)

  // The topic buttons in the chat box carry the question in their markup.
  document.querySelectorAll('[data-ak-ask]').forEach(function (b) {
    var q = renamed[b.getAttribute('data-ak-ask')]
    if (!q) return
    b.setAttribute('data-ak-ask', q)
    var t = b.querySelector('.ak-qt')
    if (t) t.textContent = q
  })
})()
