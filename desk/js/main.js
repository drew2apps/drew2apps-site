// Each idea is its own module: mount(root) builds the page. <html data-page="..."> says which one this is.
const PAGES = { table: './hub.js', saturn: './saturn.js', lens: './lens.js', wire: './wire.js', magic: './magic.js' };
const app = document.getElementById('app'), name = document.documentElement.dataset.page;

try {
  const page = await import(PAGES[name]);
  await document.fonts.load('40px "Bagel Fat One"').catch(() => {});
  app.innerHTML = '';
  page.default(app);
} catch (err) {
  // no WebGL, or a file failed to load: show the plain version of the page
  console.error(err);
  app.innerHTML = document.querySelector('noscript').textContent;
}
