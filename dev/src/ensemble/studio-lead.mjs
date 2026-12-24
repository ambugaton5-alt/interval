// Written by dev/ensemble/judge/leadlevel.mjs: how loud a solo stands against its band and the tone that keeps it within the range of lead voices on records.
// Used only for finished tracks on a PC that has the studio recordings.
export const LEAD = {
  shuffle: {"gain":2.3,"eq":[["pk",180,0.8,1.4],["pk",360,0.9,0.5],["pk",720,0.9,0.9],["pk",2900,0.9,-9]]},
  funk: {"gain":-1.7,"eq":[["pk",180,0.8,0.7],["pk",2900,0.9,-4.2]]},
  slowblues: {"gain":-5.2,"eq":[["pk",180,0.8,5]]},
  rock: {"gain":3.3,"eq":[]},
  grunge: {"gain":4.4,"eq":[["pk",2900,0.9,-2.8]]},
  soul68: {"gain":7,"eq":[["pk",2900,0.9,-4.2]]},
  neosoul: {"gain":5.8,"eq":[["pk",360,0.9,-0.5]]},
  swing: {"gain":3.1,"eq":[["pk",360,0.9,1.7],["pk",720,0.9,4.1],["pk",1450,0.9,-0.9],["pk",2900,0.9,-0.5]]},
  gallop: {"gain":-0.2,"eq":[["pk",2900,0.9,-1.6]]},
  lowriff: {"gain":3.6,"eq":[["pk",2900,0.9,-7.3]]},
};
