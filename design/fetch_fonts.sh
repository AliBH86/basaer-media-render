#!/usr/bin/env bash
# Design lab fonts: all SIL Open Font License, from the Google Fonts repository. Fetched at render time (not committed).
set -euo pipefail
D="$(dirname "$0")/fonts"; mkdir -p "$D"
B=https://raw.githubusercontent.com/google/fonts/main/ofl
get() { curl -sSfL --retry 3 -o "$D/$2" "$B/$1"; }
get amiri/Amiri-Regular.ttf Amiri-Regular.ttf
get amiri/Amiri-Bold.ttf Amiri-Bold.ttf
get arefruqaa/ArefRuqaa-Regular.ttf ArefRuqaa-Regular.ttf
get "reemkufi/ReemKufi%5Bwght%5D.ttf" ReemKufi.ttf
get "notokufiarabic/NotoKufiArabic%5Bwght%5D.ttf" NotoKufiArabic.ttf
get ibmplexsansarabic/IBMPlexSansArabic-Regular.ttf IBMPlexSansArabic-Regular.ttf
get ibmplexsansarabic/IBMPlexSansArabic-Medium.ttf IBMPlexSansArabic-Medium.ttf
get "newsreader/Newsreader%5Bopsz,wght%5D.ttf" Newsreader.ttf
get "newsreader/Newsreader-Italic%5Bopsz,wght%5D.ttf" Newsreader-Italic.ttf
get "cormorantgaramond/CormorantGaramond%5Bwght%5D.ttf" CormorantGaramond.ttf
get "cormorantgaramond/CormorantGaramond-Italic%5Bwght%5D.ttf" CormorantGaramond-Italic.ttf
get "inter/Inter%5Bopsz,wght%5D.ttf" Inter.ttf
get scheherazadenew/ScheherazadeNew-Regular.ttf ScheherazadeNew-Regular.ttf
get scheherazadenew/ScheherazadeNew-Bold.ttf ScheherazadeNew-Bold.ttf
ls -la "$D"
