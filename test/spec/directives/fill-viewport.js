'use strict';

describe('Directive: fillViewport', function () {

  beforeEach(module('hammondTurnerorgukApp'));

  var element, footer, $timeout;

  beforeEach(inject(function ($compile, $rootScope, _$timeout_) {
    $timeout = _$timeout_;
    footer = angular.element('<div class="fill-viewport-test-footer" style="height:40px"></div>');
    element = angular.element(
      '<div fill-viewport=".fill-viewport-test-footer" fill-viewport-min-width="0"' +
      ' style="position:absolute;top:100px;left:0;width:10px"></div>');
    angular.element(document.body).append(element).append(footer);
    $compile(element)($rootScope.$new());
    $timeout.flush();
  }));

  afterEach(function () { element.remove(); footer.remove(); });

  it('reaches down to the window bottom, less the footer', function () {
    var expected = window.innerHeight - element[0].getBoundingClientRect().top - window.pageYOffset - 40;
    expect(element[0].style.minHeight).toBe(expected + 'px');
  });
});
