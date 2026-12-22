'use strict';

/**
 * @ngdoc directive
 * @name hammondTurnerorgukApp.directive:timelineOverlap
 * @description
 * Tightens a two-sided timeline: each card's top overlaps the bottom
 * `overlap` fraction (default 0.3) of the card before it, on the opposite
 * side. A card never comes closer than `gap` pixels to the card above it on
 * its own side. Only applies while the cards alternate sides (from
 * `minWidth`, default 768px, matching timeline.css); below that the
 * timeline is single-sided and keeps its normal spacing.
 *
 *   <ul class="timeline" timeline-overlap="0.3">
 */
angular.module('hammondTurnerorgukApp')
  .directive('timelineOverlap', ['$window', '$timeout', function ($window, $timeout) {
    var GAP = 20;

    // Pure layout maths: card heights in, margin-top for each card out.
    function margins(heights, overlap, gap) {
      var tops = [], result = [];
      heights.forEach(function (h, i) {
        var top = 0;
        if (i > 0) {
          top = tops[i - 1] + heights[i - 1] * (1 - overlap);
        }
        if (i > 1) {
          top = Math.max(top, tops[i - 2] + heights[i - 2] + gap);
        }
        tops.push(top);
        result.push(i === 0 ? 0 : top - (tops[i - 1] + heights[i - 1]));
      });
      return result;
    }

    return {
      restrict: 'A',
      link: function (scope, element, attrs) {
        var overlap = parseFloat(attrs.timelineOverlap) || 0.3;
        var minWidth = parseInt(attrs.timelineOverlapMinWidth, 10);
        if (isNaN(minWidth)) { minWidth = 768; }
        var ul = element[0];

        function layout() {
          var items = Array.prototype.filter.call(ul.children, function (el) {
            return el.tagName === 'LI';
          });
          var active = $window.innerWidth >= minWidth;
          element.toggleClass('timeline-overlap', active);
          items.forEach(function (li) { li.style.marginTop = ''; });
          if (!active) { return; }
          var heights = items.map(function (li) { return li.offsetHeight; });
          margins(heights, overlap, GAP).forEach(function (m, i) {
            items[i].style.marginTop = m ? m + 'px' : '';
          });
        }

        var pending;
        function schedule() {
          $timeout.cancel(pending);
          pending = $timeout(layout, 50, false);
        }

        schedule();
        if ($window.document.fonts && $window.document.fonts.ready) {
          $window.document.fonts.ready.then(schedule);
        }
        angular.element($window).on('resize', schedule);
        scope.$on('$destroy', function () {
          angular.element($window).off('resize', schedule);
          $timeout.cancel(pending);
        });
      }
    };
  }]);
