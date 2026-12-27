import fs from 'fs'
import path from 'path'

/** Recordings found in public/audio at build time, as { id: url }. Drop in a file, push, and its play button appears. */
export function getAudio(): Record<string, string> {
  try {
    const files = fs.readdirSync(path.join(process.cwd(), 'public/audio')).filter(f => /\.(mp3|m4a|wav|ogg)$/i.test(f))
    return Object.fromEntries(files.map(f => [f.replace(/\.[^.]+$/, ''), `/audio/${f}`]))
  } catch {
    return {}
  }
}
