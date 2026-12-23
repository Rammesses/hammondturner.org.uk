'use strict';

describe('Directive: timelineDetails', function () {

  beforeEach(module('hammondTurnerorgukApp'));

  var element, badges;

  beforeEach(inject(function ($compile, $rootScope) {
    element = angular.element(
      '<ul timeline-details>' +
      '<li><button class="timeline-badge" aria-controls="d1"></button>' +
      '<div class="timeline-panel"><div class="timeline-detail" id="d1"></div></div></li>' +
      '<li><button class="timeline-badge" aria-controls="d2"></button>' +
      '<div class="timeline-panel"><div class="timeline-detail" id="d2"></div></div></li>' +
      '</ul>');
    angular.element(document.body).append(element);
    $compile(element)($rootScope.$new());
    badges = element[0].querySelectorAll('.timeline-badge');
  }));

  afterEach(function () { element.remove(); });

  function expanded() {
    return Array.prototype.map.call(element.find('li'), function (li) {
      return angular.element(li).hasClass('timeline-expanded');
    });
  }

  it('starts with every card closed', function () {
    expect(expanded()).toEqual([false, false]);
    expect(badges[0].getAttribute('aria-expanded')).toBe('false');
  });

  it('opens a card when its badge is clicked', function () {
    badges[0].click();
    expect(expanded()).toEqual([true, false]);
    expect(badges[0].getAttribute('aria-expanded')).toBe('true');
    expect(badges[0].getAttribute('title')).toBe('Hide details');
  });

  it('keeps only one card open at a time', function () {
    badges[0].click();
    badges[1].click();
    expect(expanded()).toEqual([false, true]);
    expect(badges[0].getAttribute('aria-expanded')).toBe('false');
  });

  it('closes an open card when its badge is clicked again', function () {
    badges[0].click();
    badges[0].click();
    expect(expanded()).toEqual([false, false]);
  });
});

describe('Directive: timelineDetails in a scrolling area', function () {

  beforeEach(module('hammondTurnerorgukApp'));

  var pane, li, badge, $timeout;

  beforeEach(inject(function ($compile, $rootScope, _$timeout_) {
    $timeout = _$timeout_;
    pane = angular.element(
      '<div style="height:200px;overflow-y:auto">' +
      '<ul timeline-details style="margin:0;padding:0;list-style:none">' +
      '<li style="position:relative;height:150px">' +
      '<button class="timeline-badge" aria-controls="d1"' +
      ' style="position:absolute;top:20px;height:50px"></button>' +
      '<div class="timeline-panel"><div class="timeline-detail" id="d1"></div></div></li>' +
      '<li style="height:1000px"></li>' +
      '</ul></div>');
    angular.element(document.body).append(pane);
    $compile(pane)($rootScope.$new());
    li = pane.find('li')[0];
    badge = pane[0].querySelector('.timeline-badge');
    badge.click();
    $timeout.flush(); // opened and settled
  }));

  afterEach(function () { pane.remove(); });

  function scrollTo(top) {
    pane[0].scrollTop = top;
    pane[0].dispatchEvent(new Event('scroll'));
  }

  it('stays open while the badge is in view', function () {
    scrollTo(30); // badge centre 45px -> 15px from the top
    expect(angular.element(li).hasClass('timeline-expanded')).toBe(true);
  });

  it('closes once the badge scrolls out, and stays closed coming back', function () {
    scrollTo(60); // badge centre is above the top
    expect(angular.element(li).hasClass('timeline-expanded')).toBe(false);
    $timeout.flush();
    scrollTo(0);
    expect(angular.element(li).hasClass('timeline-expanded')).toBe(false);
  });
});
