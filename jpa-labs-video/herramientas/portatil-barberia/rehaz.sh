set -e
cd /tmp/claude-0/s/882319485956/scratchpad/portatil
PY=../ve/bin/python
$PY final.py fin v 0 150 & a=$!; $PY final.py fin v 150 331 & b=$!; wait $a; wait $b
bash sal.sh
md5sum es.mp4 es_v1.mp4 de.mp4 de_v1.mp4; echo FIN
