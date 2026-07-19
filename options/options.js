document.addEventListener('DOMContentLoaded', () => {
  const newKeywordInput = document.getElementById('newKeyword');
  const addKeywordBtn = document.getElementById('addKeywordBtn');
  const keywordList = document.getElementById('keywordList');

  // Load blocked keywords
  function loadKeywords() {
    chrome.storage.local.get({ blockedKeywords: [] }, (items) => {
      renderKeywords(items.blockedKeywords);
    });
  }

  function renderKeywords(keywords) {
    keywordList.innerHTML = '';
    keywords.forEach((keyword, index) => {
      const li = document.createElement('li');
      li.textContent = keyword;
      
      const removeBtn = document.createElement('button');
      removeBtn.innerHTML = '&times;';
      removeBtn.title = "Remove";
      removeBtn.onclick = () => removeKeyword(index);
      
      li.appendChild(removeBtn);
      keywordList.appendChild(li);
    });
  }

  function addKeyword() {
    const keyword = newKeywordInput.value.trim();
    if (!keyword) return;

    chrome.storage.local.get({ blockedKeywords: [] }, (items) => {
      const keywords = items.blockedKeywords;
      if (!keywords.includes(keyword)) {
        keywords.push(keyword);
        chrome.storage.local.set({ blockedKeywords: keywords }, () => {
          newKeywordInput.value = '';
          renderKeywords(keywords);
        });
      }
    });
  }

  function removeKeyword(index) {
    chrome.storage.local.get({ blockedKeywords: [] }, (items) => {
      const keywords = items.blockedKeywords;
      keywords.splice(index, 1);
      chrome.storage.local.set({ blockedKeywords: keywords }, () => {
        renderKeywords(keywords);
      });
    });
  }

  addKeywordBtn.addEventListener('click', addKeyword);
  newKeywordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addKeyword();
  });

  loadKeywords();
});
