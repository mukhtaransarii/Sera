let audio: AudioContext | null = null

// small sound made by the browser, no audio file needed.
// browsers stay silent until the user clicks or presses a key on the page
export const playSound = (type: 'key' | 'run') => {
  audio ??= new AudioContext()
  if (audio.state === 'suspended') audio.resume()

  const now = audio.currentTime
  const length = type === 'key' ? 0.04 : 0.5
  const tone = audio.createOscillator()
  const volume = audio.createGain()

  tone.type = type === 'key' ? 'triangle' : 'sine'
  tone.frequency.setValueAtTime(type === 'key' ? 1400 + Math.random() * 500 : 220, now)
  if (type === 'run') tone.frequency.exponentialRampToValueAtTime(880, now + 0.35)
  volume.gain.setValueAtTime(type === 'key' ? 0.03 : 0.08, now)
  volume.gain.exponentialRampToValueAtTime(0.0001, now + length)

  tone.connect(volume).connect(audio.destination)
  tone.start(now)
  tone.stop(now + length)
}
