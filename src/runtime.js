/* VERSA · motor de telas (renderiza o modelo de telas e mantém os dados no aparelho) */
(function () {
  'use strict';

  var STORE_KEY = 'versa:v1';
  var TRANSIENT = ['typing', 'edit', 'exAberto', 'treinoSalvoMsg', 'sub', 'tab', 'draft', 'cicloEditando', 'cicloMes', 'agSel', 'agMes', 'lembAviso', 'lembForm', 'evolForm', 'fotos', 'fotoAberta', 'privConfirma', 'privMsg'];

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (patch) {
    if (!this.__prev) this.__prev = this.state;
    var p = typeof patch === 'function' ? patch(this.state) : patch;
    this.state = Object.assign({}, this.state, p);
    schedule(this);
  };
  window.DCLogic = DCLogic;

  var pending = false;
  function schedule(comp) {
    if (pending) return;
    pending = true;
    Promise.resolve().then(function () {
      pending = false;
      var prev = comp.__prev || comp.state;
      comp.__prev = null;
      render(comp);
      if (comp.componentDidUpdate) comp.componentDidUpdate(comp.props, prev);
      save(comp.state);
    });
  }

  /* ---------- dados no aparelho ---------- */
  function dayKey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function weekKey(d) {
    var m = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
    return dayKey(m);
  }
  function save(state, bump) {
    if (window.versaApagando) return;
    try {
      var o = {}, prevTs = 0;
      try { prevTs = (JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}).__ts || 0; } catch (e2) {}
      Object.keys(state).forEach(function (k) { if (TRANSIENT.indexOf(k) < 0) o[k] = state[k]; });
      if (o.msgs && o.msgs.length > 120) o.msgs = o.msgs.slice(-120);
      var now = new Date();
      o.__dia = dayKey(now); o.__semana = weekKey(now); o.__ts = bump === false ? prevTs : Date.now();
      localStorage.setItem(STORE_KEY, JSON.stringify(o));
      if (bump !== false && window.versaOnSave) window.versaOnSave(o);
    } catch (e) { /* armazenamento cheio ou bloqueado */ }
  }
  function load(initial) {
    var raw;
    try { raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { raw = null; }
    if (!raw) return initial;
    var now = new Date();
    var st = Object.assign({}, initial, raw);
    TRANSIENT.forEach(function (k) { st[k] = initial[k]; });
    st.d = initial.d; st.semSel = initial.semSel;
    if (raw.__dia !== dayKey(now)) {
      // novo dia: humor, encerramento e gratidão recomeçam
      st.mood = null; st.closed = false; st.gratidao = ''; st.ciAgenda = null;
    }
    if (raw.__semana !== weekKey(now)) {
      // nova semana: mantém o que ela escreveu, zera as marcações
      var undone = function (a) { return (a || []).map(function (x) { return Object.assign({}, x, { done: false }); }); };
      st.days = (st.days || initial.days).map(function (d) {
        return Object.assign({}, d, { tasks: undone(d.tasks), prios: undone(d.prios), rits: undone(d.rits), agua: 0 });
      });
      st.exDone = {};
    }
    delete st.__dia; delete st.__semana; delete st.__ts;
    return st;
  }
  window.versaLoad = load;
  window.versaStoreKey = STORE_KEY;
  window.versaReset = function () { try { localStorage.removeItem(STORE_KEY); } catch (e) {} location.reload(); };

  /* ---------- modelo de telas ---------- */
  var handlers = {}, hid = 0, refs = [];
  var RX = /\{\{\s*([^}]+?)\s*\}\}/g;

  function lookup(scope, path) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return +path;
    var parts = path.split('.'), v = scope[parts[0]];
    for (var i = 1; i < parts.length; i++) v = v == null ? undefined : v[parts[i]];
    return v;
  }
  function single(str) {
    var m = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/.exec(str);
    return m ? m[1] : null;
  }
  function interp(str, scope) {
    return str.replace(RX, function (_, p) { var v = lookup(scope, p); return v == null ? '' : String(v); });
  }
  function reg(fn) { var id = 'h' + (hid++); handlers[id] = fn; return id; }

  function renderInto(tplParent, scope, out) {
    var kids = tplParent.childNodes;
    for (var i = 0; i < kids.length; i++) {
      var n = kids[i];
      if (n.nodeType === 3) { out.appendChild(document.createTextNode(n.data.indexOf('{{') >= 0 ? interp(n.data, scope) : n.data)); continue; }
      if (n.nodeType !== 1) continue;
      var tag = n.localName;
      if (tag === 'sc-if') {
        if (lookup(scope, single(n.getAttribute('value')))) renderInto(n, scope, out);
        continue;
      }
      if (tag === 'sc-for') {
        var list = lookup(scope, single(n.getAttribute('list'))) || [];
        var as = n.getAttribute('as');
        for (var j = 0; j < list.length; j++) {
          var s2 = Object.create(scope); s2[as] = list[j];
          renderInto(n, s2, out);
        }
        continue;
      }
      var el = document.createElementNS(n.namespaceURI, n.localName);
      var attrs = n.attributes, val;
      for (var a = 0; a < attrs.length; a++) {
        var name = attrs[a].name, raw = attrs[a].value;
        if (name.indexOf('hint-') === 0) continue;
        if (name.indexOf('on') === 0 && single(raw)) {
          var fn = lookup(scope, single(raw));
          if (typeof fn === 'function') el.setAttribute('data-on-' + name.slice(2).toLowerCase(), reg(fn));
          continue;
        }
        if (name === 'ref') {
          var rf = lookup(scope, single(raw));
          if (typeof rf === 'function') { var rid = reg(rf); el.setAttribute('data-ref', rid); refs.push(rid); }
          continue;
        }
        var sp = single(raw);
        if (sp !== null) {
          val = lookup(scope, sp);
          if (name === 'value' && (tag === 'input' || tag === 'textarea')) {
            el.__value = val == null ? '' : String(val);
            if (tag === 'input') el.setAttribute('value', el.__value);
            continue;
          }
          if (typeof val === 'boolean' && name.indexOf('aria-') !== 0) { if (val) el.setAttribute(name, ''); continue; }
          if (val == null) continue;
          el.setAttribute(name, String(val));
        } else {
          el.setAttribute(name, raw.indexOf('{{') >= 0 ? interp(raw, scope) : raw);
        }
      }
      if (tag === 'textarea' || tag === 'input') {
        if (el.__value !== undefined) el.value = el.__value;
      }
      renderInto(n.content || n, scope, el);
      if (tag === 'textarea' && el.__value !== undefined) { el.textContent = ''; el.value = el.__value; }
      out.appendChild(el);
    }
  }

  function morph(a, b) {
    if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; }
    var i, at;
    for (i = a.attributes.length - 1; i >= 0; i--) { at = a.attributes[i]; if (!b.hasAttribute(at.name)) a.removeAttribute(at.name); }
    for (i = 0; i < b.attributes.length; i++) { at = b.attributes[i]; if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value); }
    if (b.__value !== undefined) { a.__value = b.__value; if (a.value !== b.__value) a.value = b.__value; return; }
    morphChildren(a, b);
  }
  function morphChildren(a, b) {
    var bc = Array.prototype.slice.call(b.childNodes);
    for (var i = 0; i < bc.length; i++) {
      var ac = a.childNodes[i], n = bc[i];
      if (!ac) a.appendChild(n);
      else if (ac.nodeType === n.nodeType && ac.nodeName === n.nodeName) morph(ac, n);
      else a.replaceChild(n, ac);
    }
    while (a.childNodes.length > bc.length) a.removeChild(a.lastChild);
  }

  var tplRoot, mountEl;
  function render(comp) {
    handlers = {}; hid = 0; refs = [];
    var scope = comp.renderVals();
    var holder = document.createElement('div');
    renderInto(tplRoot, scope, holder);
    morphChildren(mountEl, holder);
    refs.forEach(function (id) {
      var el = mountEl.querySelector('[data-ref="' + id + '"]');
      if (el && handlers[id]) handlers[id](el);
    });
  }

  function delegate(type, attr) {
    mountEl.addEventListener(type, function (e) {
      var t = e.target.closest ? e.target.closest('[' + attr + ']') : null;
      if (!t || !mountEl.contains(t)) return;
      var fn = handlers[t.getAttribute(attr)];
      if (fn) fn(e);
    });
  }

  window.versaMount = function (Comp, tplEl, el) {
    tplRoot = tplEl.content; mountEl = el;
    var comp = new Comp({});
    comp.state = load(comp.state);
    delegate('click', 'data-on-click');
    delegate('input', 'data-on-change');
    delegate('keydown', 'data-on-keydown');
    render(comp);
    save(comp.state, false);
    window.versaApp = comp;
    return comp;
  };
})();
