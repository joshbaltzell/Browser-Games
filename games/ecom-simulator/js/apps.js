// ===== EmailClient =====

function EmailClient() {
  const emails = useGameStore((s) => s.emails)
  const showEmailClient = useGameStore((s) => s.showEmailClient)
  const toggleEmailClient = useGameStore((s) => s.toggleEmailClient)
  const markEmailRead = useGameStore((s) => s.markEmailRead)
  const advanceChain = useGameStore((s) => s.advanceChain)
  const cash = useGameStore((s) => s.gameState?.cash ?? 0)
  const chainStates = useGameStore((s) => s.gameState?.chainStates ?? {})

  const [selectedId, setSelectedId] = useState(null)

  if (!showEmailClient) return null

  const selectedEmail = emails.find((e) => e.id === selectedId)

  function handleSelect(email) {
    setSelectedId(email.id)
    if (!email.read) {
      markEmailRead(email.id)
    }
  }

  function handleChainChoice(chainId, choiceId) {
    advanceChain(chainId, choiceId)
  }

  // Show newest first
  const sortedEmails = [...emails].reverse()

  return h(
    'div',
    { className: 'mail-overlay' },
    h(
      'div',
      { className: `win31-window mail-window` },
      h(
        'div',
        { className: 'win31-titlebar' },
        h('span', { className: 'win31-titlebar-title' }, 'Eudora Mail - Inbox'),
        h(
          'div',
          { className: 'win31-titlebar-buttons' },
          h('button', { className: 'win31-titlebar-btn', title: 'Minimize' }, '_'),
          h('button', { className: 'win31-titlebar-btn', title: 'Close', onClick: toggleEmailClient }, 'x'),
        ),
      ),
      h(
        'div',
        { className: 'mail-menuBar' },
        h('span', { className: 'mail-menuItem' }, 'Mailbox'),
        h('span', { className: 'mail-menuItem' }, 'Message'),
        h('span', { className: 'mail-menuItem' }, 'Transfer'),
        h('span', { className: 'mail-menuItem' }, 'Special'),
        h('span', { className: 'mail-menuItem' }, 'Help'),
      ),
      h(
        'div',
        { className: 'mail-toolbar' },
        h('button', { className: 'mail-toolBtn', title: 'New Message' }, '✎ New'),
        h('button', { className: 'mail-toolBtn', title: 'Reply' }, '↩ Reply'),
        h('button', { className: 'mail-toolBtn', title: 'Delete', disabled: !selectedId }, '🗑 Delete'),
        h('div', { className: 'mail-toolSpacer' }),
        h('button', { className: 'mail-toolBtn', onClick: toggleEmailClient }, 'Close'),
      ),
      h(
        'div',
        { className: 'mail-splitPane' },
        h(
          'div',
          { className: `win31-sunken mail-emailList` },
          h(
            'div',
            { className: 'mail-listHeader' },
            h('span', { className: `mail-colStatus` }, ' '),
            h('span', { className: `mail-colFrom` }, 'From'),
            h('span', { className: `mail-colSubject` }, 'Subject'),
            h('span', { className: `mail-colDate` }, 'Date'),
          ),
          h(
            'div',
            { className: 'mail-listBody' },
            sortedEmails.length === 0
              ? h('div', { className: 'mail-emptyState' }, 'No messages')
              : sortedEmails.map((email) =>
                  h(
                    'div',
                    {
                      key: email.id,
                      className: `mail-emailRow ${selectedId === email.id ? 'mail-selected' : ''} ${!email.read ? 'mail-unread' : ''}`,
                      onClick: () => handleSelect(email),
                    },
                    h('span', { className: 'mail-colStatus' }, !email.read ? '●' : ' '),
                    h('span', { className: 'mail-colFrom' }, email.from.split(' <')[0]),
                    h('span', { className: 'mail-colSubject' }, email.subject),
                    h('span', { className: 'mail-colDate' }, email.date),
                  ),
                ),
          ),
        ),
        h(
          'div',
          { className: `win31-sunken mail-readingPane` },
          selectedEmail
            ? h(
                Fragment,
                null,
                h(
                  'div',
                  { className: 'mail-emailHeaders' },
                  h(
                    'div',
                    { className: 'mail-headerRow' },
                    h('span', { className: 'mail-headerLabel' }, 'From:'),
                    h('span', { className: 'mail-headerValue' }, selectedEmail.from),
                  ),
                  h(
                    'div',
                    { className: 'mail-headerRow' },
                    h('span', { className: 'mail-headerLabel' }, 'Date:'),
                    h('span', { className: 'mail-headerValue' }, selectedEmail.date),
                  ),
                  h(
                    'div',
                    { className: 'mail-headerRow' },
                    h('span', { className: 'mail-headerLabel' }, 'To:'),
                    h('span', { className: 'mail-headerValue' }, 'you@yourdomain.com'),
                  ),
                  h(
                    'div',
                    { className: 'mail-headerRow' },
                    h('span', { className: 'mail-headerLabel' }, 'Subject:'),
                    h('span', { className: `mail-headerValue mail-subjectValue` }, selectedEmail.subject),
                  ),
                  h('hr', { className: 'mail-headerDivider' }),
                ),
                h(
                  'div',
                  { className: 'mail-emailBody' },
                  h('pre', { className: 'mail-bodyText' }, selectedEmail.body),
                ),
                selectedEmail.chainId &&
                  canAnswerChain(selectedEmail.chainId, chainStates[selectedEmail.chainId]) &&
                  h(
                    'div',
                    { className: 'mail-chainChoices' },
                    getChoicesForChainEmail(selectedEmail.id).map((choice) => {
                      const isPayNow = selectedEmail.chainId === 'y2k_consultant' && choice.id === 'pay_now'
                      const disabled = isPayNow && cash < Y2K_CONSULTANT_COST_NOW
                      return h(
                        'button',
                        {
                          key: choice.id,
                          className: 'mail-chainChoiceBtn',
                          disabled: disabled,
                          title: disabled ? 'Insufficient cash' : '',
                          onClick: () =>
                            selectedEmail.chainId && handleChainChoice(selectedEmail.chainId, choice.id),
                        },
                        choice.text,
                      )
                    }),
                  ),
              )
            : h('div', { className: 'mail-noSelection' }, 'Select a message to read it'),
        ),
      ),
      h(
        'div',
        { className: 'win31-statusbar' },
        h(
          'div',
          { className: 'win31-statusbar-cell' },
          emails.length,
          ' message',
          emails.length !== 1 ? 's' : '',
          ', ',
          emails.filter((e) => !e.read).length,
          ' unread',
        ),
        h(
          'div',
          { className: 'win31-statusbar-cell' },
          selectedEmail ? `Viewing: ${selectedEmail.subject}` : 'Inbox',
        ),
      ),
    ),
  )
}

// ===== NewsReader =====

const NEWSGROUPS = [
  'alt.ecommerce.help',
  'comp.infosystems.www.selling',
  'alt.internet.marketing',
  'alt.business.misc',
  'news.admin.net-abuse',
]

function formatShortDate(dateStr) {
  // Extract Mon DD YYYY from the RFC-style date string
  const match = dateStr.match(/(\w{3}),\s+(\d+)\s+(\w{3})\s+(\d{4})/)
  if (match) return `${match[3]} ${match[2]}, ${match[4]}`
  return dateStr.slice(0, 15)
}

function renderBody(body) {
  // Split body into lines and color-code quote lines and signature blocks
  const lines = body.split('\n')
  let inSig = false
  const elements = []

  lines.forEach((line, i) => {
    if (line === '--' || line === '-- ') {
      inSig = true
    }
    const key = `line-${i}`
    if (inSig) {
      elements.push(h('span', { key: key, className: 'news-sigLine' }, line, '\n'))
    } else if (line.startsWith('>')) {
      elements.push(h('span', { key: key, className: 'news-quoteLine' }, line, '\n'))
    } else {
      elements.push(h('span', { key: key }, line, '\n'))
    }
  })

  return h('pre', { className: 'news-bodyText' }, elements)
}

function NewsReader() {
  const toggleNewsReader = useGameStore((s) => s.toggleNewsReader)
  const gameState = useGameStore((s) => s.gameState)
  const readPostIds = useGameStore((s) => s.readPostIds)
  const markPostRead = useGameStore((s) => s.markPostRead)

  const [activeGroup, setActiveGroup] = useState(NEWSGROUPS[0])
  const [selectedPostId, setSelectedPostId] = useState(null)

  const allPosts = getNewsPosts(gameState)
  const visiblePosts = allPosts.filter((p) => p.newsgroup === activeGroup)

  const selectedPost = visiblePosts.find((p) => p.id === selectedPostId)

  const handleSelectPost = (post) => {
    setSelectedPostId(post.id)
    if (!readPostIds.includes(post.id)) {
      markPostRead(post.id)
    }
  }

  const handleGroupChange = (group) => {
    setActiveGroup(group)
    setSelectedPostId(null)
  }

  const unreadInGroup = (group) =>
    allPosts.filter((p) => p.newsgroup === group && !readPostIds.includes(p.id)).length

  const totalUnread = NEWSGROUPS.reduce((sum, g) => sum + unreadInGroup(g), 0)

  return h(
    'div',
    { className: 'news-overlay' },
    h(
      'div',
      { className: `win31-window news-window` },
      h(
        'div',
        { className: 'win31-titlebar' },
        h(
          'span',
          { className: 'win31-titlebar-title' },
          '📰 Netscape News — ',
          activeGroup,
          totalUnread > 0 && h('span', { className: 'news-newBadge' }, '\u00A0[', totalUnread, ' NEW]'),
        ),
        h(
          'div',
          { className: 'win31-titlebar-buttons' },
          h('button', { className: 'win31-titlebar-btn', title: 'Minimize' }, '_'),
          h('button', { className: 'win31-titlebar-btn', title: 'Close', onClick: toggleNewsReader }, 'x'),
        ),
      ),
      h(
        'div',
        { className: 'news-menuBar' },
        h('span', { className: 'news-menuItem' }, 'File'),
        h('span', { className: 'news-menuItem' }, 'Edit'),
        h('span', { className: 'news-menuItem' }, 'View'),
        h('span', { className: 'news-menuItem' }, 'Go'),
        h('span', { className: 'news-menuItem' }, 'Message'),
        h('span', { className: 'news-menuItem' }, 'Help'),
      ),
      h(
        'div',
        { className: 'news-toolbar' },
        h('button', { className: 'news-toolBtn', title: 'Subscribe to newsgroup' }, 'Subscribe'),
        h('button', { className: 'news-toolBtn', title: 'Post new message', disabled: true }, 'Post'),
        h(
          'button',
          { className: 'news-toolBtn', title: 'Reply to message', disabled: !selectedPost },
          'Reply',
        ),
        h(
          'button',
          { className: 'news-toolBtn', title: 'Forward message', disabled: !selectedPost },
          'Forward',
        ),
        h('button', { className: 'news-toolBtn', title: 'Print message', disabled: !selectedPost }, 'Print'),
        h('div', { className: 'news-toolSpacer' }),
        h('button', { className: 'news-toolBtn', onClick: toggleNewsReader }, 'Close'),
      ),
      h(
        'div',
        { className: 'news-groupTabs' },
        NEWSGROUPS.map((group) => {
          const unread = unreadInGroup(group)
          return h(
            'button',
            {
              key: group,
              className: `news-groupTab ${activeGroup === group ? 'news-activeTab' : ''}`,
              onClick: () => handleGroupChange(group),
            },
            group,
            unread > 0 && h('span', { className: 'news-tabBadge' }, ' (', unread, ')'),
          )
        }),
      ),
      h(
        'div',
        { className: 'news-splitPane' },
        h(
          'div',
          { className: `win31-sunken news-threadList` },
          h(
            'div',
            { className: 'news-listHeader' },
            h('span', { className: 'news-colStatus' }, ' '),
            h('span', { className: 'news-colSubject' }, 'Subject'),
            h('span', { className: 'news-colAuthor' }, 'Author'),
            h('span', { className: 'news-colDate' }, 'Date'),
            h('span', { className: 'news-colReplies' }, 'Rpl'),
          ),
          h(
            'div',
            { className: 'news-listBody' },
            visiblePosts.length === 0
              ? h('div', { className: 'news-emptyState' }, 'No articles in ', activeGroup)
              : visiblePosts.map((post) => {
                  const isUnread = !readPostIds.includes(post.id)
                  const isSelected = selectedPostId === post.id
                  return h(
                    'div',
                    {
                      key: post.id,
                      className: `news-postRow ${isSelected ? 'news-selected' : ''} ${isUnread ? 'news-unread' : ''}`,
                      onClick: () => handleSelectPost(post),
                    },
                    h('span', { className: 'news-colStatus' }, isUnread ? '●' : ' '),
                    h('span', { className: 'news-colSubject', title: post.subject }, post.subject),
                    h('span', { className: 'news-colAuthor', title: post.author }, post.author.split('@')[0]),
                    h('span', { className: 'news-colDate' }, formatShortDate(post.date)),
                    h(
                      'span',
                      { className: 'news-colReplies' },
                      post.replies.length > 0 ? post.replies.length : '',
                    ),
                  )
                }),
          ),
        ),
        h(
          'div',
          { className: `win31-sunken news-readingPane` },
          selectedPost
            ? h(
                Fragment,
                null,
                h(
                  'div',
                  { className: 'news-articleHeaders' },
                  h(
                    'div',
                    { className: 'news-headerRow' },
                    h('span', { className: 'news-headerLabel' }, 'Newsgroups:'),
                    h('span', { className: 'news-headerValue' }, selectedPost.newsgroup),
                  ),
                  h(
                    'div',
                    { className: 'news-headerRow' },
                    h('span', { className: 'news-headerLabel' }, 'Subject:'),
                    h('span', { className: `news-headerValue news-subjectValue` }, selectedPost.subject),
                  ),
                  h(
                    'div',
                    { className: 'news-headerRow' },
                    h('span', { className: 'news-headerLabel' }, 'From:'),
                    h('span', { className: 'news-headerValue' }, selectedPost.author),
                  ),
                  h(
                    'div',
                    { className: 'news-headerRow' },
                    h('span', { className: 'news-headerLabel' }, 'Date:'),
                    h('span', { className: 'news-headerValue' }, selectedPost.date),
                  ),
                  selectedPost.replies.length > 0 &&
                    h(
                      'div',
                      { className: 'news-headerRow' },
                      h('span', { className: 'news-headerLabel' }, 'Replies:'),
                      h(
                        'span',
                        { className: 'news-headerValue' },
                        selectedPost.replies.length,
                        ' follow-up',
                        selectedPost.replies.length !== 1 ? 's' : '',
                      ),
                    ),
                  h('hr', { className: 'news-headerDivider' }),
                ),
                h(
                  'div',
                  { className: 'news-articleBody' },
                  renderBody(selectedPost.body),
                  selectedPost.replies.map((reply, i) =>
                    h(
                      'div',
                      { key: i, className: 'news-replyBlock' },
                      h(
                        'div',
                        { className: 'news-replyHeader' },
                        h(
                          'span',
                          { className: 'news-replyMeta' },
                          'From: ',
                          h('strong', null, reply.author),
                          ' | ',
                          reply.date,
                        ),
                      ),
                      renderBody(reply.body),
                    ),
                  ),
                ),
              )
            : h('div', { className: 'news-noSelection' }, 'Select an article to read it'),
        ),
      ),
      h(
        'div',
        { className: 'win31-statusbar' },
        h(
          'div',
          { className: 'win31-statusbar-cell' },
          visiblePosts.length,
          ' article',
          visiblePosts.length !== 1 ? 's' : '',
          ' in ',
          activeGroup,
        ),
        h(
          'div',
          { className: 'win31-statusbar-cell' },
          selectedPost ? `Reading: ${selectedPost.subject}` : 'No article selected',
        ),
        h(
          'div',
          { className: 'win31-statusbar-cell', style: { flexGrow: 0, minWidth: 120 } },
          unreadInGroup(activeGroup),
          ' unread',
        ),
      ),
    ),
  )
}

// ===== WebsitePreview =====

const BUG_POSITIONS = [
  { top: '15%', left: '70%' },
  { top: '35%', left: '20%' },
  { top: '55%', left: '60%' },
  { top: '75%', left: '30%' },
]

// Normalize a URL for loose-match comparison: strip protocol, trailing slash,
// case, and surrounding whitespace. All routing is string-compare only — no
// network calls (see plan 07-04 §Threat Model).
function normalizeUrl(url) {
  return url
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/+$/, '')
}

function WebsitePreview() {
  const state = useGameStore((s) => s.gameState)
  const showWebsitePreview = useGameStore((s) => s.showWebsitePreview)
  const toggleWebsitePreview = useGameStore((s) => s.toggleWebsitePreview)
  const activeBugs = useGameStore((s) => s.activeBugs)
  const reportBug = useGameStore((s) => s.reportBug)
  const foundBugIds = useGameStore((s) => s.foundBugIds)
  const [bugReport, setBugReport] = useState(null)

  // Normalize the company name into a domain-safe slug: lowercase, strip
  // anything that isn't [a-z0-9-], collapse consecutive dashes, trim
  // leading/trailing dashes. Falls back to 'store' if the result is empty.
  const rawName = (state?.companyName ?? 'store').toLowerCase()
  const companySlug =
    rawName
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'store'
  const storeUrl = `http://www.${companySlug}.com/`
  const [urlInput, setUrlInput] = useState(storeUrl)
  const [viewMode, setViewMode] = useState('store')

  if (!showWebsitePreview || !state) return null

  const features = state.websiteFeatures
  const has = (f) => features.includes(f)
  const visitorCount = state.totalOrdersFulfilled * 10 + 42
  const isIE = usesInternetExplorer(state)

  const handleUrlSubmit = (e) => {
    e.preventDefault()
    const typed = normalizeUrl(urlInput)
    const home = normalizeUrl(storeUrl)
    setViewMode(typed === home ? 'store' : '404')
  }

  const goHome = () => {
    setUrlInput(storeUrl)
    setViewMode('store')
  }

  const websiteContent = h(
    'div',
    { className: 'web-viewport' },
    h(
      'div',
      { className: `web-website web-tiledBg`, style: { position: 'relative' } },
      has('secure_checkout') &&
        h('div', { className: 'web-secureNotice' }, '🔒 Secure Shopping: your card number is encrypted'),
      has('search_bar') &&
        h(
          'div',
          { className: 'web-searchBar' },
          'Search our catalog:',
          ' ',
          h('input', { type: 'text', placeholder: '' }),
          ' ',
          h('button', null, 'Go!'),
        ),
      has('shopping_cart') &&
        h('div', { className: 'web-cartLink' }, '🛒 ', h('a', { href: '#' }, 'View Cart (0 items)')),
      h('div', { className: 'web-hr90s' }),
      h(
        'div',
        { className: 'web-siteHeader' },
        h('h1', null, '★ ', state.companyName, ' ★'),
        h(
          'div',
          { className: 'tagline' },
          'Welcome to ',
          state.companyName,
          '! We sell things on the World Wide Web.',
        ),
      ),
      h(
        'div',
        { className: 'web-marquee' },
        h(
          'span',
          { className: 'web-marqueeInner' },
          '★★★ Welcome to ',
          state.companyName,
          ' — Your #1 Source for Great Products on the Information Superhighway! ★★★',
        ),
      ),
      h('div', { className: 'web-hr90s' }),
      h(
        'div',
        { className: 'web-siteBody' },
        state.products.length === 0
          ? h(
              'p',
              { className: 'web-welcomeText' },
              'We are currently setting up our online store. Check back soon!',
            )
          : has('product_pages')
            ? /* Product table layout (product_pages feature) */
              h(
                Fragment,
                null,
                h('p', { className: 'web-welcomeText' }, h('b', null, 'Browse Our Catalog:')),
                h(
                  'table',
                  { className: 'web-productTable', cellPadding: 0, cellSpacing: 0 },
                  h(
                    'thead',
                    null,
                    h(
                      'tr',
                      null,
                      h('th', null, 'Product Name'),
                      h('th', null, 'Price'),
                      h('th', null, 'Description'),
                      h('th', null, 'In Stock'),
                      has('shopping_cart') && h('th', null, 'Order'),
                    ),
                  ),
                  h(
                    'tbody',
                    null,
                    state.products.map((product, i) =>
                      h(
                        'tr',
                        { key: product.id },
                        h(
                          'td',
                          null,
                          h('b', null, product.name),
                          i === state.products.length - 1 &&
                            h(Fragment, null, ' ', h('span', { className: 'web-newBadge' }, 'NEW!')),
                        ),
                        h('td', null, '$', product.sellPrice.toFixed(2)),
                        h('td', null, product.category),
                        h('td', null, product.stock > 0 ? 'Yes' : 'No — Sold Out!'),
                        has('shopping_cart') &&
                          h('td', null, h('button', { className: 'web-addToCartBtn' }, 'Add to Cart')),
                      ),
                    ),
                  ),
                ),
              )
            : /* Basic product list (just names and prices) */
              h(
                'div',
                { className: 'web-productList' },
                h('p', { className: 'web-welcomeText' }, h('b', null, 'Products Available:')),
                h(
                  'ul',
                  null,
                  state.products.map((product, i) =>
                    h(
                      'li',
                      { key: product.id },
                      product.name,
                      ' — $',
                      product.sellPrice.toFixed(2),
                      i === state.products.length - 1 &&
                        h(Fragment, null, ' ', h('span', { className: 'web-newBadge' }, 'NEW!')),
                      has('shopping_cart') &&
                        h(
                          Fragment,
                          null,
                          ' [',
                          h('button', { className: 'web-addToCartBtn' }, 'Add to Cart'),
                          ']',
                        ),
                    ),
                  ),
                ),
              ),
      ),
      h('div', { className: 'web-hr90s' }),
      h(
        'div',
        { className: 'web-underConstruction' },
        h('div', { className: 'web-constructionBanner' }, '🚧 Under Construction! 🚧'),
        h('br', null),
        h('span', { style: { fontSize: '12px' } }, 'More products coming soon!'),
      ),
      h('div', { className: 'web-hr90s' }),
      h(
        'div',
        { className: 'web-contactSection' },
        h(
          'p',
          null,
          h('b', null, 'How to Order:'),
          ' ',
          has('shopping_cart')
            ? 'Add items to your cart and proceed to checkout!'
            : h(
                Fragment,
                null,
                'Email us at',
                ' ',
                h(
                  'span',
                  { style: { color: '#0000EE', textDecoration: 'underline' } },
                  'orders@',
                  companySlug,
                  '.com',
                ),
              ),
        ),
        has('secure_checkout') &&
          h(
            'p',
            { style: { marginTop: '4px', fontSize: '12px', color: '#006600' } },
            '🔒 Your order is encrypted with SSL, so nobody can read your card number.',
          ),
      ),
      h('div', { className: 'web-hr90s' }),
      h(
        'div',
        { className: 'web-siteFooter' },
        has('hit_counter') &&
          h(
            'div',
            null,
            'You are visitor #',
            h('span', { className: 'web-hitCounter' }, String(visitorCount).padStart(6, '0')),
          ),
        h(
          'div',
          { style: { marginTop: '6px' } },
          'Last updated: Week ',
          state.currentWeek,
          ', ',
          state.currentYear,
        ),
        h('div', null, 'Copyright © ', state.currentYear, ' ', state.companyName, '. All Rights Reserved.'),
        h(
          'div',
          { className: 'web-bestViewed' },
          isIE
            ? 'Best viewed with Internet Explorer 3.0 at 800x600'
            : 'This site is best viewed with Netscape Navigator at 800x600',
        ),
      ),
      activeBugs.map((bugId, i) => {
        const bug = websiteBugs.find((b) => b.id === bugId)
        if (!bug) return null
        const pos = BUG_POSITIONS[i % BUG_POSITIONS.length]
        return h(
          'div',
          {
            key: bugId,
            className: 'web-bugHotspot',
            style: { top: pos.top, left: pos.left },
            title: bug.name,
            onClick: () => {
              const excuse = DEVELOPER_EXCUSES[Math.floor(Math.random() * DEVELOPER_EXCUSES.length)]
              setBugReport({ text: bug.reportText, excuse, isNew: !foundBugIds.includes(bugId) })
              reportBug(bugId)
            },
          },
          h('span', { className: 'web-bugVisual' }, '🐛'),
        )
      }),
    ),
    bugReport &&
      h(
        'div',
        { className: 'web-bugReportOverlay', onClick: () => setBugReport(null) },
        h(
          'div',
          { className: 'web-bugReportDialog', onClick: (e) => e.stopPropagation() },
          h('div', { className: 'web-bugReportTitlebar' }, h('span', null, '🐛 Bug Report')),
          h(
            'div',
            { className: 'web-bugReportBody' },
            h('p', null, h('strong', null, 'You found a bug!')),
            h('p', null, bugReport.text),
            h('hr', null),
            h('p', null, h('em', null, 'Developer response:')),
            h('p', null, '"', bugReport.excuse, '"'),
            bugReport.isNew && h('p', { className: 'web-trustBoost' }, '✓ Customers are a little happier'),
            h('button', { onClick: () => setBugReport(null) }, 'OK'),
          ),
        ),
      ),
  )

  // 404 page — renders when urlInput points anywhere other than the store.
  // D-07 / spec §10: period-authentic Netscape 1.x error copy, no network,
  // static string comparison only (see normalizeUrl above).
  const errorContent = h(
    'div',
    { className: 'web-viewport' },
    h(
      'div',
      { className: 'web-errorPage' },
      h('h2', null, '404 Not Found'),
      h('p', null, 'The requested URL was not found on this server.'),
      h('hr', null),
      h('p', null, h('i', null, 'Netscape Navigator — Connection refused by host')),
      h(
        'p',
        null,
        h(
          'a',
          {
            href: '#',
            onClick: (e) => {
              e.preventDefault()
              goHome()
            },
          },
          'Return to home page',
        ),
      ),
    ),
  )

  const pageContent = viewMode === 'store' ? websiteContent : errorContent

  if (isIE) {
    return h(
      'div',
      { className: 'web-overlay' },
      h(
        'div',
        { className: `win31-window web-browserWindow web-ieWindow` },
        h(
          'div',
          { className: `web-titleBar web-ieTitleBar` },
          h('span', null, state.companyName, ' - Microsoft Internet Explorer'),
          h(
            'div',
            { className: 'web-titleBarButtons' },
            h('button', { className: 'win31-titlebar-btn', title: 'Minimize' }, '_'),
            h('button', { className: 'win31-titlebar-btn', title: 'Maximize' }, '□'),
            h(
              'button',
              { className: 'win31-titlebar-btn', title: 'Close', onClick: toggleWebsitePreview },
              '×',
            ),
          ),
        ),
        h(
          'div',
          { className: `web-menuBar web-ieMenuBar` },
          h('span', null, 'File'),
          h('span', null, 'Edit'),
          h('span', null, 'View'),
          h('span', null, 'Go'),
          h('span', null, 'Favorites'),
          h('span', null, 'Help'),
        ),
        h(
          'div',
          { className: `web-toolbar web-ieToolbar` },
          h(
            'button',
            { className: 'web-toolbarBtn' },
            h('span', { className: 'web-toolbarIcon' }, '⬅'),
            h('span', null, 'Back'),
          ),
          h(
            'button',
            { className: 'web-toolbarBtn' },
            h('span', { className: 'web-toolbarIcon' }, '➡'),
            h('span', null, 'Forward'),
          ),
          h(
            'button',
            { className: 'web-toolbarBtn' },
            h('span', { className: 'web-toolbarIcon' }, '⛔'),
            h('span', null, 'Stop'),
          ),
          h(
            'button',
            { className: 'web-toolbarBtn' },
            h('span', { className: 'web-toolbarIcon' }, '🔄'),
            h('span', null, 'Refresh'),
          ),
          h(
            'button',
            { className: 'web-toolbarBtn' },
            h('span', { className: 'web-toolbarIcon' }, '🏠'),
            h('span', null, 'Home'),
          ),
          h('div', { className: 'web-toolbarSpacer' }),
          h('div', { className: `web-throbber web-ieThrobber` }, 'e'),
        ),
        h(
          'div',
          { className: `web-locationBar web-ieAddressBar` },
          h('label', null, 'Address'),
          h('input', {
            value: urlInput,
            onChange: (e) => setUrlInput(e.target.value),
            onKeyDown: (e) => {
              if (e.key === 'Enter') handleUrlSubmit(e)
            },
            'aria-label': 'Address bar',
            className: 'web-ieAddressInput',
          }),
        ),
        pageContent,
        h(
          'div',
          { className: `web-statusBar web-ieStatusBar` },
          h('span', null, has('secure_checkout') ? '🔒' : '🌐'),
          h('span', null, 'Done'),
          h('div', { className: 'web-statusBarSpacer' }),
          h('span', null, 'Internet'),
        ),
      ),
    )
  }

  return h(
    'div',
    { className: 'web-overlay' },
    h(
      'div',
      { className: `win31-window web-browserWindow` },
      h(
        'div',
        { className: 'web-titleBar' },
        h('span', null, 'Netscape - [', state.companyName, "'s Online Store]"),
        h(
          'div',
          { className: 'web-titleBarButtons' },
          h('button', { className: 'win31-titlebar-btn', title: 'Minimize' }, '–'),
          h(
            'button',
            { className: 'win31-titlebar-btn', title: 'Close', onClick: toggleWebsitePreview },
            '▼',
          ),
        ),
      ),
      h(
        'div',
        { className: 'web-menuBar' },
        h('span', null, 'File'),
        h('span', null, 'Edit'),
        h('span', null, 'View'),
        h('span', null, 'Go'),
        h('span', null, 'Bookmarks'),
        h('span', null, 'Options'),
        h('span', null, 'Directory'),
        h('span', null, 'Window'),
        h('span', null, 'Help'),
      ),
      h(
        'div',
        { className: 'web-toolbar' },
        h(
          'button',
          { className: 'web-toolbarBtn' },
          h('span', { className: 'web-toolbarIcon' }, '⬅'),
          h('span', null, 'Back'),
        ),
        h(
          'button',
          { className: 'web-toolbarBtn' },
          h('span', { className: 'web-toolbarIcon' }, '➡'),
          h('span', null, 'Forward'),
        ),
        h(
          'button',
          { className: 'web-toolbarBtn' },
          h('span', { className: 'web-toolbarIcon' }, '🏠'),
          h('span', null, 'Home'),
        ),
        h(
          'button',
          { className: 'web-toolbarBtn' },
          h('span', { className: 'web-toolbarIcon' }, '🔄'),
          h('span', null, 'Reload'),
        ),
        h(
          'button',
          { className: 'web-toolbarBtn' },
          h('span', { className: 'web-toolbarIcon' }, '🖼'),
          h('span', null, 'Images'),
        ),
        h(
          'button',
          { className: 'web-toolbarBtn' },
          h('span', { className: 'web-toolbarIcon' }, '📖'),
          h('span', null, 'Open'),
        ),
        h(
          'button',
          { className: 'web-toolbarBtn' },
          h('span', { className: 'web-toolbarIcon' }, '🖨'),
          h('span', null, 'Print'),
        ),
        h(
          'button',
          { className: 'web-toolbarBtn' },
          h('span', { className: 'web-toolbarIcon' }, '🔍'),
          h('span', null, 'Find'),
        ),
        h(
          'button',
          { className: 'web-toolbarBtn' },
          h('span', { className: 'web-toolbarIcon' }, '⛔'),
          h('span', null, 'Stop'),
        ),
        h('div', { className: 'web-toolbarSpacer' }),
        h('div', { className: 'web-throbber' }, 'N'),
      ),
      h(
        'div',
        { className: 'web-locationBar' },
        h('label', null, 'Netsite:'),
        h('input', {
          value: urlInput,
          onChange: (e) => setUrlInput(e.target.value),
          onKeyDown: (e) => {
            if (e.key === 'Enter') handleUrlSubmit(e)
          },
          'aria-label': 'Address bar',
        }),
      ),
      pageContent,
      h(
        'div',
        { className: 'web-statusBar' },
        h('span', null, has('secure_checkout') ? '🔒' : '🔓'),
        h('span', null, 'Document: Done'),
      ),
    ),
  )
}

// ===== SevenSegmentDigit =====

const SEGMENTS = {
  0: [true, true, true, false, true, true, true],
  1: [false, false, true, false, false, true, false],
  2: [true, false, true, true, true, false, true],
  3: [true, false, true, true, false, true, true],
  4: [false, true, true, true, false, true, false],
  5: [true, true, false, true, false, true, true],
  6: [true, true, false, true, true, true, true],
  7: [true, false, true, false, false, true, false],
  8: [true, true, true, true, true, true, true],
  9: [true, true, true, true, false, true, true],
}
// Segments: a=top, b=top-left, c=top-right, d=middle, e=bottom-left, f=bottom-right, g=bottom

function SevenSegmentDigit({ digit }) {
  const segs = SEGMENTS[digit] ?? SEGMENTS[0]
  const on = '#ff0000'
  const off = '#300000'
  return h(
    'svg',
    { width: '12', height: '20', viewBox: '0 0 12 20', style: { display: 'block' } },
    h('rect', { x: '1', y: '0', width: '10', height: '2', fill: segs[0] ? on : off }),
    h('rect', { x: '0', y: '1', width: '2', height: '9', fill: segs[1] ? on : off }),
    h('rect', { x: '10', y: '1', width: '2', height: '9', fill: segs[2] ? on : off }),
    h('rect', { x: '1', y: '9', width: '10', height: '2', fill: segs[3] ? on : off }),
    h('rect', { x: '0', y: '10', width: '2', height: '9', fill: segs[4] ? on : off }),
    h('rect', { x: '10', y: '10', width: '2', height: '9', fill: segs[5] ? on : off }),
    h('rect', { x: '1', y: '18', width: '10', height: '2', fill: segs[6] ? on : off }),
  )
}

// ===== PixelSmiley =====

function PixelSmiley({ state }) {
  const face = '#ffff00'
  const eye = '#000000'
  return h(
    'svg',
    {
      width: '20',
      height: '20',
      viewBox: '0 0 13 13',
      style: { imageRendering: 'pixelated', display: 'block' },
    },
    h('rect', { x: '3', y: '0', width: '7', height: '1', fill: face }),
    h('rect', { x: '1', y: '1', width: '11', height: '1', fill: face }),
    h('rect', { x: '1', y: '2', width: '11', height: '1', fill: face }),
    h('rect', { x: '0', y: '3', width: '13', height: '7', fill: face }),
    h('rect', { x: '1', y: '10', width: '11', height: '1', fill: face }),
    h('rect', { x: '1', y: '11', width: '11', height: '1', fill: face }),
    h('rect', { x: '3', y: '12', width: '7', height: '1', fill: face }),
    state === 'dead'
      ? h(
          Fragment,
          null,
          h('rect', { x: '3', y: '4', width: '1', height: '1', fill: eye }),
          h('rect', { x: '5', y: '4', width: '1', height: '1', fill: eye }),
          h('rect', { x: '4', y: '5', width: '1', height: '1', fill: eye }),
          h('rect', { x: '8', y: '4', width: '1', height: '1', fill: eye }),
          h('rect', { x: '10', y: '4', width: '1', height: '1', fill: eye }),
          h('rect', { x: '9', y: '5', width: '1', height: '1', fill: eye }),
        )
      : state === 'clicking'
        ? h(
            Fragment,
            null,
            h('rect', { x: '3', y: '4', width: '2', height: '1', fill: eye }),
            h('rect', { x: '3', y: '5', width: '1', height: '1', fill: eye }),
            h('rect', { x: '4', y: '5', width: '1', height: '1', fill: eye }),
            h('rect', { x: '8', y: '4', width: '2', height: '1', fill: eye }),
            h('rect', { x: '8', y: '5', width: '1', height: '1', fill: eye }),
            h('rect', { x: '9', y: '5', width: '1', height: '1', fill: eye }),
          )
        : state === 'won'
          ? h(
              Fragment,
              null,
              h('rect', { x: '2', y: '4', width: '4', height: '2', fill: eye }),
              h('rect', { x: '7', y: '4', width: '4', height: '2', fill: eye }),
              h('rect', { x: '6', y: '4', width: '1', height: '1', fill: eye }),
            )
          : h(
              Fragment,
              null,
              h('rect', { x: '3', y: '4', width: '2', height: '2', fill: eye }),
              h('rect', { x: '8', y: '4', width: '2', height: '2', fill: eye }),
            ),
    state === 'dead'
      ? h(
          Fragment,
          null,
          h('rect', { x: '4', y: '9', width: '5', height: '1', fill: eye }),
          h('rect', { x: '3', y: '8', width: '1', height: '1', fill: eye }),
          h('rect', { x: '9', y: '8', width: '1', height: '1', fill: eye }),
        )
      : state === 'clicking'
        ? h(Fragment, null, h('rect', { x: '5', y: '8', width: '3', height: '2', fill: eye }))
        : h(
            Fragment,
            null,
            h('rect', { x: '3', y: '8', width: '1', height: '1', fill: eye }),
            h('rect', { x: '4', y: '9', width: '5', height: '1', fill: eye }),
            h('rect', { x: '9', y: '8', width: '1', height: '1', fill: eye }),
          ),
  )
}

// ===== Minesweeper =====

// FUN-02: Solitaire — DEFERRED to Era 2 milestone (Windows 95)
// FUN-03: Spider Solitaire — DEFERRED to Era 3 milestone (Windows 98)
// src/components/Minesweeper/Minesweeper.tsx

const ROWS = 8
const COLS = 8
const MINE_COUNT = 10

function initBoard() {
  // Create empty grid
  const grid = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({
      hasMine: false,
      revealed: false,
      flagged: false,
      adjacentCount: 0,
    })),
  )

  // Place mines randomly
  let placed = 0
  while (placed < MINE_COUNT) {
    const r = Math.floor(Math.random() * ROWS)
    const c = Math.floor(Math.random() * COLS)
    if (!grid[r][c].hasMine) {
      grid[r][c].hasMine = true
      placed++
    }
  }

  // Compute adjacent counts
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (grid[r][c].hasMine) continue
      let count = 0
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue
          const nr = r + dr
          const nc = c + dc
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && grid[nr][nc].hasMine) {
            count++
          }
        }
      }
      grid[r][c].adjacentCount = count
    }
  }

  return grid
}

function copyGrid(grid) {
  return grid.map((row) => row.map((cell) => ({ ...cell })))
}

function LCDDisplay({ value }) {
  const clamped = Math.max(0, Math.min(999, value))
  const digits = String(clamped).padStart(3, '0').split('').map(Number)
  return h(
    'div',
    { className: 'mines-lcdPanel' },
    digits.map((d, i) => h(SevenSegmentDigit, { key: i, digit: d })),
  )
}

const NUMBER_CLASSES = {
  1: 'mines-n1',
  2: 'mines-n2',
  3: 'mines-n3',
  4: 'mines-n4',
  5: 'mines-n5',
  6: 'mines-n6',
  7: 'mines-n7',
  8: 'mines-n8',
}

function Minesweeper({ onClose }) {
  const [board, setBoard] = useState(() => initBoard())
  const [status, setStatus] = useState('idle')
  const [seconds, setSeconds] = useState(0)
  const [flagCount, setFlagCount] = useState(0)
  const [mouseDown, setMouseDown] = useState(false)

  const smileyState =
    status === 'lost' ? 'dead' : status === 'won' ? 'won' : mouseDown ? 'clicking' : 'playing'

  // Timer: starts on first click, stops on win/loss
  useEffect(() => {
    if (status !== 'playing') return
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(interval)
  }, [status])

  const resetGame = () => {
    setBoard(initBoard())
    setStatus('idle')
    setSeconds(0)
    setFlagCount(0)
  }

  const handleLeftClick = (row, col) => {
    if (status === 'won' || status === 'lost') return
    const cell = board[row][col]
    if (cell.revealed || cell.flagged) return

    // Start timer on first click
    if (status === 'idle') setStatus('playing')

    const newBoard = copyGrid(board)

    if (newBoard[row][col].hasMine) {
      // Reveal all mines
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (newBoard[r][c].hasMine) {
            newBoard[r][c].revealed = true
          }
        }
      }
      setBoard(newBoard)
      setStatus('lost')
      return
    }

    // BFS flood fill for zero-adjacent cells
    const queue = [[row, col]]
    const visited = new Set()
    visited.add(`${row},${col}`)

    while (queue.length > 0) {
      const [r, c] = queue.shift()
      newBoard[r][c].revealed = true
      if (newBoard[r][c].adjacentCount === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue
            const nr = r + dr
            const nc = c + dc
            const key = `${nr},${nc}`
            if (
              nr >= 0 &&
              nr < ROWS &&
              nc >= 0 &&
              nc < COLS &&
              !visited.has(key) &&
              !newBoard[nr][nc].hasMine &&
              !newBoard[nr][nc].flagged
            ) {
              visited.add(key)
              queue.push([nr, nc])
            }
          }
        }
      }
    }

    // Win check: all non-mine cells revealed
    let allNonMineRevealed = true
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (!newBoard[r][c].hasMine && !newBoard[r][c].revealed) {
          allNonMineRevealed = false
          break
        }
      }
      if (!allNonMineRevealed) break
    }

    setBoard(newBoard)
    if (allNonMineRevealed) setStatus('won')
  }

  const handleRightClick = (e, row, col) => {
    e.preventDefault()
    if (status === 'won' || status === 'lost') return
    const cell = board[row][col]
    if (cell.revealed) return

    const newBoard = copyGrid(board)
    const wasflagged = newBoard[row][col].flagged
    newBoard[row][col].flagged = !wasflagged
    setBoard(newBoard)
    setFlagCount((fc) => (wasflagged ? fc - 1 : fc + 1))
  }

  return h(
    'div',
    { className: 'mines-backdrop' },
    h(
      'div',
      { className: 'mines-window' },
      h(
        'div',
        { className: 'mines-titlebar' },
        h('button', { className: 'mines-sysBtn', onClick: onClose }, '-'),
        h('div', { className: 'mines-titlebarTitle' }, 'Minesweeper'),
        h('button', { className: 'mines-minBtn', onClick: onClose }, '▼'),
      ),
      h(
        'div',
        { className: 'mines-menubar' },
        h('span', { className: 'mines-menuLabel' }, 'Game'),
        h('span', { className: 'mines-menuLabel' }, 'Help'),
      ),
      h(
        'div',
        { className: 'mines-headerPanel' },
        h(
          'div',
          { className: 'mines-headerInner' },
          h(LCDDisplay, { value: MINE_COUNT - flagCount }),
          h(
            'button',
            { className: 'mines-smileyBtn', onClick: resetGame },
            h(PixelSmiley, { state: smileyState }),
          ),
          h(LCDDisplay, { value: seconds }),
        ),
      ),
      h(
        'div',
        { className: 'mines-gridContainer' },
        h(
          'div',
          { className: 'mines-gridInner' },
          h(
            'div',
            { className: 'mines-grid', onContextMenu: (e) => e.preventDefault() },
            board.map((row, r) =>
              row.map((cell, c) => {
                let cellClass = 'mines-cell'
                let content = null

                if (cell.revealed) {
                  cellClass = `mines-cell mines-cellRevealed`
                  if (cell.hasMine) {
                    cellClass = `mines-cell mines-cellRevealed mines-cellMine`
                    content = '💣'
                  } else if (cell.adjacentCount > 0) {
                    const numClass = NUMBER_CLASSES[cell.adjacentCount] ?? ''
                    cellClass = `mines-cell mines-cellRevealed ${numClass}`
                    content = cell.adjacentCount
                  }
                } else if (cell.flagged) {
                  content = '🚩'
                }

                return h(
                  'button',
                  {
                    key: `${r}-${c}`,
                    className: cellClass,
                    onClick: () => handleLeftClick(r, c),
                    onContextMenu: (e) => handleRightClick(e, r, c),
                    onMouseDown: () => setMouseDown(true),
                    onMouseUp: () => setMouseDown(false),
                    onMouseLeave: () => setMouseDown(false),
                    disabled: cell.revealed,
                  },
                  content,
                )
              }),
            ),
          ),
        ),
      ),
      status === 'won' &&
        h(
          'div',
          { className: 'mines-resultOverlay' },
          h('p', null, 'You cleared the minefield!'),
          h('button', { onClick: resetGame }, 'New Game'),
        ),
      status === 'lost' &&
        h(
          'div',
          { className: 'mines-resultOverlay' },
          h('p', null, 'BOOM! Game over.'),
          h('button', { onClick: resetGame }, 'New Game'),
        ),
    ),
  )
}
