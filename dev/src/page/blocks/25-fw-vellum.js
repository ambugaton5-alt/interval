
/* Interval · vellum filters: the shadow a lifted sheet throws, by day and by lamplight */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const make = () => {
    if (document.getElementById('fw-vellum-defs')) return;
    const s = document.createElementNS(NS, 'svg');
    s.id = 'fw-vellum-defs'; s.setAttribute('width', '0'); s.setAttribute('height', '0'); s.setAttribute('aria-hidden', 'true');
    s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    const f = (id, far, near, col) => `<filter id="${id}" x="-6%" y="-12%" width="112%" height="132%" color-interpolation-filters="sRGB">
      <feComponentTransfer in="SourceAlpha" result="solid"><feFuncA type="linear" slope="40"/></feComponentTransfer>
      <feGaussianBlur in="solid" stdDeviation="2.6" result="b1"/><feOffset in="b1" dx="1.1" dy="2.6" result="o1"/>
      <feFlood flood-color="${col}" flood-opacity="${far}"/><feComposite in2="o1" operator="in" result="s1a"/><feComposite in="s1a" in2="solid" operator="out" result="s1"/>
      <feGaussianBlur in="solid" stdDeviation="0.7" result="b2"/><feOffset in="b2" dx="0.2" dy="0.7" result="o2"/>
      <feFlood flood-color="${col}" flood-opacity="${near}"/><feComposite in2="o2" operator="in" result="s2a"/><feComposite in="s2a" in2="solid" operator="out" result="s2"/>
      <feMerge><feMergeNode in="s1"/><feMergeNode in="s2"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
    s.innerHTML = '<defs>' + f('fw-vellum-day', 0.34, 0.26, '#3b2c1a') + f('fw-vellum-night', 0.62, 0.5, '#000') + '</defs>';
    document.body.appendChild(s);
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', make) : make();
})();
