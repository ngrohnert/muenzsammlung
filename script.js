
document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('search');
  const container = document.getElementById('coin-container');
  const filterIcon = document.getElementById('filter-icon');
  const filterMenu = document.getElementById('filter-menu');
  const sortIcon = document.getElementById('sort-icon');
  const sortMenu = document.getElementById('sort-menu');
  const countryFilter = document.getElementById('country-filter');
  const rarityFilter = document.getElementById('rarity-filter');
  const ownedFilter = document.getElementById('owned-filter');
  let currentSort = { key: '', order: '' };

  const validCountries = new Set([
    'Andorra','Belgien','Deutschland','Estland','Finnland','Frankreich','Griechenland','Irland','Italien','Kroatien','Lettland','Litauen','Luxemburg','Malta','Monaco','Niederlande','Österreich','Portugal','San Marino','Slowakei','Slowenien','Spanien','Vatikanstadt','Zypern'
  ]);
  const validCountriesEn = new Set([
    'Andorra','Belgium','Germany','Estonia','Finland','France','Greece','Ireland','Italy','Croatia','Latvia','Lithuania','Luxembourg','Malta','Monaco','Netherlands','Austria','Portugal','San Marino','Slovakia','Slovenia','Spain','Vatican City','Cyprus'
  ]);

  const countryFlag = {
    'Andorra': '🇦🇩',
    'Belgien': '🇧🇪',
    'Deutschland': '🇩🇪',
    'Estland': '🇪🇪',
    'Finnland': '🇫🇮',
    'Frankreich': '🇫🇷',
    'Griechenland': '🇬🇷',
    'Irland': '🇮🇪',
    'Italien': '🇮🇹',
    'Kroatien': '🇭🇷',
    'Lettland': '🇱🇻',
    'Litauen': '🇱🇹',
    'Luxemburg': '🇱🇺',
    'Malta': '🇲🇹',
    'Monaco': '🇲🇨',
    'Niederlande': '🇳🇱',
    'Österreich': '🇦🇹',
    'Portugal': '🇵🇹',
    'San Marino': '🇸🇲',
    'Slowakei': '🇸🇰',
    'Slowenien': '🇸🇮',
    'Spanien': '🇪🇸',
    'Vatikanstadt': '🇻🇦',
    'Zypern': '🇨🇾'
  };

  const countryCode = {
    'Andorra': 'ad',
    'Belgien': 'be',
    'Deutschland': 'de',
    'Estland': 'ee',
    'Finnland': 'fi',
    'Frankreich': 'fr',
    'Griechenland': 'gr',
    'Irland': 'ie',
    'Italien': 'it',
    'Kroatien': 'hr',
    'Lettland': 'lv',
    'Litauen': 'lt',
    'Luxemburg': 'lu',
    'Malta': 'mt',
    'Monaco': 'mc',
    'Niederlande': 'nl',
    'Österreich': 'at',
    'Portugal': 'pt',
    'San Marino': 'sm',
    'Slowakei': 'sk',
    'Slowenien': 'si',
    'Spanien': 'es',
    'Vatikanstadt': 'va',
    'Zypern': 'cy'
  };

  let coins = [];
  const renderCache = new Map(); 
  async function fetchCoins() {
  try {
      const response = await fetch('coins.json', {headers: {'Content-Type': 'application/json'}});
      coins = await response.json();
      renderCoins();
  } catch (error) {
      console.error('Error loading coins:', error);
  }
  }

  function renderCoins(filter = "", country = "", rarity = "", owned = "", sortKey = "", sortOrder = "") {
    const cacheKey = JSON.stringify({ f: filter, c: country, r: rarity, o: owned, sk: sortKey, so: sortOrder });
    if (renderCache.has(cacheKey)) {
      container.innerHTML = renderCache.get(cacheKey);
      setupCoinThumbs();
      return;
    }
    container.innerHTML = "";
    let groupedCoins = coins.reduce((acc, coin) => {
      if (!validCountries.has(coin.country) && !validCountriesEn.has(coin.country)) return acc;
      const nameText = (coin.name || '').toLowerCase();
      const rarityText = (coin.rarity || '').toLowerCase();
      const appearanceText = (coin.appearance || '').toLowerCase();
      const countryText = (coin.country || '').toLowerCase();
      const matchesSearch = nameText.includes(filter) ||
        rarityText.includes(filter) ||
        appearanceText.includes(filter) ||
        countryText.includes(filter);
      const matchesCountry = country ? coin.country === country : true;
      const matchesRarity = rarity ? coin.rarity === rarity : true;
      const matchesOwned = owned ? (owned === "true" ? coin.owned : !coin.owned) : true;

      if (matchesSearch && matchesCountry && matchesRarity && matchesOwned) {
        if (!acc[coin.country]) acc[coin.country] = [];
        acc[coin.country].push(coin);
      }
      return acc;
    }, {});

    if (sortKey) {
      for (let country in groupedCoins) {
        groupedCoins[country].sort((a, b) => {
          if (sortOrder === 'asc') {
            return a[sortKey] > b[sortKey] ? 1 : -1;
          } else {
            return a[sortKey] < b[sortKey] ? 1 : -1;
          }
        });
      }
    }

    for (const [country, countryCoins] of Object.entries(groupedCoins).sort(([a],[b]) => a.localeCompare(b))) {
      const countryDiv = document.createElement("div");
      countryDiv.className = "country";
      const flag = countryFlag[country] || '';
      const code = countryCode[country];
      const flagHtml = code
        ? `<img class="flag-img" src="https://flagcdn.com/24x18/${code}.png" srcset="https://flagcdn.com/48x36/${code}.png 2x" alt="${country} Flagge">`
        : `<span class="flag">${flag}</span>`;
      countryDiv.innerHTML = `<h2>${flagHtml}${country}</h2>`;

      const grid = document.createElement('div');
      grid.className = 'coin-grid';

      countryCoins.forEach(coin => {
        const coinDiv = document.createElement("div");
        coinDiv.className = `coin ${coin.owned ? 'owned' : 'not-owned'}`;
        const rarityClass = `rarity ${coin.rarity}`;
        const ownedBadgeClass = coin.owned ? 'badge owned' : 'badge not-owned';
        const ownedBadgeText = coin.owned ? 'Im Besitz' : 'Nicht im Besitz';
        let mintedDisplay = '';
        if (coin.minted != null && coin.minted > 0) {
          if (coin.minted >= 1000000) {
            mintedDisplay = ` • Auflage: ${(coin.minted / 1000000).toFixed(0)} Mio.`;
          } else if (coin.minted >= 1000) {
            mintedDisplay = ` • Auflage: ${(coin.minted / 1000).toFixed(0)} Tsd.`;
          } else {
            mintedDisplay = ` • Auflage: ${coin.minted.toLocaleString('de-DE')}`;
          }
        } else {
          mintedDisplay = ' • Auflage: unbekannt';
        }
        const rawImg = (typeof coin.image === 'string' && coin.image.length) ? coin.image : '';
        const placeholderRegex = /(placeholder|coming[_-]?soon|no[-_\s]?image)/i;
        const fileName = rawImg ? rawImg.split('?')[0].split('#')[0].split('/').pop().toLowerCase() : '';
        const looksLikePlaceholderFile = fileName && placeholderRegex.test(fileName);
        const isPlaceholder = !rawImg || looksLikePlaceholderFile;
        const thumb = rawImg || 'https://via.placeholder.com/84';
        const isGeneratedPlaceholder = /via\.placeholder\.com/i.test(thumb);
        const imgClass = (isPlaceholder || isGeneratedPlaceholder) ? 'coin-img is-placeholder' : 'coin-thumb';
        coinDiv.innerHTML = `
            <img src="${thumb}" alt="${coin.name}" loading="lazy" class="${imgClass}">
            <div class="coin-info">
                <div>
                  <div class="title">${coin.name}</div>
                  <div class="meta">${coin.year}${mintedDisplay}</div>
                </div>
                <div class="badges">
                  <span class="badge rarity ${coin.rarity}">${coin.rarity}</span>
                  <span class="${ownedBadgeClass}">${ownedBadgeText}</span>
                </div>
            </div>
        `;
        grid.appendChild(coinDiv);
      });

      if (countryCoins.length > 0) {
        countryDiv.style.display = "block";
        countryDiv.appendChild(grid);
        container.appendChild(countryDiv);
      }
    }
    renderCache.set(cacheKey, container.innerHTML);
    setupCoinThumbs();
  }

  function setupCoinThumbs() {
    document.querySelectorAll('img.coin-thumb, img.coin-img').forEach(img => {
      if (img.classList.contains('is-placeholder')) {
        img.classList.add('loaded');
        return;
      }
      if (img.complete && img.naturalWidth > 0) {
        img.classList.add('loaded');
      } else {
        img.addEventListener('load', () => {
          img.classList.add('loaded');
        }, { once: true });
        img.addEventListener('error', () => {
          img.src = 'https://via.placeholder.com/84';
          img.classList.add('loaded', 'is-placeholder');
        }, { once: true });
      }
    });
  }

  filterIcon.addEventListener('click', () => {
    filterMenu.style.display = filterMenu.style.display === 'block' ? 'none' : 'block';
  });

  sortIcon.addEventListener('click', () => {
    sortMenu.style.display = sortMenu.style.display === 'block' ? 'none' : 'block';
    if (sortMenu.style.display === 'block') {
      const { key, order } = currentSort;
      document.querySelectorAll('.sort-option').forEach(btn => {
        const match = btn.dataset.key === key && btn.dataset.order === order;
        btn.classList.toggle('active', !!match);
      });
    }
  });

  document.addEventListener('click', (event) => {
    const isFilter = event.target.closest('#filter-menu') || event.target.closest('#filter-icon');
    const isSort = event.target.closest('#sort-menu') || event.target.closest('#sort-icon');
    if (!isFilter) filterMenu.style.display = 'none';
    if (!isSort) sortMenu.style.display = 'none';
  });

  document.querySelectorAll('.sort-option').forEach(option => {
    option.addEventListener('click', (event) => {
      const { key, order } = event.target.dataset;
      currentSort = { key, order };
      document.querySelectorAll('.sort-option').forEach(btn => btn.classList.remove('active'));
      event.target.classList.add('active');
      renderCoins(searchInput.value.toLowerCase(), countryFilter.value, rarityFilter.value, ownedFilter.value, key, order);
      sortMenu.style.display = 'none';
    });
  });

  function debounce(fn, delay) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), delay);
    };
  }
  const handleSearch = debounce((value) => {
    renderCoins(value.toLowerCase(), countryFilter.value, rarityFilter.value, ownedFilter.value, currentSort.key, currentSort.order);
  }, 250);
  searchInput.addEventListener('input', (event) => handleSearch(event.target.value));

  [countryFilter, rarityFilter, ownedFilter].forEach(filter => {
    filter.addEventListener('change', () => {
      renderCoins(searchInput.value.toLowerCase(), countryFilter.value, rarityFilter.value, ownedFilter.value, currentSort.key, currentSort.order);
    });
  });

  fetchCoins();
});