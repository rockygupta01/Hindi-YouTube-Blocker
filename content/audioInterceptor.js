window.HindiBlocker = window.HindiBlocker || {};

window.HindiBlocker.audioInterceptor = {
  interceptedVideos: new WeakSet(),
  audioContext: null,

  init() {
    // We only create the AudioContext when a video starts playing to comply with browser autostart policies
    document.addEventListener('play', (event) => {
      if (event.target.tagName === 'VIDEO') {
        this.interceptVideo(event.target);
      }
    }, true); // Use capture phase to catch all play events
  },

  async interceptVideo(videoElement) {
    if (this.interceptedVideos.has(videoElement)) return;
    this.interceptedVideos.add(videoElement);

    const { aiLanguageModel, filterEngine } = window.HindiBlocker;
    
    // We only process if the model is loaded and the video is currently playing
    if (!aiLanguageModel.isLoaded) return;

    try {
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      }

      // Create an analyzer to capture audio data
      // Note: This can fail on some sites (like Instagram) if the video is loaded from 
      // a different origin without CORS (crossorigin="anonymous").
      const source = this.audioContext.createMediaElementSource(videoElement);
      const analyzer = this.audioContext.createAnalyser();
      
      // Re-connect the source to destination so the user can still hear it
      source.connect(analyzer);
      analyzer.connect(this.audioContext.destination);

      analyzer.fftSize = 2048;
      const bufferLength = analyzer.frequencyBinCount;
      const dataArray = new Float32Array(bufferLength);

      console.log('[HindiBlocker] Audio interceptor attached to video.');

      // Wait a few seconds to collect enough audio for the AI model to analyze
      setTimeout(async () => {
        // Collect a snapshot of the audio data
        analyzer.getFloatTimeDomainData(dataArray);

        // Send to AI Model
        const isHindi = await aiLanguageModel.analyzeAudioBuffer(dataArray);

        if (isHindi) {
           // Find the closest container for this video (defined by the platform adapter)
           const container = this.findVideoContainer(videoElement);
           if (container) {
             console.log('[HindiBlocker] Blocking video based on AI Audio Detection.');
             filterEngine.blockElement(container);
           }
        }
      }, 3000); // Wait 3 seconds to gather speech

    } catch (error) {
      console.warn('[HindiBlocker] Audio interception failed (likely CORS error):', error);
    }
  },

  findVideoContainer(videoElement) {
    const { filterEngine } = window.HindiBlocker;
    if (!filterEngine.platformAdapter) return null;
    
    // Walk up the DOM tree to find the article/ytd-video-renderer
    return videoElement.closest(filterEngine.platformAdapter.containerSelectors);
  }
};
