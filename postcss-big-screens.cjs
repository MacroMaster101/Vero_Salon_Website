/**
 * Turns every px length into rem, so the whole site can grow as one on screens wider
 * than a PC: src/app/big-screens.css makes the root font size follow the window there.
 * Up to 1920px wide the root is 16px and nothing changes. Keep writing px in the CSS.
 * Left alone: @media and @container widths, @property and @font-face, url() and strings,
 * and the root font size itself.
 */
const SKIP = /url\([^)]*\)|"[^"]*"|'[^']*'|(-?(?:\d*\.)?\d+)px\b/g;
const done = Symbol('rem');

module.exports = () => ({
  postcssPlugin: 'big-screens',
  Declaration(decl) {
    if (decl[done] || !decl.value.includes('px')) return;
    decl[done] = true;
    const { parent } = decl;
    if (parent.type === 'atrule' && /^(property|font-face)$/i.test(parent.name)) return;
    if (decl.prop === 'font-size' && parent.selector === ':root') return;
    decl.value = decl.value.replace(SKIP, (all, n) => (n === undefined ? all : +n === 0 ? '0px' : `${+(n / 16).toFixed(6)}rem`));
  },
});
module.exports.postcss = true;
