(() => {
  'use strict';
  const navigation = document.getElementById('main-nav');
  navigation.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      if (window.matchMedia('(max-width: 767.98px)').matches) {
        bootstrap.Collapse.getOrCreateInstance(navigation, { toggle: false }).hide();
      }
    });
  });

  // Show three reviews on desktop and one on mobile, without auto advance.
  const track = document.getElementById('review-track');
  const status = document.getElementById('review-status');
  const updateReviews = (direction) => {
    track.querySelectorAll('.review-card').forEach((card) => card.classList.remove('is-entering'));
    if (direction > 0) track.append(track.firstElementChild);
    else track.prepend(track.lastElementChild);
    const current = track.firstElementChild;
    requestAnimationFrame(() => current.classList.add('is-entering'));
    status.textContent = `目前顯示 ${current.getAttribute('aria-label')}`;
  };
  document.querySelector('.review-prev').addEventListener('click', () => updateReviews(-1));
  document.querySelector('.review-next').addEventListener('click', () => updateReviews(1));

  // Replace the informational dialogs with real store/legal links at launch.
  const information = {
    'app-store': { title: 'Clostie for iOS', description: '你的衣櫥靈感即將登場！App Store 下載連結將於正式上線後開放，敬請期待。' },
    'google-play': { title: 'Clostie for Android', description: '你的衣櫥靈感即將登場！Google Play 下載連結將於正式上線後開放，敬請期待。' },
    privacy: { title: '隱私權政策', description: '我們重視你的隱私。完整的資料使用方式與隱私權政策，將於 Clostie App 正式上線時公布。' },
    terms: { title: '服務條款', description: 'Clostie 的完整服務內容與使用條款，將於 App 正式上線時公布。' },
    contact: { title: '聯絡 Clostie', description: '期待與每一位熱愛穿搭的你相遇。品牌聯絡資訊即將公布，敬請關注 Clostie 的最新消息。' }
  };
  document.getElementById('info-modal').addEventListener('show.bs.modal', (event) => {
    const content = information[event.relatedTarget?.dataset.info];
    if (!content) return;
    document.getElementById('info-modal-title').textContent = content.title;
    document.getElementById('info-modal-description').textContent = content.description;
  });
})();
