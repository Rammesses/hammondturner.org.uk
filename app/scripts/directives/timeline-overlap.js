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
 * An expanded card (`li.timeline-expanded`, see timelineDetails) spans
 * both sides, so it overlaps nothing: it starts `gap` pixels below every
 * card before it, and every card after it starts `gap` pixels below it.
 * Trigger `timelineRelayout` on the element to follow a card as it
 * animates open or closed.
 *
 *   <ul class="timeline" timeline-overlap="0.3">
 */
angular.module('hammondTurnerorgukApp')
  .directive('timelineOverlap', ['$window', '$timeout', function ($window, $timeout) {
    var GAP = 20;

    var ANIMATION_MS = 400; // a little longer than timeline.css's 0.3s

    // Pure layout maths: card heights (and which cards span both sides) in,
    // margin-top for each card out.
    function margins(heights, overlap, gap, full) {
      var tops = [], result = [];
      var lowest = 0;       // bottom of the lowest card so far
      var fullBottom = -Infinity; // bottom of the lowest full-width card
      heights.forEach(function (h, i) {
        var top = 0;
        if (i > 0 && full[i]) {
          top = lowest + gap;
        } else if (i > 0) {
          top = tops[i - 1] + heights[i - 1] * (1 - overlap);
          if (i > 1) {
            top = Math.max(top, tops[i - 2] + heights[i - 2] + gap);
          }
          top = Math.max(top, fullBottom + gap);
        }
        tops.push(top);
        lowest = Math.max(lowest, top + h);
        if (full[i]) { fullBottom = top + h; }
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
          if (!active) {
            items.forEach(function (li) { li.style.marginTop = ''; });
            return;
          }
          // (heights don't depend on the margins, so measure as they are:
          // clearing them first would restart their transitions)
          var heights = items.map(function (li) { return li.offsetHeight; });
          var full = items.map(function (li) {
            return angular.element(li).hasClass('timeline-expanded');
          });
          margins(heights, overlap, GAP, full).forEach(function (m, i) {
            items[i].style.marginTop = m ? m + 'px' : '';
          });
        }

        var pending;
        function schedule() {
          $timeout.cancel(pending);
          pending = $timeout(layout, 50, false);
        }

        // Re-run the layout every frame while a card opens or closes
        var frame, until = 0;
        function follow() {
          layout();
          frame = Date.now() < until ? $window.requestAnimationFrame(follow) : null;
        }
        function relayout() {
          until = Date.now() + ANIMATION_MS;
          if (!frame) { follow(); }
        }
        element.on('timelineRelayout', relayout);

        schedule();
        if ($window.document.fonts && $window.document.fonts.ready) {
          $window.document.fonts.ready.then(schedule);
        }
        angular.element($window).on('resize', schedule);
        scope.$on('$destroy', function () {
          angular.element($window).off('resize', schedule);
          $timeout.cancel(pending);
          if (frame) { $window.cancelAnimationFrame(frame); }
        });
      }
    };
  }]);
