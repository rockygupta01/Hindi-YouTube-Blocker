document.addEventListener('DOMContentLoaded', async () => {
  // DOM Elements
  const globalToggle = document.getElementById('global-toggle');
  const siteYoutube = document.getElementById('site-youtube');
  const siteInstagram = document.getElementById('site-instagram');
  const statYoutube = document.getElementById('stat-youtube');
  const statInstagram = document.getElementById('stat-instagram');

  // Default settings
  let settings = {
    enabled: true,
    sites: {
      youtube: true,
      instagram: true
    },
    statistics: {
      youtube: 0,
      instagram: 0
    }
  };

  // Load current settings
  try {
    const data = await chrome.storage.local.get(settings);
    settings = { ...settings, ...data };
    
    // Update UI
    globalToggle.checked = settings.enabled;
    siteYoutube.checked = settings.sites.youtube;
    siteInstagram.checked = settings.sites.instagram;
    
    // Update stats
    statYoutube.textContent = settings.statistics.youtube || 0;
    statInstagram.textContent = settings.statistics.instagram || 0;
    
    // Disable sub-options if global is off
    updateSubOptionsState();
  } catch (error) {
    console.error('Failed to load settings:', error);
  }

  // Event Listeners
  globalToggle.addEventListener('change', async (e) => {
    settings.enabled = e.target.checked;
    await saveSettings();
    updateSubOptionsState();
  });

  siteYoutube.addEventListener('change', async (e) => {
    settings.sites.youtube = e.target.checked;
    await saveSettings();
  });

  siteInstagram.addEventListener('change', async (e) => {
    settings.sites.instagram = e.target.checked;
    await saveSettings();
  });

  // Helper functions
  async function saveSettings() {
    try {
      await chrome.storage.local.set({
        enabled: settings.enabled,
        sites: settings.sites
      });
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  }

  function updateSubOptionsState() {
    const disabled = !globalToggle.checked;
    siteYoutube.disabled = disabled;
    siteInstagram.disabled = disabled;
    
    // Add opacity to show they are disabled
    siteYoutube.parentElement.style.opacity = disabled ? '0.5' : '1';
    siteInstagram.parentElement.style.opacity = disabled ? '0.5' : '1';
  }
});
