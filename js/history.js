async function requestHistory(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || 'History request failed.');
  return payload;
}

function setStatus(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle('is-error', isError);
}

function renderEntries(entries, tools, list) {
  list.replaceChildren();
  if (entries.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'history-empty';
    empty.textContent = 'No saved conversions yet.';
    list.append(empty);
    return;
  }

  const labels = new Map(tools.map((tool) => [tool.id, tool.name]));
  for (const entry of entries) {
    const article = document.createElement('article');
    article.className = 'history-entry';
    const top = document.createElement('div');
    top.className = 'history-entry-top';
    const title = document.createElement('strong');
    title.textContent = labels.get(entry.tool_id) || entry.tool_id;
    const date = document.createElement('time');
    date.dateTime = entry.created_at;
    date.textContent = new Date(entry.created_at).toLocaleString();
    const result = document.createElement('pre');
    result.className = 'history-result';
    result.textContent = entry.result_text;
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'secondary-button history-copy';
    copy.textContent = 'Copy result';
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(entry.result_text);
        copy.textContent = 'Copied';
      } catch {
        copy.textContent = 'Clipboard unavailable';
      }
    });
    top.append(title, date);
    article.append(top, result, copy);
    list.append(article);
  }
}

export async function saveConversion(toolId, result, statusElement, tools) {
  setStatus(statusElement, 'Saving result to history...');
  try {
    await requestHistory('/api/history', {
      method: 'POST',
      body: JSON.stringify({ toolId, result }),
    });
    setStatus(statusElement, 'Result saved to your browser history.');
    await refreshHistory(tools);
  } catch (error) {
    setStatus(statusElement, `Result was not saved: ${error.message}`, true);
  }
}

export async function refreshHistory(tools) {
  const status = document.querySelector('#history-status');
  const list = document.querySelector('#history-list');
  setStatus(status, 'Loading saved conversions...');
  try {
    const { entries } = await requestHistory('/api/history');
    renderEntries(entries, tools, list);
    setStatus(status, `${entries.length} saved ${entries.length === 1 ? 'conversion' : 'conversions'}.`);
  } catch (error) {
    setStatus(status, error.message, true);
  }
}

export function bindHistory(tools) {
  document.querySelector('#refresh-history').addEventListener('click', () => refreshHistory(tools));
  document.querySelector('#history-link').addEventListener('click', () => refreshHistory(tools));
  document.querySelector('#clear-history').addEventListener('click', async () => {
    if (!window.confirm('Delete all saved conversions for this browser?')) return;
    const status = document.querySelector('#history-status');
    try {
      const { deleted } = await requestHistory('/api/history', { method: 'DELETE' });
      renderEntries([], tools, document.querySelector('#history-list'));
      setStatus(status, `${deleted} saved ${deleted === 1 ? 'conversion' : 'conversions'} deleted.`);
    } catch (error) {
      setStatus(status, error.message, true);
    }
  });
}
