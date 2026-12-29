const form = document.getElementById('register');
const result = document.getElementById('result');
const locate = document.getElementById('locate');
const locationStatus = document.getElementById('location-status');

// Stays empty unless the person shares their location
let coords = null;

locate.addEventListener('click', function () {
  if (!navigator.geolocation) {
    locationStatus.textContent = 'Your browser cannot find your location.';
    return;
  }

  locationStatus.textContent = 'Finding your location...';

  navigator.geolocation.getCurrentPosition(function (position) {
    coords = { lat: position.coords.latitude, lng: position.coords.longitude };
    locationStatus.textContent = 'Location added.';
  }, function () {
    locationStatus.textContent = 'Location not shared. Your town will be used.';
  });
});

form.addEventListener('submit', async function (event) {
  event.preventDefault(); // stop the page from reloading

  // Reject boxes that contain only spaces
  const boxes = ['name', 'skill', 'town', 'about'];
  const empty = boxes.some(function (id) {
    return document.getElementById(id).value.trim() === '';
  });

  if (empty) {
    result.textContent = 'Please fill in every box.';
    return;
  }

  const value = function (id) {
    return document.getElementById(id).value.trim();
  };
  const person = {
    name: value('name'),
    phone: value('phone'),
    skill: value('skill'),
    category: value('category'),
    town: value('town'),
    about: value('about'),
    lat: coords ? coords.lat : null,
    lng: coords ? coords.lng : null
  };

  const button = form.querySelector('[type="submit"]');
  button.disabled = true; // prevents double registration
  result.textContent = 'Saving...';

  try {
    const response = await fetch(SUPABASE_URL + '/rest/v1/providers', {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify(person)
    });
    if (!response.ok) throw new Error('Status ' + response.status);
    form.reset();
    coords = null;
    locationStatus.textContent = '';
    result.textContent = 'Thank you! Your profile will appear after approval.';
  } catch (error) {
    console.error(error);
    result.textContent = 'Could not save. Check your internet and try again.';
  }
  button.disabled = false;
});
