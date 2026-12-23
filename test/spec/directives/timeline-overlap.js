'use strict';

describe('Directive: timelineOverlap', function () {

  beforeEach(module('hammondTurnerorgukApp'));

  var element, $timeout;

  beforeEach(inject(function ($compile, $rootScope, _$timeout_) {
    $timeout = _$timeout_;
    element = angular.element(
      '<ul timeline-overlap="0.3" timeline-overlap-min-width="0" style="list-style:none;margin:0;padding:0">' +
      '<li style="height:100px;margin:0"></li>' +
      '<li style="height:200px;margin:0"></li>' +
      '<li style="height:100px;margin:0"></li>' +
      '</ul>');
    angular.element(document.body).append(element);
    $compile(element)($rootScope.$new());
    $timeout.flush();
  }));

  afterEach(function () { element.remove(); });

  it('overlaps each card with the bottom 30% of the one before', function () {
    var li = element.find('li');
    expect(element.hasClass('timeline-overlap')).toBe(true);
    expect(li[0].style.marginTop).toBe('');
    // second card starts 70px down the first: 30px overlap
    expect(li[1].style.marginTop).toBe('-30px');
    // third card starts 70% (140px) down the second: 60px overlap
    expect(li[2].style.marginTop).toBe('-60px');
  });
});

describe('Directive: timelineOverlap with an expanded card', function () {

  beforeEach(module('hammondTurnerorgukApp'));

  var element;

  beforeEach(inject(function ($compile, $rootScope, $timeout) {
    element = angular.element(
      '<ul timeline-overlap="0.3" timeline-overlap-min-width="0" style="list-style:none;margin:0;padding:0">' +
      '<li style="height:100px;margin:0"></li>' +
      '<li class="timeline-expanded" style="height:200px;margin:0"></li>' +
      '<li style="height:100px;margin:0"></li>' +
      '<li style="height:100px;margin:0"></li>' +
      '</ul>');
    angular.element(document.body).append(element);
    $compile(element)($rootScope.$new());
    $timeout.flush();
  }));

  afterEach(function () { element.remove(); });

  it('overlaps nothing above or below the expanded card', function () {
    var li = element.find('li');
    // the expanded card and the card after it each start 20px clear
    expect(li[1].style.marginTop).toBe('20px');
    expect(li[2].style.marginTop).toBe('20px');
    // the cards after that overlap as usual
    expect(li[3].style.marginTop).toBe('-30px');
  });
});
