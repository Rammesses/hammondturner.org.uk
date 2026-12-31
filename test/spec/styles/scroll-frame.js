'use strict';

describe('Styles: scroll frame', function () {

  // Bootstrap's card layout, which the site loads from a CDN
  var CARD = '.card{display:flex;flex-direction:column}.card-body{flex:1 1 auto}';

  // A column the row has stretched to 300px, holding a frame whose content
  // is taller than that
  var FRAME =
    '<div class="scroll-column" style="height:300px">' +
    '<div class="card scroll-frame"><div class="card-body scroll-hints-body">' +
    '<div style="height:1000px"></div></div></div></div>';

  var iframe;

  afterEach(function () { iframe.remove(); });

  function render(width) {
    iframe = window.fixtures.styledFrame(width, ['scroll-frame.css'], FRAME, CARD);
    var doc = iframe.contentDocument;
    return {
      window: iframe.contentWindow,
      frame: doc.querySelector('.scroll-frame'),
      body: doc.querySelector('.scroll-hints-body')
    };
  }

  it('fits the frame to its column and scrolls its content on wide screens', function () {
    var page = render(1200);
    expect(page.window.getComputedStyle(page.frame).position).toBe('absolute');
    expect(page.frame.offsetHeight).toBe(300 - 16); // clear of the footer by 1rem
    expect(page.body.scrollHeight).toBeGreaterThan(page.body.clientHeight);
  });

  it('lets the frame grow with its content below 992px', function () {
    var page = render(991);
    expect(page.window.getComputedStyle(page.frame).position).not.toBe('absolute');
    expect(page.window.getComputedStyle(page.body).overflowY).toBe('visible');
    expect(page.frame.offsetHeight).toBeGreaterThanOrEqual(1000);
  });
});

describe('Styles: pictures', function () {

  var iframe;

  afterEach(function () { iframe.remove(); });

  it('shrinks the Sessionize logo to fit a narrow side bar', function () {
    iframe = window.fixtures.styledFrame(1200, ['main.css'],
      '<div style="width:150px"><img class="sessionize-logo" width="200" height="20"></div>' +
      '<div style="width:300px"><img class="sessionize-logo" width="200" height="20"></div>');
    var logos = iframe.contentDocument.querySelectorAll('.sessionize-logo');
    expect(logos[0].offsetWidth).toBe(150);
    expect(logos[1].offsetWidth).toBe(200);
  });

  it('gives the Speaking page\'s photo the profile picture\'s border and shadow', function () {
    iframe = window.fixtures.styledFrame(1200, ['main.css'],
      '<img class="hero-image" width="10" height="10"><img class="leftbar-image" width="10" height="10">');
    var doc = iframe.contentDocument;
    var profile = iframe.contentWindow.getComputedStyle(doc.querySelector('.hero-image'));
    var photo = iframe.contentWindow.getComputedStyle(doc.querySelector('.leftbar-image'));

    expect(photo.borderTopWidth).toBe('3px');
    ['borderTopStyle', 'borderTopColor', 'boxShadow', 'borderTopLeftRadius', 'borderTopRightRadius',
      'borderBottomLeftRadius', 'borderBottomRightRadius'].forEach(function (property) {
      expect(photo[property]).toBe(profile[property], property);
    });
  });
});
