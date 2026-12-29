# New look: cut-paper scenes that match each phrase

Status: SWITCHED OFF (`data/look/switch.json`). Turn on only with the owner's yes.

1. The usual Reel or Short is made first, exactly as before.
2. `run.sh` then looks for `data/look/plans/<surah>_<from>-<to>[_w<start>-<end>].json`. No file = the usual design goes out.
3. `prepare.py` times every word from the sound and checks that the first and last words are really heard.
4. `check_plan.py` checks the scenes, `make.py` draws them, `check_film.py` checks the finished film.
5. Only if everything passes is the usual file replaced. Any failure keeps the usual one.

## Writing scenes
- Text comes from Quran.com only: `w` gives word numbers (0-based, whole ayah), and `en` must join up to the approved translation, word for word.
- Allah, prophets, angels, the unseen, the Last Day and punishment: landscape and light only, never a person or a figure.
- People are always ordinary people, faceless, and `about` says who they are. In prayer: men only, or women only, never side by side.
- No opening place within 6 parts, no opening colours within 5, no same place and colours within 10 (`check_plan.py --all`).
- Look at every scene before it is saved: `make.py <plan> <look_timeline.json> --stills 1,5,9 /tmp/x`.

## Before switching on
- The second Reel run in n8n starts 20 minutes after the first and takes its position from the first one's result. The new look makes a run longer, so that gap must be widened first, or the same part would be made twice.
