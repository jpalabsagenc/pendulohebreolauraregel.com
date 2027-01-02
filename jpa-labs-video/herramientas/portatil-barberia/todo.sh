cd /tmp/claude-0/s/882319485956/scratchpad/portatil
for r in "222,262,1" "262,298,1" "298,330,1" "0,112,4" "112,222,4" "330,449,4" "449,450,1"; do
 ../web3/bl/bin/python esc.py "{\"r\":[$r],\"w\":810,\"s\":13,\"o\":\"$PWD/fin\"}" 2>&1 | grep -E "Error|Trace|FR "; done; echo TODO
