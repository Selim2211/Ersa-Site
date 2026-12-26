cd "$(dirname "$0")"; BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; PY="/c/Users/selim/AppData/Local/Programs/Python/Python312/python.exe"; export PYTHONIOENCODING=utf-8
q(){ for k in "$@"; do "$BL" -b --factory-startup -P oge.py -- $k all 84 40 "$PWD/t2" > t2/$k.log 2>&1; echo "$(date +%H:%M:%S) $k kare $(ls t2/$k-*.png | wc -l)"; wait $F 2>/dev/null; "$PY" film.py $k 2>&1 & F=$!; done; wait; }
q cvitamini kahve bebek omega frezya amir ayaz argan cserum elma gardenya hali jel kirec kolonya kremyuzey kuzey altin &
q propolis ellosyonu tul renkliler moringa kollajen d3k2 amira magnezyum papatya poyraz valens venus yagcozucu yuzjeli okyanus krizantem &
wait; echo HEPSI BITTI
