const levels = {
  open: {
    eyebrow: '01 · OPEN ACCESS', title: 'Public updates',
    intro: 'A clear starting point for understanding healthcare markets, sector developments and public opportunities across African markets.',
    items: [
      ['Market snapshots', 'High-level country and sector context to help you understand the landscape.'],
      ['Sector updates', 'Selected public developments, announcements and healthcare supply-chain signals.'],
      ['Opportunity awareness', 'Publicly shareable notices and signposts, with source context where available.'],
      ['How to begin', 'Explore the public information, identify the question that matters to your organisation, then contact AHA for a scoped discussion.']
    ], cta: 'Ask AHA about public market information', subject: 'AHA public information enquiry'
  },
  controlled: {
    eyebrow: '02 · CONTROLLED ACCESS', title: 'Selected opportunities',
    intro: 'A structured route for organisations and professionals seeking to explore selected opportunities where additional information may require eligibility checks and authorization.',
    items: [
      ['Opportunity overview', 'Where appropriate, an initial non-confidential summary of the opportunity and its broad requirements.'],
      ['Eligibility and fit', 'AHA may ask about your organisation, role, relevant capabilities and intended involvement before considering access.'],
      ['Review and authorization', 'Further information is shared only where appropriate, subject to applicable permissions, confidentiality and any required agreements.'],
      ['How to begin', 'Send AHA a brief introduction describing your organisation and area of interest. AHA will review the enquiry and explain any appropriate next steps.']
    ], cta: 'Request an access discussion', subject: 'AHA controlled opportunity access enquiry'
  }
};
const key = new URLSearchParams(location.search).get('level') === 'controlled' ? 'controlled' : 'open';
const data = levels[key];
document.title = `${data.title} | AHA Intelligence & Collaboration Hub`;
document.getElementById('level-eyebrow').textContent = data.eyebrow;
document.getElementById('level-title').textContent = data.title;
document.getElementById('level-intro').textContent = data.intro;
document.getElementById('level-items').innerHTML = data.items.map(([title, body], i) => `<article><span>0${i+1}</span><div><h2>${title}</h2><p>${body}</p></div></article>`).join('');
document.getElementById('level-cta').href = `mailto:info@aha.healthcare?subject=${encodeURIComponent(data.subject)}`;
document.getElementById('level-cta').textContent = data.cta + ' ↗';
