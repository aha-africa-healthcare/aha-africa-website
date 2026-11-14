const invitationForm = document.querySelector('#invitation-form');
if (invitationForm) {
  invitationForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(invitationForm);
    const body = ['Dear AHA team,', '', 'I would like to request a collaborator invitation.', '',
      `Name: ${data.get('name').trim()}`, `Email: ${data.get('email').trim()}`,
      `Country: ${data.get('country').trim()}`, `Applying as: ${data.get('capacity')}`,
      `Organisation: ${data.get('organisation').trim() || 'Not applicable'}`,
      `Primary contribution: ${data.get('role')}`, '', 'Expertise and proposed contribution:',
      data.get('contribution').trim(), '', 'Please let me know the next steps.'].join('\n');
    document.querySelector('#email-body').value = body;
    document.querySelector('#email-link').href = `mailto:info@aha.healthcare?subject=${encodeURIComponent('AHA Collaborator Invitation Request')}&body=${encodeURIComponent(body)}`;
    document.querySelector('#email-preview').hidden = false;
    document.querySelector('#invitation-status').textContent = 'Email prepared — not sent. Open your email app or copy the text below.';
  });
  document.querySelector('#copy-email').addEventListener('click', async () => {
    const field = document.querySelector('#email-body');
    try {
      await navigator.clipboard.writeText(field.value);
      document.querySelector('#invitation-status').textContent = 'Copied. Paste into your email app and send to info@aha.healthcare.';
    } catch {
      field.focus(); field.select();
      document.querySelector('#invitation-status').textContent = 'Select and copy the prepared text, then send it to info@aha.healthcare.';
    }
  });
}
