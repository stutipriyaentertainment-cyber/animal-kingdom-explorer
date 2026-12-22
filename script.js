/* ==========================================================
   WildWorld — Interactive Explorer Script
   Handles filtering, species data chart/table, Google Maps
   destination switcher, photo lightbox, and kids quiz.
   ========================================================== */

// ---------------- Navbar Scroll & Mobile Toggle ----------------
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

navToggle?.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

navLinks?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// ---------------- Vertebrate / Invertebrate Filter ----------------
const filterButtons = document.querySelectorAll('.filter-btn');
const animalCards = document.querySelectorAll('.animal-card');

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;

    animalCards.forEach(card => {
      const group = card.dataset.group;
      const subtype = card.dataset.subtype;
      if (filter === 'all' || group === filter || subtype === filter) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// Jump from animal card directly to matching Google Maps destination
document.querySelectorAll('.visit-jump').forEach(btn => {
  btn.addEventListener('click', () => {
    const destId = btn.dataset.dest;
    if (destId) {
      selectDestination(destId);
      document.getElementById('visit-maps').scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// ---------------- Species Phylum Data (Kiddle / 2013 Table) ----------------
const phylumData = [
  { phylum: 'Arthropods', count: 1257000, land: '1,000,000 (insects)', sea: '>40,000 (Malacostraca)', freshwater: '94,000', free: 'Yes', parasitic: '>45,000', isTop: true },
  { phylum: 'Molluscs', count: 85000, land: '35,000', sea: '60,000', freshwater: '5,000–12,000', free: 'Yes', parasitic: '>5,600' },
  { phylum: 'Chordates', count: 65000, land: '23,000', sea: '13,000', freshwater: '18,000', free: 'Yes', parasitic: '40 (catfish)' },
  { phylum: 'Platyhelminthes', count: 29500, land: 'Yes', sea: 'Yes', freshwater: '1,300', free: 'Yes', parasitic: '>40,000' },
  { phylum: 'Nematodes', count: 25000, land: 'Yes (soil)', sea: '4,000', freshwater: '2,000', free: '11,000', parasitic: '14,000' },
  { phylum: 'Annelids', count: 17000, land: 'Yes (soil)', sea: 'Yes', freshwater: '1,750', free: 'Yes', parasitic: '400' },
  { phylum: 'Cnidaria', count: 16000, land: '—', sea: 'Yes', freshwater: 'Yes (few)', free: 'Yes', parasitic: '>1,350 (Myxozoa)' },
  { phylum: 'Sponges', count: 10800, land: '—', sea: 'Yes', freshwater: '200–300', free: 'Yes', parasitic: 'Yes' },
  { phylum: 'Echinoderms', count: 7500, land: '—', sea: '7,500', freshwater: '—', free: 'Yes', parasitic: '—' },
  { phylum: 'Bryozoa', count: 6000, land: '—', sea: 'Yes', freshwater: '60–80', free: 'Yes', parasitic: '—' },
  { phylum: 'Rotifers', count: 2000, land: '—', sea: '>400', freshwater: '2,000', free: 'Yes', parasitic: '—' }
];

const chartContainer = document.getElementById('phylumChart');
const tableBody = document.getElementById('speciesTableBody');
const phylumSearch = document.getElementById('phylumSearch');
let currentScale = 'log';

function renderChart(scaleMode) {
  currentScale = scaleMode;
  const maxVal = 1257000;
  const maxLog = Math.log10(maxVal);

  chartContainer.innerHTML = phylumData.map(item => {
    const pct = scaleMode === 'log'
      ? Math.max(8, (Math.log10(item.count) / maxLog) * 100)
      : Math.max(2, (item.count / maxVal) * 100);
    return `
      <div class="bar-row">
        <div class="bar-label">${item.phylum}</div>
        <div class="bar-track" title="${item.phylum}: ${item.count.toLocaleString()} described species">
          <div class="bar-fill ${item.isTop ? 'arthropod' : ''}" data-width="${pct.toFixed(1)}%"></div>
        </div>
        <div class="bar-val">${item.count.toLocaleString()}</div>
      </div>
    `;
  }).join('');

  requestAnimationFrame(() => {
    chartContainer.querySelectorAll('.bar-fill').forEach(fill => {
      fill.style.width = fill.dataset.width;
    });
  });
}

function renderTable(query = '') {
  const q = query.trim().toLowerCase();
  const rows = phylumData.filter(d =>
    d.phylum.toLowerCase().includes(q) ||
    d.land.toLowerCase().includes(q) ||
    d.sea.toLowerCase().includes(q) ||
    d.freshwater.toLowerCase().includes(q)
  );

  tableBody.innerHTML = rows.map(item => `
    <tr>
      <td><strong>${item.phylum}</strong></td>
      <td class="num-cell">${item.count.toLocaleString()}</td>
      <td>${item.land}</td>
      <td>${item.sea}</td>
      <td>${item.freshwater}</td>
      <td>${item.free === 'Yes' ? '<span class="yes-badge">Yes</span>' : item.free}</td>
      <td>${item.parasitic}</td>
    </tr>
  `).join('') || `<tr><td colspan="7" style="text-align:center;color:var(--ink-muted);padding:1.5rem;">No matching animal group found.</td></tr>`;
}

document.querySelectorAll('.scale-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.scale-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderChart(btn.dataset.scale);
  });
});

phylumSearch?.addEventListener('input', e => renderTable(e.target.value));

renderChart('log');
renderTable();

// ---------------- Google Maps Destinations ----------------
const destinations = {
  gombe: {
    title: 'Gombe Stream National Park',
    location: 'Kigoma Region, Tanzania',
    query: 'Gombe Stream National Park Tanzania',
    zoom: 12,
    description: 'Featured directly in our Animal Facts guide! Famous for its wild eastern chimpanzee family groups along Lake Tanganyika, where males stay with their group while females often move to neighboring groups.',
    animals: 'Chimpanzees, Baboons, Forest Birds, Dragonflies',
    bestTime: 'May – October (Dry Season)',
    entry: 'TANAPA Park Permit + Boat Access',
    family: 'Ages 12+ (guided forest trek)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Gombe+Stream+National+Park+Tanzania',
    photosUrl: 'https://www.google.com/maps/search/?api=1&query=Gombe+Stream+National+Park+Tanzania+photos',
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Gombe+Stream+National+Park+Tanzania'
  },
  serengeti: {
    title: 'Serengeti National Park',
    location: 'East African Savannah, Tanzania',
    query: 'Serengeti National Park Tanzania',
    zoom: 10,
    description: 'Explore the iconic East African savannah mentioned in the article. Home to African bush elephants (up to 12.25 tons!), lions, giraffes, zebras, and thousands of migrating herbivores and carnivores.',
    animals: 'African Bush Elephants, Lions, Zebras, Eagles',
    bestTime: 'June – October',
    entry: 'Safari Conservation Fee',
    family: 'All Ages (vehicle safari)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Serengeti+National+Park+Tanzania',
    photosUrl: 'https://www.google.com/maps/search/?api=1&query=Serengeti+National+Park+wildlife+photos',
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Serengeti+National+Park+Tanzania'
  },
  monterey: {
    title: 'Monterey Bay Aquarium',
    location: 'Monterey, California, USA',
    query: 'Monterey Bay Aquarium California',
    zoom: 15,
    description: 'Dive into the world of marine invertebrates and vertebrates! Spot jellyfish, squid (molluscs), crabs (crustaceans), deep-sea creatures, and learn about blue whales visiting the Monterey Bay canyon.',
    animals: 'Jellyfish, Molluscs, Fish, Sea Otters, Whales (bay)',
    bestTime: 'Year-round (Whales: Apr–Nov)',
    entry: 'Timed Public Ticket',
    family: 'Top Pick for Kids & Families',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Monterey+Bay+Aquarium+California',
    photosUrl: 'https://www.google.com/maps/search/?api=1&query=Monterey+Bay+Aquarium+animals+photos',
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Monterey+Bay+Aquarium+California'
  },
  sandiego: {
    title: 'San Diego Zoo',
    location: 'Balboa Park, San Diego, USA',
    query: 'San Diego Zoo California',
    zoom: 15,
    description: 'One of the world’s largest zoological parks caring for over 12,000 animals across mammals, birds, reptiles, amphibians, fish, and insects — an ideal real-life classroom for vertebrates and invertebrates.',
    animals: 'Elephants, Tree Frogs, Snakes, Birds, Insects',
    bestTime: 'Year-round (mild climate)',
    entry: 'General Admission / Passes',
    family: 'Top Pick for Kids & Strollers',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=San+Diego+Zoo+California',
    photosUrl: 'https://www.google.com/maps/search/?api=1&query=San+Diego+Zoo+animals+photos',
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=San+Diego+Zoo+California'
  },
  burgess: {
    title: 'Burgess Shale — Yoho National Park',
    location: 'British Columbia, Canada',
    query: 'Yoho National Park Burgess Shale Canada',
    zoom: 11,
    description: 'See where scientists discovered fossils of Anomalocaris canadensis from the Cambrian explosion (539 million years ago)! Guided hikes reveal ancient rock beds preserved in the Canadian Rockies.',
    animals: 'Cambrian Fossils (Anomalocaris), Mountain Wildlife',
    bestTime: 'July – September (guided season)',
    entry: 'Parks Canada Pass + Guided Hike',
    family: 'Ages 8+ (scenic visitor center for all)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Yoho+National+Park+Burgess+Shale+Canada',
    photosUrl: 'https://www.google.com/maps/search/?api=1&query=Yoho+National+Park+Canada+photos',
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Yoho+National+Park+Canada'
  },
  smithsonian: {
    title: 'Smithsonian Museum of Natural History',
    location: 'Washington, D.C., USA',
    query: 'Smithsonian National Museum of Natural History Washington DC',
    zoom: 16,
    description: 'Stand underneath a life-size 94-foot blue whale model in the Sant Ocean Hall, explore real Ediacaran & Cambrian fossils, and visit the Insect Zoo to see live arthropods up close — completely free for the public!',
    animals: 'Blue Whale Model, Fossils, Live Insects, Corals',
    bestTime: 'Year-round (Open daily)',
    entry: 'FREE Public Admission',
    family: 'Top Pick for All Ages',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Smithsonian+National+Museum+of+Natural+History+Washington+DC',
    photosUrl: 'https://www.google.com/maps/search/?api=1&query=Smithsonian+National+Museum+of+Natural+History+photos',
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Smithsonian+National+Museum+of+Natural+History+Washington+DC'
  }
};

let activeDestId = 'gombe';
let activeMapType = 'h'; // 'm' = map, 'h' = satellite hybrid

const mapIframe = document.getElementById('googleMapFrame');
const mapTitle = document.getElementById('mapTitle');
const destDesc = document.getElementById('destDesc');
const destAnimals = document.getElementById('destAnimals');
const destBestTime = document.getElementById('destBestTime');
const destEntry = document.getElementById('destEntry');
const destFamily = document.getElementById('destFamily');
const btnOpenMaps = document.getElementById('btnOpenMaps');
const btnViewPhotos = document.getElementById('btnViewPhotos');
const btnDirections = document.getElementById('btnDirections');

function updateMapIframe() {
  const d = destinations[activeDestId];
  const q = encodeURIComponent(d.query);
  mapIframe.src = `https://maps.google.com/maps?q=${q}&t=${activeMapType}&z=${d.zoom}&ie=UTF8&iwloc=&output=embed`;
}

function selectDestination(id) {
  if (!destinations[id]) return;
  activeDestId = id;
  const d = destinations[id];

  document.querySelectorAll('.dest-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.dest === id);
  });

  mapTitle.textContent = `${d.title} — ${d.location}`;
  destDesc.textContent = d.description;
  destAnimals.textContent = d.animals;
  destBestTime.textContent = d.bestTime;
  destEntry.textContent = d.entry;
  destFamily.textContent = d.family;
  btnOpenMaps.href = d.mapsUrl;
  btnViewPhotos.href = d.photosUrl;
  btnDirections.href = d.directionsUrl;

  updateMapIframe();
}

document.querySelectorAll('.dest-btn').forEach(btn => {
  btn.addEventListener('click', () => selectDestination(btn.dataset.dest));
});

document.querySelectorAll('.map-view-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.map-view-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeMapType = btn.dataset.type;
    updateMapIframe();
  });
});

// Initialize default map
selectDestination('gombe');

// ---------------- Photo Lightbox ----------------
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxClose = document.getElementById('lightboxClose');

document.querySelectorAll('.gallery-item').forEach(item => {
  item.addEventListener('click', () => {
    const img = item.querySelector('img');
    const caption = item.querySelector('.gallery-caption').textContent;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = caption;
    lightbox.classList.add('open');
  });
});

function closeLightbox() {
  lightbox.classList.remove('open');
}

lightboxClose?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLightbox();
});

// ---------------- Kids Animal Explorer Quiz ----------------
const quizData = [
  {
    q: 'What is the largest animal ever known to have lived on Earth?',
    options: ['African bush elephant', 'Blue whale', 'Anomalocaris', 'Great white shark'],
    answer: 1,
    fact: 'Correct! The blue whale can grow up to 110 feet long (longer than 3 school buses!) and weigh 190 tons.'
  },
  {
    q: 'Which big group of animals has a backbone (or spine)?',
    options: ['Invertebrates', 'Vertebrates', 'Arthropods', 'Molluscs'],
    answer: 1,
    fact: 'Yes! Vertebrates — like fish, amphibians, reptiles, birds, and mammals — all have a backbone.'
  },
  {
    q: 'About how many insect species have scientists described so far?',
    options: ['About 10,000', 'About 85,000', 'About 1.05 million', 'About 65,000'],
    answer: 2,
    fact: 'Amazing! Insects are the most numerous animal group, with roughly 1.05 million described species.'
  },
  {
    q: 'What is the scientific study of animals called?',
    options: ['Botany', 'Zoology', 'Geology', 'Astronomy'],
    answer: 1,
    fact: 'Right! Zoology is the study of animals, and ethology is the study of animal behavior.'
  },
  {
    q: 'How old are the oldest animal fossils found on Earth?',
    options: ['About 60,000 years', 'About 2 million years', 'About 65 million years', 'About 600 million years'],
    answer: 3,
    fact: 'Spot on! The oldest animal fossils come from the Ediacaran period, roughly 600 million years ago.'
  }
];

let quizIndex = 0;
let quizScore = 0;

const quizProgress = document.getElementById('quizProgress');
const quizScoreEl = document.getElementById('quizScore');
const quizQuestion = document.getElementById('quizQuestion');
const quizOptions = document.getElementById('quizOptions');
const quizFeedback = document.getElementById('quizFeedback');
const quizNextBtn = document.getElementById('quizNextBtn');

function renderQuiz() {
  if (quizIndex >= quizData.length) {
    quizProgress.textContent = 'Quiz Complete!';
    quizScoreEl.textContent = `Final Score: ${quizScore} / ${quizData.length}`;
    quizQuestion.textContent =
      quizScore === quizData.length
        ? 'Perfect! You are a Junior Zoologist!'
        : quizScore >= 3
        ? 'Great job, Animal Explorer!'
        : 'Nice try! Explore the facts above and play again.';
    quizOptions.innerHTML = '';
    quizFeedback.textContent = 'Share what you learned or plan a visit to a real zoo, aquarium, or national park on the map above.';
    quizNextBtn.textContent = 'Play Again';
    quizNextBtn.style.display = 'inline-flex';
    return;
  }

  const item = quizData[quizIndex];
  quizProgress.textContent = `Question ${quizIndex + 1} of ${quizData.length}`;
  quizScoreEl.textContent = `Score: ${quizScore}`;
  quizQuestion.textContent = item.q;
  quizFeedback.textContent = '';
  quizNextBtn.style.display = 'none';

  quizOptions.innerHTML = item.options.map((opt, idx) =>
    `<button class="quiz-opt" data-idx="${idx}">${opt}</button>`
  ).join('');

  quizOptions.querySelectorAll('.quiz-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      const chosen = Number(btn.dataset.idx);
      quizOptions.querySelectorAll('.quiz-opt').forEach(b => b.disabled = true);

      if (chosen === item.answer) {
        btn.classList.add('correct');
        quizScore++;
        quizScoreEl.textContent = `Score: ${quizScore}`;
        quizFeedback.textContent = item.fact;
      } else {
        btn.classList.add('wrong');
        quizOptions.querySelectorAll('.quiz-opt')[item.answer].classList.add('correct');
        quizFeedback.textContent = `Not quite! ${item.fact}`;
      }

      quizNextBtn.textContent = quizIndex === quizData.length - 1 ? 'See Results' : 'Next Question →';
      quizNextBtn.style.display = 'inline-flex';
    });
  });
}

quizNextBtn?.addEventListener('click', () => {
  if (quizIndex >= quizData.length) {
    quizIndex = 0;
    quizScore = 0;
  } else {
    quizIndex++;
  }
  renderQuiz();
});

renderQuiz();
