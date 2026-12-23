'use strict';

/**
 * @ngdoc directive
 * @name hammondTurnerorgukApp.directive:timelineDetails
 * @description
 * Expandable timeline cards. Clicking a card's badge (a button whose
 * aria-controls names the card's hidden `.timeline-detail`) opens that card
 * and closes any other: the card gets `timeline-expanded`, which
 * timeline.css uses to widen it across both sides and unfurl its detail.
 * Clicking the badge again closes it, as does scrolling well past it (see
 * onScroll); it doesn't reopen when scrolled back. timelineOverlap is told to follow the animation, so the
 * cards below are pushed down (and pulled back up).
 *
 *   <ul class="timeline" timeline-overlap timeline-details>
 *     <li>
 *       <button class="timeline-badge" aria-expanded="false"
 *               aria-controls="detail-1">…</button>
 *       <div class="timeline-panel">
 *         …
 *         <div class="timeline-detail" id="detail-1">…</div>
 *       </div>
 *     </li>
 */
angular.module('hammondTurnerorgukApp')
  .directive('timelineDetails', ['$window', '$timeout', function ($window, $timeout) {
    var ANIMATION_MS = 400;
    var LABEL_SHOW = 'Show details', LABEL_HIDE = 'Hide details';

    return {
      restrict: 'A',
      link: function (scope, element) {
        var ul = element[0];

        function badges() {
          return Array.prototype.filter.call(
            ul.querySelectorAll('.timeline-badge[aria-controls]'),
            function (b) { return b.parentNode.parentNode === ul; });
        }

        function setOpen(badge, open) {
          angular.element(badge.parentNode).toggleClass('timeline-expanded', open);
          badge.setAttribute('aria-expanded', open ? 'true' : 'false');
          badge.setAttribute('title', open ? LABEL_HIDE : LABEL_SHOW);
        }

        badges().forEach(function (b) { setOpen(b, false); });

        // The area the timeline scrolls in: the nearest ancestor that
        // scrolls (the About page pane on wide screens), else the window
        function scroller() {
          for (var p = ul.parentElement; p && p !== $window.document.body; p = p.parentElement) {
            var oy = $window.getComputedStyle(p).overflowY;
            if ((oy === 'auto' || oy === 'scroll') && p.scrollHeight > p.clientHeight) {
              return p;
            }
          }
          return null;
        }

        function visibleArea(container) {
          if (container) { return container.getBoundingClientRect(); }
          return { top: 0, bottom: $window.innerHeight };
        }

        // Scroll just enough to show the whole card, but never past its top.
        // Returns the element scrolled (null for the window), or false.
        function reveal(li) {
          var container = scroller();
          var area = visibleArea(container);
          var r = li.getBoundingClientRect();
          var delta = 0;
          if (r.top < area.top) {
            delta = r.top - area.top;
          } else if (r.bottom > area.bottom) {
            delta = Math.min(r.bottom - area.bottom, r.top - area.top);
          }
          if (!delta) { return false; }
          var target = container || $window;
          if (target.scrollBy) {
            target.scrollBy({ top: delta, behavior: 'smooth' });
          } else if (container) {
            container.scrollTop += delta;
          }
          return container;
        }

        // While a card opens or closes, and while we scroll it into view,
        // scrolling doesn't close it: opening can push a card's badge out
        // of view until the reveal brings it back
        var busy = false, settle, revealing, stopWaiting = angular.noop;
        function done() {
          stopWaiting();
          stopWaiting = angular.noop;
          $timeout.cancel(settle);
          busy = false;
        }

        // Open `badge`'s card (closing any other), or close every card
        function show(badge) {
          badges().forEach(function (b) { setOpen(b, b === badge); });

          // Animate the cards' margins only while a card opens or closes,
          // so the first layout on page load doesn't slide into place
          done();
          busy = true;
          element.addClass('timeline-animating');
          element.triggerHandler('timelineRelayout');
          $timeout.cancel(settle);
          $timeout.cancel(revealing);
          revealing = $timeout(function () {
            element.removeClass('timeline-animating');
            var scrolled = badge ? reveal(badge.parentNode) : false;
            if (scrolled === false) { done(); return; }
            // Done when the smooth scroll ends (or after a second, where
            // browsers have no scrollend event)
            var target = scrolled || $window.document;
            target.addEventListener('scrollend', done);
            stopWaiting = function () { target.removeEventListener('scrollend', done); };
            settle = $timeout(done, 1000, false);
          }, ANIMATION_MS, false);
        }

        function onClick(e) {
          var badge = e.target.closest ? e.target.closest('.timeline-badge[aria-controls]') : null;
          if (!badge || badge.parentNode.parentNode !== ul) { return; }
          show(badge.getAttribute('aria-expanded') === 'true' ? null : badge);
        }

        // Close the open card once the reader has scrolled well past it
        // (in the scrolling pane, or the window): the bottom of the NEXT
        // card has gone above the top edge, or the top of the PREVIOUS card
        // has gone below the bottom edge. An open card can be taller than
        // the area, so the card itself (or its badge) leaving isn't enough.
        // With no next or previous card, the open card's own edge counts.
        // It stays closed when scrolled back into view.
        function onScroll() {
          if (busy) { return; }
          var open = badges().filter(function (b) {
            return b.getAttribute('aria-expanded') === 'true';
          })[0];
          if (!open) { return; }
          var li = open.parentNode;
          var next = li.nextElementSibling || li;
          var previous = li.previousElementSibling || li;
          var area = visibleArea(scroller());
          if (next.getBoundingClientRect().bottom < area.top ||
              previous.getBoundingClientRect().top > area.bottom) {
            show(null);
          }
        }

        ul.addEventListener('click', onClick);
        // (scroll events don't bubble: capture them from any scroller)
        $window.document.addEventListener('scroll', onScroll, true);
        scope.$on('$destroy', function () {
          ul.removeEventListener('click', onClick);
          $window.document.removeEventListener('scroll', onScroll, true);
          stopWaiting();
          $timeout.cancel(settle);
          $timeout.cancel(revealing);
        });
      }
    };
  }]);
