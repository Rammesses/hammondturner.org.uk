'use strict';

/**
 * @ngdoc directive
 * @name hammondTurnerorgukApp.directive:scrollHints
 * @description
 * Scroll cues for a scrolling pane (the `.scroll-hints-body` child). Sets
 * state classes on the element for the rules in timeline.css:
 *
 *  - `can-scroll-up` / `can-scroll-down`: there is more above / below, so
 *    the matching `.scroll-hint-up` / `.scroll-hint-down` chevron shows.
 *    Clicking a chevron scrolls most of a pane's height that way.
 *  - `is-scrolling`: the pane scrolled in the last second.
 *  - `scrollbar-hover`: the pointer is over the pane's scrollbar gutter.
 *
 * The chevrons are centred on the scrolled content (the timeline's line),
 * not the pane, whose scrollbar gutter takes width from one side.
 *
 *   <div class="scroll-hints" scroll-hints>
 *     <button class="scroll-hint scroll-hint-up">…</button>
 *     <div class="scroll-hints-body">…</div>
 *     <button class="scroll-hint scroll-hint-down">…</button>
 *   </div>
 */
angular.module('hammondTurnerorgukApp')
  .directive('scrollHints', ['$window', '$timeout', function ($window, $timeout) {
    var IDLE_MS = 1000;
    var HOVER_PX = 16; // width of the scrollbar hover zone

    return {
      restrict: 'A',
      link: function (scope, element) {
        var frame = element[0];
        var body = frame.querySelector('.scroll-hints-body');
        var up = frame.querySelector('.scroll-hint-up');
        var down = frame.querySelector('.scroll-hint-down');
        if (!body) { return; }
        element.addClass('scroll-hints');

        function update() {
          var top = body.scrollTop;
          var max = body.scrollHeight - body.clientHeight;
          element.toggleClass('can-scroll-up', top > 1);
          element.toggleClass('can-scroll-down', max - top > 1);

          // Centre the chevrons on the content, not the frame
          var content = body.firstElementChild || body;
          var c = content.getBoundingClientRect();
          var left = (c.left + c.width / 2 - frame.getBoundingClientRect().left) + 'px';
          if (up) { up.style.left = left; }
          if (down) { down.style.left = left; }
        }

        var idle;
        function onScroll() {
          element.addClass('is-scrolling');
          $timeout.cancel(idle);
          idle = $timeout(function () { element.removeClass('is-scrolling'); }, IDLE_MS, false);
          update();
        }

        function onMouseMove(e) {
          var r = body.getBoundingClientRect();
          var overflowing = body.scrollHeight > body.clientHeight;
          element.toggleClass('scrollbar-hover', overflowing && e.clientX >= r.right - HOVER_PX);
        }

        function onMouseLeave() {
          element.removeClass('scrollbar-hover');
        }

        function scrollBy(direction) {
          return function () {
            var distance = direction * Math.max(body.clientHeight * 0.8, 100);
            if (body.scrollBy) {
              body.scrollBy({ top: distance, behavior: 'smooth' });
            } else {
              body.scrollTop += distance;
            }
          };
        }

        var onUp = scrollBy(-1), onDown = scrollBy(1);
        var pending;
        function schedule() {
          $timeout.cancel(pending);
          pending = $timeout(update, 100, false); // after timelineOverlap
        }

        body.addEventListener('scroll', onScroll);
        body.addEventListener('mousemove', onMouseMove);
        body.addEventListener('mouseleave', onMouseLeave);
        if (up) { up.addEventListener('click', onUp); }
        if (down) { down.addEventListener('click', onDown); }
        angular.element($window).on('resize', schedule);
        if ($window.document.fonts && $window.document.fonts.ready) {
          $window.document.fonts.ready.then(schedule);
        }
        schedule();

        // Content that grows or shrinks (such as a card opening) changes
        // what's left to scroll
        var observer;
        if ($window.ResizeObserver && body.firstElementChild) {
          observer = new $window.ResizeObserver(schedule);
          observer.observe(body.firstElementChild);
        }

        scope.$on('$destroy', function () {
          if (observer) { observer.disconnect(); }
          body.removeEventListener('scroll', onScroll);
          body.removeEventListener('mousemove', onMouseMove);
          body.removeEventListener('mouseleave', onMouseLeave);
          if (up) { up.removeEventListener('click', onUp); }
          if (down) { down.removeEventListener('click', onDown); }
          angular.element($window).off('resize', schedule);
          $timeout.cancel(pending);
          $timeout.cancel(idle);
        });
      }
    };
  }]);
