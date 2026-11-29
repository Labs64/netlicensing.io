/*
 * Christmas look of the home page: switched on only between data-start and
 * data-end (_data/holiday.yml). Without JavaScript the regular page stays.
 * A bulb that is pointed at (or tapped) lights up and stays lit until reload.
 */
(function () {
  'use strict';

  var script = document.currentScript;
  if (!script) {
    return;
  }

  var now = Date.now();
  if (now >= Date.parse(script.getAttribute('data-start')) &&
      now <= Date.parse(script.getAttribute('data-end'))) {
    document.documentElement.classList.add('NL_holiday_on');

    // Delegated: the bulbs come after this script in the page.
    document.addEventListener('pointerover', function (event) {
      var bulb = event.target.closest && event.target.closest('.NL_holiday_bulb');
      if (bulb) {
        bulb.classList.add('NL_holiday_lit');
      }
    });
  }
})();
