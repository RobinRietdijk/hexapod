{
  const find = document.getElementById('find');
  const nav = document.querySelector('nav');
  const cards = [...document.querySelectorAll('article')];
  const groups = [...nav.querySelectorAll('.group')];

  // Hides everything that does not contain all words in the search box.
  const showMatches = () => {
    const words = find.value.toLowerCase().split(/\s+/).filter(Boolean);
    for (const card of cards) {
      const text = card.textContent.toLowerCase();
      card.hidden = !words.every(word => text.includes(word));
    }
    for (const row of document.querySelectorAll('.specs tbody tr, nav ul li')) {
      row.hidden = document.getElementById(row.querySelector('a').hash.slice(1)).hidden;
    }
    for (const block of document.querySelectorAll('.chapter, .part')) {
      block.hidden = words.length > 0 && !block.querySelector('article:not([hidden])');
    }
    for (const item of nav.querySelectorAll('ol > li, .group')) {
      item.hidden = words.length > 0 && !item.querySelector('ul li:not([hidden])');
    }
    nav.classList.toggle('searching', words.length > 0);
    document.getElementById('none').hidden = cards.some(card => !card.hidden);
  };

  // Opens the list of specs of the chapter that is on the screen.
  const showPlace = () => {
    const chapters = [...document.querySelectorAll('.chapter')];
    const current = chapters.findLast(chapter => chapter.getBoundingClientRect().top < innerHeight / 3);
    for (const group of groups) {
      const spec = group.querySelector('ul a');
      group.classList.toggle('open', Boolean(spec && current?.contains(document.getElementById(spec.hash.slice(1)))));
    }
  };

  find.addEventListener('input', showMatches);
  addEventListener('scroll', showPlace, { passive: true });
  document.addEventListener('click', event => {
    const target = document.getElementById(event.target.closest('a[href^="#"]')?.hash.slice(1));
    if (target && find.value && (target.closest('[hidden]') || !target.matches('article'))) {
      find.value = '';
      showMatches();
    }
  });
  showPlace();
}
