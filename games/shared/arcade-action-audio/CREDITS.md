# Physical arcade control recordings

All audio here is derived from two user-selected and explicitly CC0-licensed recordings. The official Freesound pages link to [Creative Commons Zero 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/). Both originals were publicly listed WAV files behind Freesound's login-to-download control. The unwatermarked, publicly available HQ MP3 previews listed directly in each creator page's share metadata were used instead; these are not the original lossless recordings.

| Source | Creator | Official sound page | Official HQ preview | SHA-256 of downloaded MP3 |
|---|---|---|---|---|
| Arcade button press - two stage | Sadiquecat | https://freesound.org/people/Sadiquecat/sounds/737419/ | https://cdn.freesound.org/previews/737/737419_5287430-hq.mp3 | `6c92a9c03da7ebcb5e4ffcf370251275a5be173eaf9c9adf91ef1698716e5e3f` |
| JoyStick Sound | KlickQuik | https://freesound.org/people/KlickQuik/sounds/761550/ | https://cdn.freesound.org/previews/761/761550_15559134-hq.mp3 | `7e3ebb9a2bc645783d27e672f9189fbd64d704ea98c23ce8841215ee7c1a11a8` |

MP3 source details: button mono 48 kHz, decoded content duration 1.035375 s (container 1.08 s); joystick mono 44.1 kHz, decoded content duration 6.674292 s (container 6.713469 s). Extraction was performed by decoding via FFmpeg to mono 44,100 Hz float PCM, selecting the source intervals below by nearest sample, scaling only the amplitude to the listed peak, applying a 6ms linear tail fade (and 1ms leading fade on release/detent; zero leading fade on the first press to preserve its original onset), quantizing to signed PCM16 and writing WAV. No pitch, timbre, timing, dynamics or synthesized layer was added.

| Local file | Source interval (decoded seconds) | Duration | Peak dBFS | SHA-256 |
|---|---:|---:|---:|---|
| button-press.wav | 0.000–0.085 | 85.011ms | -6.94 | `a9b93bf34fa7365425ad4914ffe2e37f7fc5a1124b268e614301aa8513415fb3` |
| button-release.wav | 0.853–0.940 | 87.007ms | -14.89 | `05b381c4eea439a6ba54c08ea78b4d8efcbd5d65a75ceabf44bba5cbad87f9dc` |
| joystick-detent.wav | 3.499–3.650 | 150.998ms | -10.46 | `5f66ae19cd44726384600f84f0d682a56892b584b4e12eddac9f50801b20b3fd` |

The button source contains two isolated transient groups, first at the beginning and second around 0.865s, consistent with the advertised two-stage press recording. The selected joystick event is a single grouped detent around 3.51–3.58s separated by quiet intervals from the neighboring events. Relative sound strength is kept: button down is louder than up, and joystick is intermediate.
