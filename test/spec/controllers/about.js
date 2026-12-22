'use strict';

describe('Controller: AboutCtrl', function () {

  // load the controller's module
  beforeEach(module('hammondTurnerorgukApp'));

  var AboutCtrl,
    scope;

  // Initialize the controller and a mock scope
  beforeEach(inject(function ($controller, $rootScope) {
    scope = $rootScope.$new();
    AboutCtrl = $controller('AboutCtrl', {
      $scope: scope
      // place here mocked dependencies
    });
  }));

  it('should expose the history index url on the scope', function () {
    expect(scope.historyIndexUrl).toBe('/history/index.html');
  });
});
