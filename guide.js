// All feature text and links are available in the HTML, including without JavaScript.
(() => {
  const guide = document.getElementById('features')
  const topics = [...guide.querySelectorAll('.topic')]
  const rows = [...guide.querySelectorAll('details')]
  const input = guide.querySelector('#feature-search')
  const menu = guide.querySelector('#topics')
  const select = guide.querySelector('#topic-select')
  const expand = guide.querySelector('#expand')
  const empty = guide.querySelector('#empty')
  const preview = guide.querySelector('.guide-preview')
  const screen = guide.querySelector('#guide-screen')
  const link = guide.querySelector('#screen-link')
  const viewer = document.getElementById('screen-viewer')
  const full = document.getElementById('full-screen')
  const count = guide.querySelector('#feature-count')
  const all = 'all-features'
  let current = topics[0].id

  function addTopic(id, title) {
    const a = document.createElement('a')
    a.href = '#' + id
    if (id !== all) {
      const icon = new Image(36, 36)
      icon.alt = ''
      icon.loading = 'lazy'
      icon.src = 'guide/topic-' + id + '.webp'
      a.append(icon)
    }
    a.append(title)
    a.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      choose(id)
    })
    menu.append(a)
    select.add(new Option(title, id))
  }
  topics.forEach(group => addTopic(group.id, group.querySelector('h3').textContent))
  addTopic(all, 'All features')

  select.prepend(select.lastElementChild)
  function showScreen(row) {
    const example = row.querySelector('.example')
    screen.src = link.href = example.href
    link.dataset.caption = screen.alt = example.dataset.caption
  }
  function visibleRows() {
    return rows.filter(row => !row.hidden && !row.parentElement.hidden)
  }
  function updateExpand() {
    expand.textContent = visibleRows().every(row => row.open) ? 'Collapse all' : 'Expand all'
  }

  const normalise = text => text.toLowerCase()
    .replace(/categories/g, 'category').replace(/back[ -]up/g, 'backup')
    .replace(/[^a-z0-9]+/g, ' ').trim()
  const index = new Map(rows.map(row => [row, normalise(
    row.parentElement.querySelector('h3').textContent + ' ' + row.textContent
  )]))
  function render() {
    const terms = normalise(input.value).split(' ').filter(Boolean)
    const active = terms.length ? all : current
    for (const a of menu.children) {
      if (a.hash === '#' + active) a.setAttribute('aria-current', 'true')
      else a.removeAttribute('aria-current')
    }
    select.value = active
    for (const row of rows) {
      row.hidden = !terms.every(t => t === 'emi'
        ? /\bemis?\b/.test(index.get(row))
        : index.get(row).includes(t))
      row.open = false
    }
    for (const group of topics) {
      group.hidden = (active !== all && group.id !== active) || !group.querySelector('details:not([hidden])')
    }
    const visible = visibleRows()
    count.textContent = terms.length
      ? visible.length + (visible.length === 1 ? ' feature found' : ' features found')
      : (active === all ? 'All ' : visible.length + ' of ') + rows.length + ' features'
    empty.hidden = visible.length > 0
    preview.hidden = expand.hidden = !visible.length
    if (visible.length) {
      visible[0].open = active !== all || visible.length === 1
      showScreen(visible[0])
    }
    updateExpand()
  }

  function choose(id) {
    current = id
    input.value = ''
    render()
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id)
    const top = guide.getBoundingClientRect().top
    if (top < -40 || top > window.innerHeight * .25) guide.scrollIntoView()
  }
  function fromAddress() {
    const id = location.hash.slice(1)
    if (id === 'features' && (input.value || current !== topics[0].id)) {
      current = topics[0].id
      input.value = ''
      render()
      guide.scrollIntoView()
      return
    }
    if (id !== all && !topics.some(group => group.id === id)) return
    current = id
    input.value = ''
    render()
    requestAnimationFrame(() => guide.scrollIntoView())
  }
  select.addEventListener('change', () => choose(select.value))
  input.addEventListener('input', render)
  guide.querySelector('#clear').addEventListener('click', () => {
    input.value = ''
    render()
    input.focus()
  })
  expand.addEventListener('click', () => {
    const visible = visibleRows()
    const open = visible.some(row => !row.open)
    for (const row of visible) row.open = open
    if (open) showScreen(visible[0])
    updateExpand()
  })
  for (const row of rows) {
    row.addEventListener('toggle', () => {
      const visible = visibleRows()
      if (row.open && visible.includes(row) && !visible.every(item => item.open)) showScreen(row)
      updateExpand()
    })
  }
  guide.querySelectorAll('.example').forEach(example => {
    example.addEventListener('click', event => {
      if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      full.src = example.href
      document.getElementById('viewer-title').textContent = full.alt = example.dataset.caption
      viewer.showModal()
    })
  })
  viewer.addEventListener('click', event => {
    const r = viewer.getBoundingClientRect()
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) viewer.close()
  })
  guide.querySelectorAll('.guide-menu,.guide-tools,.search-box').forEach(item => item.hidden = false)
  guide.classList.add('interactive')
  render()
  window.addEventListener('hashchange', fromAddress)
  fromAddress()
})()
