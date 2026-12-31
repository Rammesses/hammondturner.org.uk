/* jshint esnext: false, esversion: 8 */
'use strict';

// Minifies HTML files with html-minifier 5. Replaces grunt-contrib-htmlmin,
// which only works with the synchronous API of the vulnerable html-minifier 4.

var minifyHtml = require('./lib/minify-html');

module.exports = function (grunt) {
  grunt.registerMultiTask('htmlmin', 'Minify HTML', function () {
    var done = this.async();
    var options = this.options();
    var files = this.files;

    (async function () {
      var count = 0;

      for (var file of files) {
        var src = file.src[0];
        if (!src) {
          grunt.log.warn('Source file not found for ' + file.dest);
          continue;
        }

        try {
          grunt.file.write(file.dest, await minifyHtml(grunt.file.read(src), options));
        } catch (err) {
          grunt.fail.warn('Minifying ' + src + ' failed: ' + err.message);
          return false;
        }
        count++;
      }

      grunt.log.ok('Minified ' + count + ' ' + grunt.util.pluralize(count, 'file/files'));
      return true;
    })().then(done, function (err) {
      grunt.fail.warn(err);
      done(false);
    });
  });
};
