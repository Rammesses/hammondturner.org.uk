'use strict';

// grunt-usemin 3.1.1, its last release, was written for lodash 3, which has
// known vulnerabilities fixed only in lodash 4. package.json overrides its
// lodash to 4, which no longer has _.contains; usemin calls it for every block
// it replaces. Add it back to the copy of lodash that usemin loads. (usemin's
// other calls behave the same in lodash 4 for the arguments it passes.)

var path = require('path');

var useminDir = path.dirname(require.resolve('grunt-usemin/package.json'));
var lodash = require(require.resolve('lodash', { paths: [useminDir] }));

if (!lodash.contains) {
  lodash.contains = lodash.includes;
}
