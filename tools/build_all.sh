#!/bin/sh
# every generated page of the home, in the right order, from the site root
set -e
python3 tools/one_button.py .
for m in home lab fr; do python3 tools/mk_home.py . $m; done
python3 tools/mk_km.py . | tail -2
python3 tools/mk_zh.py .
python3 tools/mk_film.py .    # the Fully Booked film and its subtitles, after the Chinese page is written
python3 tools/mk_launch.py .
python3 tools/mk_offers.py .   # Fully On and Fully Back pages copy the head and footer of the Fully Booked pages
python3 tools/mk_appdemo.py .  # app demo videos, last: the homes are rewritten above
python3 tools/mk_features.py . # function cards of the Fully Booked pages, before "What is included"
python3 tools/mk_barber.py .   # Fully Booked Barber: same head and footer, reads tools/launch.json
python3 tools/mk_phone3d.py .  # the 3D phones, always last: adds its scenes to the pages written above
python3 tools/mk_sound.py .    # the two sound buttons of the homes, written in the page so that nothing jumps
