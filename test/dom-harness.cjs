'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function openApp(root) {
  let document;
  class Element {
    constructor(tag, text = '') { this.tagName = tag.toUpperCase(); this._text = text; this.children = []; this.parentNode = null; this.attributes = {}; this.events = {}; this.style = {}; this.value = ''; this.checked = false; this.hidden = false; this.disabled = false; }
    get textContent() { return this._text + this.children.map(child => child.textContent).join(''); }
    set textContent(value) { this._text = String(value); this.replaceChildren(); }
    append(...nodes) { for (const node of nodes) { if (node.parentNode) node.remove(); node.parentNode = this; this.children.push(node); if (this.tagName === 'SELECT' && this.children.length === 1) this.value = node.value; } }
    replaceChildren(...nodes) { for (const child of this.children) child.parentNode = null; this.children = []; this.append(...nodes); }
    remove() { if (this.parentNode) this.parentNode.children.splice(this.parentNode.children.indexOf(this), 1); this.parentNode = null; }
    before(node) { const parent = this.parentNode; const index = parent.children.indexOf(this); node.remove(); node.parentNode = parent; parent.children.splice(index, 0, node); }
    after(node) { const parent = this.parentNode; const index = parent.children.indexOf(this); node.remove(); node.parentNode = parent; parent.children.splice(index + 1, 0, node); }
    closest(tag) { let node = this; while (node && node.tagName.toLowerCase() !== tag) node = node.parentNode; return node; }
    setAttribute(name, value) { this.attributes[name] = value; }
    addEventListener(name, callback) { (this.events[name] ||= []).push(callback); }
    async fire(name, event = {}) { for (const callback of this.events[name] || []) await callback({ target: this, ...event }); }
    click() { return this.fire('click'); }
  }
  const body = new Element('body');
  const all = () => { const result = []; const walk = node => { result.push(node); for (const child of node.children) walk(child); }; walk(body); return result; };
  document = {
    body, createElement: tag => new Element(tag), createTextNode: text => new Element('#text', text),
    getElementById: id => all().find(node => node.id === id) || null,
    querySelectorAll: selector => all().filter(node => {
      if (selector.startsWith('input[')) {
        const name = selector.match(/name="([^"]+)"/)?.[1];
        return node.tagName === 'INPUT' && (!name || node.name === name) && (!selector.includes(':checked') || node.checked);
      }
      return false;
    })
  };
  const template = fs.readFileSync(path.join(root, 'src/template.html'), 'utf8');
  for (const match of template.matchAll(/<([a-z]+)[^>]*\bid="([^"]+)"[^>]*>/g)) {
    const element = new Element(match[1]); element.id = match[2];
    if (element.id.endsWith('-file')) { const label = new Element('label'); label.append(element); body.append(label); } else body.append(element);
  }
  const context = { confirm: () => true, document, TextDecoder, Blob, URL, setTimeout, clearTimeout, console, globalThis: null };
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(root, 'src/core.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(root, 'src/app.js'), 'utf8'), context);
  const get = id => document.getElementById(id);
  const controls = name => all().filter(node => node.tagName === 'INPUT' && node.name === name);
  const input = async (side, text, name = side + '.csv') => {
    const bytes = Buffer.from(text);
    const element = get(side + '-file'); element.files = [{ name, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) }];
    await element.fire('change');
  };
  return { get, all, controls, input, context };
}
module.exports = { openApp };
