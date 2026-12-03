export function bindSearch(tools) {
  const form = document.querySelector('#search-form');
  const input = document.querySelector('#tool-search');
  const emptyState = document.querySelector('#empty-state');
  const categories = document.querySelector('#category-list');
  const runSearch = () => {
    const query = input.value.trim().toLowerCase();
    let matches = 0;
    document.querySelectorAll('.tool-card').forEach((card) => {
      const visible = !query || card.dataset.searchText.includes(query);
      card.hidden = !visible;
      if (visible) matches += 1;
    });
    document.querySelectorAll('.tool-group').forEach((group) => {
      group.hidden = !group.querySelector('.tool-card:not([hidden])');
    });
    categories.hidden = Boolean(query);
    emptyState.classList.toggle('is-visible', Boolean(query) && matches === 0);
  };
  input.addEventListener('input', runSearch);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    runSearch();
    document.querySelector('#tools').scrollIntoView({ behavior: 'smooth' });
  });
  document.querySelectorAll('.category-link').forEach((link) => link.addEventListener('click', () => {
    document.querySelector(link.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' });
  }));
}
