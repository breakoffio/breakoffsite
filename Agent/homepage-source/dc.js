/* BreakOff homepage runtime: draws the page's templates and keeps them in step with state. */
(function () {
  var T = window.BOT || {}, C = window.BOC = window.BOC || {};
  var re = /\{\{\s*([^}]+?)\s*\}\}/g, one = /^\{\{\s*([^}]+?)\s*\}\}$/;
  function get(sc, p) { return p.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, sc); }
  function fill(s, sc) { return s.replace(re, function (_, p) { var v = get(sc, p); return v == null ? '' : v; }); }
  function build(src, ups, sc) {
    if (src.nodeType === 3) {
      var t = document.createTextNode(src.data);
      if (src.data.indexOf('{{') > -1) { var was; ups.push(function (s) { var v = fill(src.data, s); if (v !== was) t.data = was = v; }); }
      return t;
    }
    if (src.nodeType !== 1) return document.createComment('');
    var tag = src.localName;
    if (tag === 'sc-if' || tag === 'sc-for') return list(src, ups, tag === 'sc-for');
    if (tag === 'dc-import') return child(src, ups);
    var el = src.cloneNode(false);
    [].slice.call(src.attributes).forEach(function (a) {
      if (a.value.indexOf('{{') < 0) return;
      var n = a.name, m = one.exec(a.value.trim()), prev;
      el.removeAttribute(n);
      if (m && n === 'ref') { ups.push(function (s) { var f = get(s, m[1]); if (f && f !== prev) { prev = f; f(el); } }); return; }
      if (m && n.slice(0, 2) === 'on') { var cur; el.addEventListener(n.slice(2), function (e) { if (cur) cur(e); }); ups.push(function (s) { cur = get(s, m[1]); }); return; }
      ups.push(function (s) {
        var v = m ? get(s, m[1]) : fill(a.value, s);
        if (v === prev) return; prev = v;
        if (n === 'value') { if (String(el.value) !== String(v)) el.value = v; el.setAttribute('value', v); }
        else if (v == null || (v === false && n.slice(0, 5) !== 'aria-')) el.removeAttribute(n);
        else el.setAttribute(n, v === true && n.slice(0, 5) !== 'aria-' ? '' : v);
      });
    });
    [].forEach.call(src.childNodes, function (c) { el.appendChild(build(c, ups)); });
    return el;
  }
  function list(src, ups, many) {
    var frag = document.createDocumentFragment(), end = document.createComment(''), key = one.exec(src.getAttribute(many ? 'list' : 'value'))[1], as = src.getAttribute('as'), rows = [];
    frag.appendChild(end);
    ups.push(function (s) {
      var v = get(s, key), items = many ? (v || []) : (v ? [1] : []);
      while (rows.length > items.length) rows.pop().nodes.forEach(function (n) { n.remove(); });
      items.forEach(function (it, i) {
        if (!rows[i]) { var r = rows[i] = { ups: [], nodes: [] }; [].forEach.call(src.childNodes, function (c) { var n = build(c, r.ups); r.nodes.push(n); end.parentNode.insertBefore(n, end); }); }
        var sc = s; if (many) { sc = Object.create(s); sc[as] = it; }
        rows[i].ups.forEach(function (u) { u(sc); });
      });
    });
    return frag;
  }
  function child(src, ups) {
    var host = document.createElement('div'), name = src.getAttribute('name'), inst; host.style.display = 'contents'; host.className = 'dc-' + name;
    ups.push(function (s) {
      var p = {}; [].forEach.call(src.attributes, function (a) { if (a.name === 'name' || a.name === 'hint-size') return; var m = one.exec(a.value.trim()); p[a.name] = m ? get(s, m[1]) : a.value; });
      if (!inst) inst = mount(name, host, p);
      else { var ch = Object.keys(p).some(function (k) { return p[k] !== inst.props[k]; }); if (ch) { inst.props = p; inst._draw(); } }
    });
    return host;
  }
  window.DCLogic = function (p) { this.props = p || {}; this.state = {}; };
  window.DCLogic.prototype.setState = function (n) {
    if (typeof n === 'function') n = n(this.state, this.props);
    this.state = Object.assign({}, this.state, n);
    var me = this; if (!me._ups || me._q) return; me._q = 1; Promise.resolve().then(function () { me._q = 0; me._draw(); });
  };
  function mount(name, host, props) {
    var t = document.createElement('template'); t.innerHTML = T[name];
    var c = new C[name](props), ups = []; c.props = props;
    var nodes = [].map.call(t.content.childNodes, function (n) { return build(n, ups); });
    c._ups = ups; var up = false;
    c._draw = function () { var v = c.renderVals ? c.renderVals() : {}; ups.forEach(function (u) { u(v); }); if (up && c.componentDidUpdate) c.componentDidUpdate(); };
    var f = document.createDocumentFragment(); nodes.forEach(function (n) { f.appendChild(n); });
    c._draw(); host.replaceChildren(f);
    if (c.componentDidMount) c.componentDidMount(); up = true;
    return c;
  }
  window.BOMount = mount;
})();
