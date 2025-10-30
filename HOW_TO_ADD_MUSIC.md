# How to Add Background Music to Magicbot Landing Page

## Quick Instructions

Your landing page is already configured to play background music! You just need to add your music file.

### Steps:

1. **Upload Your Music File**
   - Place your background music file in the `attached_assets` folder
   - Supported formats: MP3, OGG, WAV
   - Recommended: MP3 format for best browser compatibility
   - Example filename: `background-music.mp3`

2. **Update the Code**
   - Open `client/src/pages/home.tsx`
   - Find line ~99 (in the Background music controls useEffect)
   - Uncomment and update this line:
     ```typescript
     audioRef.current.src = '/assets/background-music.mp3';
     ```
   - Replace `background-music.mp3` with your actual filename

3. **Test the Music**
   - Reload your landing page
   - Click the music button (🔊 icon) in the top-right corner
   - Music should start playing on loop at 30% volume

## Current Settings

- **Volume**: 30% (adjustable in code at line ~101)
- **Loop**: Enabled (music repeats continuously)
- **Autoplay**: Disabled (user must click the music button)
- **Controls**: Music toggle button in top-right corner

## Customization Options

### Change Volume
```typescript
audioRef.current.volume = 0.5; // 50% volume (0.0 to 1.0)
```

### Enable Autoplay (Not Recommended)
```typescript
// In the background music useEffect, add:
audioRef.current.play().catch(error => {
  console.warn('Autoplay blocked by browser:', error);
});
setIsMusicPlaying(true);
```

**Note**: Most browsers block autoplay with sound. It's better to let users click the music button.

### Add Multiple Music Tracks
```typescript
const musicTracks = [
  '/assets/intro-music.mp3',
  '/assets/background-music.mp3'
];
let currentTrack = 0;

audioRef.current.src = musicTracks[currentTrack];
audioRef.current.onended = () => {
  currentTrack = (currentTrack + 1) % musicTracks.length;
  audioRef.current.src = musicTracks[currentTrack];
  audioRef.current.play();
};
```

## Features Already Implemented

✅ **Character Narration**: Elyassi speaks "Hi, I'm Elyassi, your guide tour during your journey with Magicbot" automatically when the page loads
   - Natural kid-like voice (higher pitch: 1.3)
   - Smart voice selection for friendly, youthful sound
   - Works in both English and Arabic
✅ **Music Toggle Button**: Click to play/pause background music
✅ **Visual Indicator**: Music button pulses when music is playing
✅ **Loop Playback**: Music repeats continuously
✅ **Volume Control**: Set to comfortable 30% by default

## Troubleshooting

**Music doesn't play:**
- Check that your music file is in `attached_assets` folder
- Verify the filename matches exactly in the code
- Check browser console for error messages
- Try clicking the music button after page fully loads

**Volume too loud/quiet:**
- Adjust `audioRef.current.volume` value (0.0 to 1.0)

**Want different music for different scenes:**
- Create a function to change `audioRef.current.src` based on `currentScene`
- Call it when scene changes

## Example: Ready to Use

Here's the exact code already in your project (just uncomment line 99):

```typescript
// Background music controls
useEffect(() => {
  if (typeof window !== 'undefined' && !audioRef.current) {
    audioRef.current = new Audio();
    // UNCOMMENT THE LINE BELOW AND ADD YOUR MUSIC FILE:
    // audioRef.current.src = '/assets/background-music.mp3';
    audioRef.current.loop = true;
    audioRef.current.volume = 0.3;
  }
  
  return () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  };
}, []);
```

That's it! Add your music file and uncomment one line of code. 🎵✨
