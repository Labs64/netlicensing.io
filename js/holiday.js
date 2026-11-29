/*
 * Christmas look of the home page: switched on only between data-start and
 * data-end (_data/holiday.yml). Without JavaScript the regular page stays.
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
  }
})();
