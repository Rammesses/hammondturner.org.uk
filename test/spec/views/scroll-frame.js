'use strict';

// The About page's timeline and the Speaking page's talks share a scrolling
// frame: scroll-frame.css, with the scrollHints and fillViewport directives
describe('Views with a scrolling frame', function () {

  beforeEach(module('hammondTurnerorgukApp'));

  [
    { view: 'about', content: '.timeline > li' },
    { view: 'speaking', content: '.talks h3' }
  ].forEach(function (page) {

    describe(page.view + '.html', function () {

      var element, frame, body, $timeout;

      beforeEach(inject(function ($compile, $rootScope, _$timeout_) {
        $timeout = _$timeout_;
        element = angular.element('<div>' + window.fixtures.view(page.view) + '</div>');
        angular.element(document.body).append(element);
        $compile(element)($rootScope.$new());
        $timeout.flush();
        frame = element[0].querySelector('.scroll-frame');
        body = frame.querySelector('.scroll-hints-body');
      }));

      afterEach(function () { element.remove(); });

      it('frames its content in a card that fills the window', function () {
        expect(frame.classList.contains('card')).toBe(true);
        expect(frame.hasAttribute('scroll-hints')).toBe(true);
        expect(frame.parentElement.classList.contains('scroll-column')).toBe(true);
        expect(frame.parentElement.getAttribute('fill-viewport')).toBe('.footer');
      });

      it('has up and down chevrons either side of the scrolling body', function () {
        var children = frame.children;
        expect(children.length).toBe(3);
        expect(children[0].classList.contains('scroll-hint-up')).toBe(true);
        expect(children[1]).toBe(body);
        expect(children[2].classList.contains('scroll-hint-down')).toBe(true);
        expect(children[0].getAttribute('aria-label')).toMatch(/^Scroll the .+ up$/);
        expect(children[2].getAttribute('aria-label')).toMatch(/^Scroll the .+ down$/);
      });

      it('keeps all of its content inside the scrolling body', function () {
        var all = element[0].querySelectorAll(page.content).length;
        expect(all).toBeGreaterThan(1);
        expect(body.querySelectorAll(page.content).length).toBe(all);
      });

      it('shows the down chevron, which scrolls down, when there is more below', function () {
        // As scroll-frame.css does on wide screens
        body.style.height = '200px';
        body.style.overflowY = 'auto';
        window.dispatchEvent(new Event('resize'));
        $timeout.flush();
        expect(frame.classList.contains('can-scroll-down')).toBe(true);
        expect(frame.classList.contains('can-scroll-up')).toBe(false);

        body.scrollBy = jasmine.createSpy('scrollBy');
        frame.querySelector('.scroll-hint-down').click();
        expect(body.scrollBy).toHaveBeenCalledWith({ top: 160, behavior: 'smooth' });
      });
    });
  });

  describe('speaking.html', function () {

    var element;

    beforeEach(function () {
      element = angular.element('<div>' + window.fixtures.view('speaking') + '</div>');
    });

    it('keeps the introduction outside the frame', function () {
      var intro = element[0].querySelector('.jumbotron');
      expect(intro).not.toBeNull();
      expect(element[0].querySelector('.scroll-frame').contains(intro)).toBe(false);
    });

    it('stacks the introduction above the talks on phones', function () {
      var columns = element[0].querySelector('.row').children;
      expect(columns[0].className).toBe('col-md-4');
      expect(columns[1].classList.contains('col-md')).toBe(true);
    });

    it('describes the Sessionize logo', function () {
      var logo = element[0].querySelector('img.sessionize-logo');
      expect(logo.getAttribute('alt')).toBe('Sessionize');
      expect(logo.getAttribute('width')).toBe('200');
    });

    it('styles the photo like the other pages\' pictures', function () {
      var photo = element[0].querySelector('.jumbotron img[src*="speaking_at"]');
      expect(photo.classList.contains('leftbar-image')).toBe(true);
      expect(photo.getAttribute('style')).toBeNull(); // sized by main.css
    });
  });
});
