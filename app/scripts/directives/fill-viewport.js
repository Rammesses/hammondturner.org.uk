'use strict';

/**
 * @ngdoc directive
 * @name hammondTurnerorgukApp.directive:fillViewport
 * @description
 * Gives the element a min-height that takes its bottom edge down to the
 * bottom of the window, less the height of the element matched by the
 * attribute's selector (the page footer), so the page fills the window
 * exactly. Content taller than that still grows the element. Only applies
 * from `fillViewportMinWidth` (default 992px, Bootstrap's lg breakpoint).
 *
 *   <div fill-viewport=".footer"></div>
 */
angular.module('hammondTurnerorgukApp')
  .directive('fillViewport', ['$window', '$timeout', function ($window, $timeout) {
    return {
      restrict: 'A',
      link: function (scope, element, attrs) {
        var minWidth = parseInt(attrs.fillViewportMinWidth, 10);
        if (isNaN(minWidth)) { minWidth = 992; }
        var el = element[0];
        var doc = $window.document;

        function layout() {
          el.style.minHeight = '';
          if ($window.innerWidth < minWidth) { return; }
          var footer = attrs.fillViewport ? doc.querySelector(attrs.fillViewport) : null;
          var top = el.getBoundingClientRect().top + ($window.pageYOffset || 0);
          var natural = el.offsetHeight;
          var height = $window.innerHeight - top - (footer ? footer.offsetHeight : 0);
          if (height <= natural) { return; }
          el.style.minHeight = height + 'px';
          // Trim anything offsetHeight missed (such as the footer's last
          // margin) that would still make the page scroll
          var overflow = doc.documentElement.scrollHeight - $window.innerHeight;
          if (overflow > 0) {
            el.style.minHeight = Math.max(natural, height - overflow) + 'px';
          }
        }

        var pending;
        function schedule() {
          $timeout.cancel(pending);
          pending = $timeout(layout, 50, false);
        }

        schedule();
        if (doc.fonts && doc.fonts.ready) {
          doc.fonts.ready.then(schedule);
        }
        angular.element($window).on('resize', schedule);
        scope.$on('$destroy', function () {
          angular.element($window).off('resize', schedule);
          $timeout.cancel(pending);
        });
      }
    };
  }]);
