(() => {
  const phone = '4592102877';
  const message = encodeURIComponent('Hello AHA, I would like quick support. Please guide me on the next step.');
  const link = document.createElement('a');
  link.className = 'aha-quick-support';
  link.href = `https://wa.me/${phone}?text=${message}`;
  link.target = '_blank';
  link.rel = 'noopener';
  link.setAttribute('aria-label', 'Chat with AHA on WhatsApp for quick support');
  link.innerHTML = '<span class="support-icon" aria-hidden="true">◔</span><span class="support-label"><strong>Quick support</strong><small>Chat with AHA</small></span>';
  document.body.appendChild(link);
})();
