export const Platform = { isDesktop: false, isMobile: true };
let language = 'en';
export const getLanguage = () => language;
export const setTestLanguage = value => { language = value; };
export const setIcon = (element, icon) => { element.icon = icon; };
export class MockElement {
  constructor(tag = 'div', opts = {}, parent = null) {
    this.ownerDocument = parent?.ownerDocument; this.tag = tag; this.opts = opts; this.parent = parent; this.children = [];
    this.textContent = opts.text ?? ''; this.listeners = new Map(); this.className = opts.cls ?? '';
    this.attrs = { ...opts.attr }; this.isConnected = true; this.hidden = false;
  }
  createEl(tag, opts) { const el = new MockElement(tag, opts, this); this.children.push(el); return el; }
  createSvg(tag, opts) { return this.createEl(tag, opts); }
  createDiv(opts) { return this.createEl('div', opts); }
  createSpan(opts) { return this.createEl('span', opts); }
  addEventListener(type, callback) { const list = this.listeners.get(type) ?? []; list.push(callback); this.listeners.set(type, list); }
  fire(type, values = {}) {
    const event = { ...values, stopped: false, prevented: false, stopPropagation() { this.stopped = true; }, preventDefault() { this.prevented = true; } };
    for (const callback of this.listeners.get(type) ?? []) callback(event);
    if (!event.stopped && this.parent) this.parent.fire(type, event);
    return event;
  }
  addClass(cls) { if (!this.hasClass(cls)) this.className += ` ${cls}`; }
  removeClass(cls) { this.className = this.className.replace(cls, ''); }
  hasClass(cls) { return this.className.split(' ').includes(cls); }
  toggleClass(cls, value) { if (value) this.addClass(cls); else this.removeClass(cls); }
  setAttribute(name, value) { this.attrs[name] = value; }
  getAttribute(name) { return this.attrs[name] ?? null; }
  removeAttribute(name) { delete this.attrs[name]; }
  setAttr(name, value) { this.setAttribute(name, value); }
  focus() { this.focused = true; }
  select() { this.selected = true; }
  remove() { this.removed = true; }
  empty() { this.children = []; }
  querySelector(selector) {
    const matches = element => selector.startsWith('.') && element.hasClass(selector.slice(1));
    for (const child of this.children) {
      if (matches(child)) return child;
      const nested = child.querySelector(selector);
      if (nested) return nested;
    }
    return null;
  }
  querySelectorAll() { return []; }
  scrollIntoView() {}
}
export class MenuItem {
  constructor() { this.titleEl = new MockElement(); this.dom = new MockElement(); }
  setTitle(title) { this.title = title; this.titleEl.textContent = title; return this; }
  setIcon() { return this; }
  setSection(section) { this.section = section; return this; }
  setChecked() { return this; }
  setDisabled() { return this; }
  onClick(callback) { this.callback = callback; return this; }
  setSubmenu() { this.submenu = new Menu(); return this.submenu; }
}
export class Menu {
  static last;
  items = [];
  constructor() { Menu.last = this; }
  addItem(callback) { const item = new MenuItem(); callback(item); this.items.push(item); return this; }
  addSeparator() { this.items.push({ separator: true }); return this; }
  addSections() { return this; }
  setUseNativeMenu(value) { this.native = value; return this; }
  setNoIcon() { return this; }
  showAtMouseEvent(event) { Menu.last = this; this.shown = event; }
}
export class TAbstractFile {}
export class TFolder extends TAbstractFile {
  children = [];
  constructor(path = '') { super(); this.path = path; this.name = path.split('/').at(-1) ?? ''; }
  isRoot() { return this.path === '' || this.path === '/'; }
}
export class TFile extends TAbstractFile {
  constructor(path) { super(); this.path = path; this.name = path.split('/').at(-1); this.basename = this.name.replace(/\.md$/, ''); this.extension = 'md'; }
}
export class App {}
export class ItemView {}
export class WorkspaceLeaf {}
export class Plugin {}
export class PluginSettingTab {}
export class FuzzySuggestModal { setPlaceholder() {} }
export class CapacitorAdapter {}
export class FileSystemAdapter {}
export class Notice { static messages = []; constructor(message) { Notice.messages.push(message); } }
export class Modal {
  contentEl = new MockElement();
  constructor(app) { this.app = app; }
  setTitle() {}
  open() { Modal.last = this; this.opened = true; this.onOpen(); }
  close() { this.closed = true; this.onClose(); }
}
export class Setting {
  constructor(container) { this.container = container; }
  addButton(callback) {
    const buttonEl = this.container.createEl('button');
    const button = { buttonEl, setButtonText() { return this; }, setCta() { return this; }, onClick(fn) { buttonEl.addEventListener('click', fn); return this; } };
    callback(button); return this;
  }
}
