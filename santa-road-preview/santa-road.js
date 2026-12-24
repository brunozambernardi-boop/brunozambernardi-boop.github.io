/* AFD Christmas preview: Santa's AFD rig drives along the little yellow road under the header.
   Replaces the small yellow header truck for the season. The yellow truck and the footer
   highway truck are only hidden by CSS (santa-road.css); their code is untouched.
   Preview only. */
(function () {
  var tpl = document.getElementById('afd-rs-tpl');
  if (!tpl) return;
  function place() {
    var road = document.querySelector('.site-header .nh-road');
    if (!road) return false;
    if (!road.querySelector('.afd-rs')) road.appendChild(tpl.content.cloneNode(true));
    return true;
  }
  if (place()) return;
  var tries = 0, t = setInterval(function () { if (place() || ++tries > 40) clearInterval(t); }, 100);
  document.addEventListener('DOMContentLoaded', place);
})();
