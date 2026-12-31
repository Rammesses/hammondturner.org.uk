/* jshint esnext: false, esversion: 11 */
'use strict';

// html-minifier 5 is an ES module whose minify() returns a promise, so it can
// only be loaded with import() and called from asynchronous tasks.
var htmlMinifier;

module.exports = function minifyHtml(html, options) {
  htmlMinifier = htmlMinifier || import('html-minifier');
  return htmlMinifier.then(function (module) {
    return module.minify(html, options);
  });
};
