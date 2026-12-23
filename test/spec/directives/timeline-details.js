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

  // In a 200px pane: 1000px spacer, previous card (1000-1100), open card
  // (1100-1250, badge at 1120-1170), next card (1250-1350), 1000px spacer
  var pane, li, $timeout;

  beforeEach(inject(function ($compile, $rootScope, _$timeout_) {
    $timeout = _$timeout_;
    pane = angular.element(
      '<div style="height:200px;overflow-y:auto">' +
      '<ul timeline-details style="margin:0;padding:0;list-style:none">' +
      '<li style="height:1000px"></li>' +
      '<li style="height:100px"></li>' +
      '<li style="position:relative;height:150px">' +
      '<button class="timeline-badge" aria-controls="d1"' +
      ' style="position:absolute;top:20px;height:50px"></button>' +
      '<div class="timeline-panel"><div class="timeline-detail" id="d1"></div></div></li>' +
      '<li style="height:100px"></li>' +
      '<li style="height:1000px"></li>' +
      '</ul></div>');
    angular.element(document.body).append(pane);
    $compile(pane)($rootScope.$new());
    li = angular.element(pane.find('li')[2]);
    pane[0].scrollTop = 1100;
    pane[0].querySelector('.timeline-badge').click();
    $timeout.flush(); // opened and settled
  }));

  afterEach(function () { pane.remove(); });

  function scrollTo(top) {
    pane[0].scrollTop = top;
    pane[0].dispatchEvent(new Event('scroll'));
  }

  it('stays open scrolling down until the next card has gone', function () {
    scrollTo(1300); // the badge and most of the next card are above the top
    expect(li.hasClass('timeline-expanded')).toBe(true);
    scrollTo(1360); // the next card's bottom has gone above the top
    expect(li.hasClass('timeline-expanded')).toBe(false);
  });

  it('stays open scrolling up until the previous card has gone', function () {
    scrollTo(950); // the open card is below the bottom; the previous isn't
    expect(li.hasClass('timeline-expanded')).toBe(true);
    scrollTo(790); // the previous card's top has gone below the bottom
    expect(li.hasClass('timeline-expanded')).toBe(false);
  });

  it('stays closed when scrolled back into view', function () {
    scrollTo(1360);
    $timeout.flush();
    scrollTo(1100);
    expect(li.hasClass('timeline-expanded')).toBe(false);
  });
});
