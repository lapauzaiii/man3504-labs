// Highlights the current week on the course home page and points to it. Uses the visitor's own clock.
(function () {
  var list = document.getElementById('week-list');
  var box = document.getElementById('this-week');
  if (!list || !box) return;
  var d = new Date();
  var today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  var items = list.querySelectorAll('li[data-start]');
  var current = null, next = null;
  for (var i = 0; i < items.length; i++) {
    var li = items[i];
    if (li.dataset.start <= today && today <= li.dataset.end) current = li;
    if (!next && li.dataset.start > today) next = li;
  }
  function link(li) { var a = li.querySelector('a'); return '<a href="' + a.getAttribute('href') + '">' + a.textContent.trim() + '</a>'; }
  if (current) {
    current.classList.add('current');
    current.setAttribute('aria-current', 'date');
    box.innerHTML = '<h2>This week</h2><p>' + link(current) + '. Open the week hub for the reading, the class deck, and what is due.</p>';
  } else if (next && items[0].dataset.start <= today) {
    box.innerHTML = '<h2>Between weeks</h2><p>No class this week. Next up: ' + link(next) + '.</p>';
  }
})();
