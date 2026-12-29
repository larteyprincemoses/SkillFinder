// 1. Get the parts of the page we need
const form = document.querySelector('.search');
const skillBox = document.getElementById('skill');
const placeBox = document.getElementById('place');
const message = document.getElementById('message');
const list = document.querySelector('.cards');
const cards = Array.from(document.querySelectorAll('.card'));
const buttons = document.querySelectorAll('.categories button');

let category = 'All';

// 2. Show only the cards that match
function filterCards() {
  const skill = skillBox.value.trim().toLowerCase();
  const place = placeBox.value.trim().toLowerCase();
  let found = 0;

  cards.forEach(function (card) {
    const matches =
      (category === 'All' || card.dataset.category === category) &&
      card.textContent.toLowerCase().includes(skill) &&
      card.dataset.town.includes(place);
    card.hidden = !matches;
    if (matches) found++;
  });

  message.textContent = found ? '' : 'No one found. Try another skill or area.';
}

// 3. Distance in kilometres between two points (Haversine formula)
function distance(lat1, lng1, lat2, lng2) {
  const rad = Math.PI / 180;
  const a =
    Math.sin((lat2 - lat1) * rad / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) *
    Math.sin((lng2 - lng1) * rad / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}

// 4. Put the nearest people first
function sortByNearest() {
  if (!navigator.geolocation) return;

  navigator.geolocation.getCurrentPosition(function (position) {
    const lat = position.coords.latitude;
    const lng = position.coords.longitude;
    const far = function (card) {
      // People without a saved location go to the end
      if (!card.dataset.lat) return 100000;
      return distance(lat, lng, Number(card.dataset.lat), Number(card.dataset.lng));
    };
    cards.sort(function (a, b) { return far(a) - far(b); });
    cards.forEach(function (card) { list.appendChild(card); });
    if (!cards.every(function (card) { return card.hidden; })) {
      message.textContent = 'Nearest people are shown first.';
    }
  }, function () {
    message.textContent = 'Location is off. Type a town to search by area.';
  });
}

// 5. Respond to what the user does
form.addEventListener('submit', function (event) {
  event.preventDefault();
  filterCards();
  if (placeBox.value.trim() === '') sortByNearest();
  document.getElementById('people').scrollIntoView();
});

skillBox.addEventListener('input', filterCards);

buttons.forEach(function (button) {
  button.addEventListener('click', function () {
    category = button.textContent;
    filterCards();
  });
});

// 6. Load approved people from the database
function addCard(person) {
  const card = document.createElement('article');
  card.className = 'card';
  card.dataset.category = person.category;
  card.dataset.town = person.town.toLowerCase();
  if (person.lat !== null) {
    card.dataset.lat = person.lat;
    card.dataset.lng = person.lng;
  }

  // textContent keeps typed text from running as code
  const add = function (tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    card.appendChild(element);
    return element;
  };
  add('h2', person.name);
  add('p', person.skill + ' · ' + person.town);
  add('p', person.about);
  add('a', 'Call ' + person.phone).href = 'tel:' + person.phone;

  list.appendChild(card);
  cards.push(card);
}

async function loadPeople() {
  try {
    const response = await fetch(SUPABASE_URL + '/rest/v1/providers?select=*', {
      headers: { apikey: SUPABASE_KEY }
    });
    if (!response.ok) throw new Error('Status ' + response.status);
    const people = await response.json();
    people.forEach(addCard);
    filterCards();
  } catch (error) {
    console.error(error);
    message.textContent = 'Could not load people. Check your internet.';
  }
}

loadPeople();
