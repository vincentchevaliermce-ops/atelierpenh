#!/bin/sh
# every generated page of the home, in the right order, from the site root
set -e
python3 tools/one_button.py .
for m in home lab fr; do python3 tools/mk_home.py . $m; done
python3 tools/mk_km.py . | tail -2
python3 tools/mk_launch.py .
python3 tools/mk_fully_on.py .   # Fully On pages copy the head and footer of the Fully Booked pages
