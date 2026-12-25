#!/usr/bin/env python3
"""Cuts the real sounds of the book out of recordings from Wikimedia Commons: sounds/real/<key>.m4a and, with whose
they are, sounds/credits.html. Every clip is about a second, so that the name that follows it comes soon.
Usage: tools/make-sounds.py <folder with the recordings, under their names on Commons, as 16-bit mono WAV>
"""
import array, html, math, os, subprocess, sys, tempfile, urllib.parse, wave

BY_SA = ('CC BY-SA %s', 'https://creativecommons.org/licenses/by-sa/%s/')
BY = ('CC BY %s', 'https://creativecommons.org/licenses/by/%s/')
PUBLIC = ('Public domain', None)


def licence(kind, version):
    return kind[0] % version, kind[1] % version


# key, what it is, recording, from, to (seconds), author, licence
CLIPS = [
    ('cow', 'Cow', 'Single Cow Moo.ogg', 1.1, 2.75, 'MichaeltheFox8621', licence(BY_SA, '4.0')),
    ('dog', 'Dog', 'Barking of a dog.ogg', 1.12, 2.25, 'Amada44', licence(BY_SA, '3.0')),
    ('cat', 'Cat', 'Meow of a pleading cat.oga', 0.25, 1.35, 'Heismark', PUBLIC),
    ('hen', 'Hens', 'Hens leaving coop.ogg', 1.3, 2.7, 'alys', PUBLIC),
    ('duck', 'Duck', 'Anas platyrhynchos - Mallard XC62258.mp3', 1.02, 2.35, 'Jonathon Jongsma', licence(BY_SA, '3.0')),
    ('frog', 'Frogs', 'Froesche rieselfelder.ogg', 24.15, 25.4, 'Guido Gerding', licence(BY_SA, '3.0')),
    ('owl', 'Owl', 'Strix aluco male.oga', 5.35, 6.85, 'Vianney Bajart', licence(BY_SA, '4.0')),
    ('bee', 'Bee', 'Bee sounds near Cologne, Germany - reinsamba.wav', 16.4, 17.6, 'reinsamba', licence(BY, '3.0')),
    ('bird', 'Bird', 'Erithacus rubecula chirping.ogg', 36.55, 37.95, 'Amada44', licence(BY, '3.0')),
    ('knock', 'Knocking', 'Knocking on wood or door.ogg', 0.12, 1.3, 'stephan', PUBLIC),
    ('crunch', 'Crunching', 'Crunching munching grinding.ogg', 9.65, 10.8, 'stephan', PUBLIC),
    ('splash', 'Splash', 'Bathtub water splashes.ogg', 37.7, 38.9, 'gradha', PUBLIC),
    ('rain', 'Rain', 'Rain on leaves (Gravity Sound).wav', 69.4, 71.0, 'Gravity Sound', licence(BY, '4.0')),
    ('pour', 'Pouring water', 'Pouring water in mug in sink.ogg', 13.0, 14.5, 'earthcalling', PUBLIC),
]
LOUDNESS, PEAK = 2600, 24000  # about as loud as the spoken names, of 32767


def cut(source, start, end):
    with wave.open(source) as recording:
        if (recording.getsampwidth(), recording.getnchannels()) != (2, 1):
            sys.exit(source + ': not a 16-bit mono WAV')
        rate = recording.getframerate()
        recording.setpos(int(start * rate))
        samples = array.array('h', recording.readframes(int((end - start) * rate)))
    loudness = math.sqrt(sum(s * s for s in samples) / len(samples))
    gain = min(LOUDNESS / loudness, PEAK / max(abs(s) for s in samples))
    fade_in, fade_out = rate // 100, rate // 6
    for i, s in enumerate(samples):
        samples[i] = int(s * gain * min(1, i / fade_in, (len(samples) - 1 - i) / fade_out))
    return rate, samples


def main(folder):
    sounds = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sounds')
    os.makedirs(os.path.join(sounds, 'real'), exist_ok=True)
    rows = ''
    for key, what, title, start, end, author, (name, link) in CLIPS:
        rate, samples = cut(os.path.join(folder, os.path.splitext(title)[0] + '.wav'), start, end)
        with tempfile.NamedTemporaryFile(suffix='.wav') as clip:
            with wave.open(clip.name, 'wb') as out:
                out.setparams((1, 2, rate, 0, 'NONE', None))
                out.writeframes(samples.tobytes())
            subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '64000', clip.name, os.path.join(sounds, 'real', key + '.m4a')], check=True)
        page = 'https://commons.wikimedia.org/wiki/File:' + urllib.parse.quote(title.replace(' ', '_'))
        terms = '<a href="%s">%s</a>' % (link, name) if link else name
        rows += '    <li>%s: <a href="%s">%s</a> by %s, %s</li>\n' % (what, page, html.escape(title), html.escape(author), terms)
    with open(os.path.join(sounds, 'credits.html'), 'w') as credits:
        credits.write('''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sound credits — Pamuk and the Little Seed</title>
  <style>body { max-width: 640px; margin: 0 auto; padding: 24px 18px; font: 17px/1.5 system-ui, sans-serif; color: #3a2f45; background: #fff9ec; } a { color: #1f6fa8; }</style>
</head>
<body>
  <!-- Written by tools/make-sounds.py. -->
  <p><a href="../index.html">← Pamuk and the Little Seed</a></p>
  <h1>Sound credits</h1>
  <p>The real sounds in the book come from recordings on Wikimedia Commons. Each was cut to a second or two, faded and made equally loud; the clips of recordings under a CC BY-SA licence are available under that same licence.</p>
  <ul>
%s  </ul>
</body>
</html>
''' % rows)


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
