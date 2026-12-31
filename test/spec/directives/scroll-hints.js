'use strict';

describe('Directive: scrollHints', function () {

  beforeEach(module('hammondTurnerorgukApp'));

  var element, body, $timeout;

  beforeEach(inject(function ($compile, $rootScope, _$timeout_) {
    $timeout = _$timeout_;
    element = angular.element(
      '<div scroll-hints style="position:relative;width:200px">' +
      '<button class="scroll-hint scroll-hint-up"></button>' +
      '<div class="scroll-hints-body" style="height:100px;overflow-y:auto">' +
      '<div style="height:300px"></div></div>' +
      '<button class="scroll-hint scroll-hint-down"></button>' +
      '</div>');
    angular.element(document.body).append(element);
    $compile(element)($rootScope.$new());
    body = element[0].querySelector('.scroll-hints-body');
    $timeout.flush();
  }));

  afterEach(function () { element.remove(); });

  function scrollTo(top) {
    body.scrollTop = top;
    body.dispatchEvent(new Event('scroll'));
  }

  it('shows only the down chevron at the top', function () {
    expect(element.hasClass('can-scroll-up')).toBe(false);
    expect(element.hasClass('can-scroll-down')).toBe(true);
  });

  it('shows both chevrons part way down', function () {
    scrollTo(100);
    expect(element.hasClass('can-scroll-up')).toBe(true);
    expect(element.hasClass('can-scroll-down')).toBe(true);
  });

  it('shows only the up chevron at the bottom', function () {
    scrollTo(200);
    expect(element.hasClass('can-scroll-up')).toBe(true);
    expect(element.hasClass('can-scroll-down')).toBe(false);
  });

  // 80% of the pane's height, but at least 100px: this pane is 100px high
  it('scrolls down when the down chevron is clicked', function () {
    body.scrollBy = jasmine.createSpy('scrollBy');
    element[0].querySelector('.scroll-hint-down').click();
    expect(body.scrollBy).toHaveBeenCalledWith({ top: 100, behavior: 'smooth' });
  });

  it('scrolls up when the up chevron is clicked', function () {
    body.scrollBy = jasmine.createSpy('scrollBy');
    element[0].querySelector('.scroll-hint-up').click();
    expect(body.scrollBy).toHaveBeenCalledWith({ top: -100, behavior: 'smooth' });
  });

  it('marks the pane as scrolling until it has been idle for a second', function () {
    scrollTo(50);
    expect(element.hasClass('is-scrolling')).toBe(true);
    $timeout.flush(1000);
    expect(element.hasClass('is-scrolling')).toBe(false);
  });
});
