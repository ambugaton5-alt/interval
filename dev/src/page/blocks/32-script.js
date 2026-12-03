/* iv-views v1: phones on their side show at least 12 frets */
window.ivLand=function(R,frets){try{if(!R||!matchMedia("(orientation: landscape) and (max-height: 520px)").matches)return R;
var lo=Math.max(0,R.from|0),hi=Math.min(frets||24,R.to);if(hi-lo>=12)return R;var c=(lo+hi)/2,from=Math.max(0,Math.round(c-6)),to=Math.min(frets||24,from+12);
from=Math.max(0,to-12);var o={};for(var k in R)if(k!=="center")o[k]=R[k];o.from=from;o.to=to;return o}catch(e){return R}};
