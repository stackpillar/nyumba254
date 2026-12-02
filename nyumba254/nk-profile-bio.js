(function (root) {
  'use strict';
  function count(value) {
    const text = String(value || '').trim();
    return text ? text.split(/\s+/).length : 0;
  }
  function cap(value, maximum) {
    const text = String(value || '').trim();
    if (!text) return '';
    return text.split(/\s+/).slice(0, maximum || 100).join(' ');
  }
  root.NKProfileBio = { count, cap };
})(window);
