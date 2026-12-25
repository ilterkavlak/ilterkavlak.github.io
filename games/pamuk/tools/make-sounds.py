#!/usr/bin/env python3
"""Cuts the real sounds of the book out of recordings from Wikimedia Commons: sounds/real/<key>.m4a and, with whose
they are, sounds/credits.html. Every clip was chosen by ear and is long enough to be recognised.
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
    ('cow', 'Cow', 'Single Cow Moo.ogg', 0.8, 3.4, 'MichaeltheFox8621', licence(BY_SA, '4.0')),
    ('dog', 'Dog', 'Perro ladrando.ogg', 0, 2.6, 'Armartinell', licence(BY_SA, '4.0')),
    ('cat', 'Cat', 'Felis silvestris catus meows.ogg', 5, 7.6, 'Tobias Puderer', licence(BY_SA, '3.0')),
    ('hen', 'Hen', 'Hen announcing shes lain an egg.ogg', 3, 6, 'alys', PUBLIC),
    ('duck', 'Duck', 'Anas platyrhynchos - Mallard XC112828.mp3', 8, 10.8, 'Jonathon Jongsma', licence(BY_SA, '3.0')),
    ('frog', 'Frogs', 'Froesche rieselfelder.ogg', 24, 26.6, 'Guido Gerding', licence(BY_SA, '3.0')),
    ('owl', 'Owl', 'Tawny Owl (Strix aluco).ogg', 0, 3.6, 'Chris Taklis', licence(BY_SA, '4.0')),
    ('bee', 'Bee', 'Bee sounds near Cologne, Germany - reinsamba.wav', 9, 11.6, 'reinsamba', licence(BY, '3.0')),
    ('bird', 'Bird', 'Erithacus rubecula chirping.ogg', 12, 14.7, 'Amada44', licence(BY, '3.0')),
    ('knock', 'Knocking', 'Knock on door.wav', 0, 2.8, 'Asud12', ('CC0', 'https://creativecommons.org/publicdomain/zero/1.0/')),
    ('crunch', 'Crunching', 'Eating potato snacks.ogg', 35, 37.6, 'russiandoll', PUBLIC),
    ('splash', 'Splash', 'Bathtub water splashes.ogg', 37.5, 40.1, 'gradha', PUBLIC),
    ('rain', 'Rain', 'Rain on leaves (Gravity Sound).wav', 48, 51, 'Gravity Sound', licence(BY, '4.0')),
    ('pour', 'Pouring water', 'Pouring water in mug in sink.ogg', 12, 14.8, 'earthcalling', PUBLIC),
]
LOUDNESS, PEAK = 5200, 29000  # of 32767


def rms(samples):
    return math.sqrt(sum(s * s for s in samples) / len(samples))


def cut(source, start, end):
    with wave.open(source) as recording:
        if (recording.getsampwidth(), recording.getnchannels()) != (2, 1):
            sys.exit(source + ': not a 16-bit mono WAV')
        rate = recording.getframerate()
        recording.setpos(int(start * rate))
        samples = array.array('h', recording.readframes(int((end - start) * rate)))
    # As loud as its louder half, so that pauses do not count. The curve of tanh keeps the peaks from clipping.
    step = rate // 20
    louder = sorted((rms(samples[i:i + step]) for i in range(0, len(samples) - step, step)), reverse=True)
    louder = louder[:len(louder) // 2]
    gain = LOUDNESS / (sum(louder) / len(louder))
    fade_in, fade_out = rate // 50, rate // 4
    for i, s in enumerate(samples):
        samples[i] = int(PEAK * math.tanh(s * gain / PEAK) * min(1, i / fade_in, (len(samples) - 1 - i) / fade_out))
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
  <p>The real sounds in the book come from recordings on Wikimedia Commons. Each was cut to a few seconds, faded and made equally loud; the clips of recordings under a CC BY-SA licence are available under that same licence.</p>
  <ul>
%s  </ul>
</body>
</html>
''' % rows)


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
