/**
 * Advanced Audio Playback Manager
 * Handles complex playback scenarios with repeat, delay, and speed settings
 */

export class PlaybackManager {
  constructor(audioContext) {
    this.audioContext = audioContext;
    this.settings = null;
    this.currentRepeatCount = 0;
    this.ayahRepeatCount = 0;
    this.isRepeating = false;
  }

  /**
   * Start playback with advanced settings
   */
  async startPlayback(playlist, settings) {
    this.settings = settings;
    this.currentRepeatCount = 0;
    this.ayahRepeatCount = 0;
    
    console.log('Starting playback with settings:', settings);
    
    // Create enhanced playlist based on settings
    const enhancedPlaylist = this.createEnhancedPlaylist(playlist, settings);
    
    // Start playing
    await this.audioContext.playPlaylist(enhancedPlaylist, 0);
  }

  /**
   * Create enhanced playlist with repeat logic
   */
  createEnhancedPlaylist(playlist, settings) {
    let enhancedPlaylist = [...playlist];

    // Handle ayah repeat
    if (settings.repeatAyah && settings.repeatAyah !== 'none') {
      const repeatTimes = parseInt(settings.repeatAyah);
      enhancedPlaylist = playlist.flatMap(ayah => 
        Array(repeatTimes + 1).fill(ayah)
      );
    }

    // Handle selection repeat
    if (settings.repeatSelection && settings.repeatSelection !== 'once') {
      if (settings.repeatSelection === 'infinite') {
        // For infinite, we'll handle this in the playback callback
        // For now, repeat 100 times (effectively infinite for most use cases)
        const originalPlaylist = [...enhancedPlaylist];
        for (let i = 0; i < 99; i++) {
          enhancedPlaylist = [...enhancedPlaylist, ...originalPlaylist];
        }
      } else {
        // Handle 2x, 3x, 5x
        const repeatTimes = parseInt(settings.repeatSelection.replace('x', ''));
        const originalPlaylist = [...enhancedPlaylist];
        for (let i = 1; i < repeatTimes; i++) {
          enhancedPlaylist = [...enhancedPlaylist, ...originalPlaylist];
        }
      }
    }

    return enhancedPlaylist;
  }

  /**
   * Get delay in milliseconds
   */
  getDelayMs(delaySetting) {
    if (!delaySetting || delaySetting === 'none') return 0;
    
    const seconds = parseInt(delaySetting.replace('s', ''));
    return seconds * 1000;
  }

  /**
   * Get playback rate based on speed setting
   */
  getPlaybackRate(speedSetting) {
    switch (speedSetting) {
      case 'slow':
        return 0.75;
      case 'fast':
        return 1.25;
      case 'normal':
      default:
        return 1.0;
    }
  }

  /**
   * Apply delay between ayahs
   */
  async applyDelay() {
    if (!this.settings || !this.settings.delayBetweenAyah) return;
    
    const delayMs = this.getDelayMs(this.settings.delayBetweenAyah);
    if (delayMs > 0) {
      console.log(`Applying delay: ${delayMs}ms`);
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }
}

/**
 * Format settings for display
 */
export function formatAudioSettings(settings) {
  return {
    range: `${settings.startRange}-${settings.endRange}`,
    repeat: settings.repeatSelection === 'once' ? 'Once' : 
            settings.repeatSelection === 'infinite' ? 'Infinite' : 
            settings.repeatSelection,
    ayahRepeat: settings.repeatAyah === 'none' ? 'None' : `${settings.repeatAyah}x`,
    delay: settings.delayBetweenAyah === 'none' ? 'None' : settings.delayBetweenAyah,
    speed: settings.playbackSpeed,
  };
}

/**
 * Validate audio settings
 */
export function validateAudioSettings(settings, maxAyah) {
  const errors = [];

  if (settings.startRange < 1) {
    errors.push('Start range must be at least 1');
  }

  if (settings.endRange > maxAyah) {
    errors.push(`End range cannot exceed ${maxAyah}`);
  }

  if (settings.startRange > settings.endRange) {
    errors.push('Start range must be less than or equal to end range');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
