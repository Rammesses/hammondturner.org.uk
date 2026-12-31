'use strict';

// Loads the site's own views and stylesheets into specs. karma.conf.js
// serves app/views and app/styles, without including them, under /base/.
window.fixtures = (function () {

  function read(path) {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/base/' + path, false); // synchronous: the files are local
    xhr.send();
    if (xhr.status !== 200) {
      throw new Error('Could not load ' + path + ' (HTTP ' + xhr.status + ')');
    }
    return xhr.responseText;
  }

  return {
    // The markup of app/views/<name>.html
    view: function (name) {
      return read('app/views/' + name + '.html');
    },

    // Renders html in an iframe of the given width, styled by the given
    // app/styles stylesheets (plus any extra css), so that their media
    // queries apply at that width. Returns the iframe; remove it after use.
    styledFrame: function (width, stylesheets, html, css) {
      var iframe = document.createElement('iframe');
      iframe.style.cssText = 'position:absolute;left:-10000px;top:0;border:0;height:800px;width:' + width + 'px';
      document.body.appendChild(iframe);

      var styles = stylesheets.map(function (name) {
        return '<style>' + read('app/styles/' + name) + '</style>';
      }).join('');
      var doc = iframe.contentDocument;
      doc.open();
      doc.write('<!doctype html><html><head>' + styles + '<style>' + (css || '') + '</style></head>' +
        '<body style="margin:0">' + html + '</body></html>');
      doc.close();
      return iframe;
    }
  };
})();
