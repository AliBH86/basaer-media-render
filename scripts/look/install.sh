#!/usr/bin/env bash
# New look: the libraries it needs on a GitHub runner.
set -eu; sudo apt-get update -y > /dev/null
sudo apt-get install -y libcairo2-dev pkg-config python3-venv > /dev/null
python3 -m venv /tmp/look && /tmp/look/bin/pip install --quiet numpy opencv-python-headless pillow pycairo faster-whisper
/tmp/look/bin/pip install --quiet torch torchaudio --index-url https://download.pytorch.org/whl/cpu
/tmp/look/bin/pip install --quiet git+https://github.com/MahmoudAshraf97/ctc-forced-aligner.git
