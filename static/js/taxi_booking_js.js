(() => {
  let map, pickupMarker, dropMarker;
  let pickupCoords = null, dropCoords = null;
  let pickupAddress = '', dropAddress = '';
  let currentStep = 'pickup';

  // Initialize map
  function initMap() {
    map = L.map('map').setView([28.6139, 77.2090], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    map.on('click', function(e) {
      const { lat, lng } = e.latlng;

      if (currentStep === 'pickup') {
        setPickupLocation(lat, lng);
      } else {
        setDropLocation(lat, lng);
      }
    });
  }

  // Geocoding functions
  async function reverseGeocode(lat, lng) {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`);
      const data = await response.json();
      return data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    } catch (error) {
      console.error('Reverse geocoding failed:', error);
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
  }

  async function forwardGeocode(address) {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=5&countrycodes=in`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Forward geocoding failed:', error);
      return [];
    }
  }

  // Set pickup location
  async function setPickupLocation(lat, lng, address = null) {
    pickupCoords = { lat, lng };

    if (pickupMarker) map.removeLayer(pickupMarker);

    pickupMarker = L.marker([lat, lng], {
      icon: L.divIcon({
        className: 'pickup-marker',
        html: '<div style="background: #007BFF; color: white; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; font-weight: bold; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">📍</div>'
      })
    }).addTo(map);

    if (!address) {
      pickupAddress = await reverseGeocode(lat, lng);
    } else {
      pickupAddress = address;
    }

    document.getElementById('pickupLocation').value = pickupAddress;
    document.getElementById('pickupCoords').value = JSON.stringify({lat, lng});
    document.getElementById('pickupAddress').value = pickupAddress;
    document.getElementById('fromDisplay').textContent = pickupAddress;

    currentStep = 'drop';
    updateInstructions();

    if (dropCoords) calculateDistance();
  }

  // Set drop location
  async function setDropLocation(lat, lng, address = null) {
    dropCoords = { lat, lng };

    if (dropMarker) map.removeLayer(dropMarker);

    dropMarker = L.marker([lat, lng], {
      icon: L.divIcon({
        className: 'drop-marker',
        html: '<div style="background: #dc3545; color: white; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; font-weight: bold; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">🎯</div>'
      })
    }).addTo(map);

    if (!address) {
      dropAddress = await reverseGeocode(lat, lng);
    } else {
      dropAddress = address;
    }

    document.getElementById('dropLocation').value = dropAddress;
    document.getElementById('dropCoords').value = JSON.stringify({lat, lng});
    document.getElementById('dropAddress').value = dropAddress;
    document.getElementById('toDisplay').textContent = dropAddress;

    calculateDistance();
  }

  // Update map instructions
  function updateInstructions() {
    const instructions = document.querySelector('.map-instructions');
    if (currentStep === 'pickup') {
      instructions.innerHTML = `
        <p><strong>Step 1:</strong> Set your pickup location</p>
        <p>🔍 Type in the pickup box above or click on the map</p>
      `;
    } else {
      instructions.innerHTML = `
        <p><strong>Step 2:</strong> Set your destination</p>
        <p>🎯 Type in the destination box above or click on the map</p>
      `;
    }
  }

  // Calculate distance and fare
  function calculateDistance() {
    if (!pickupCoords || !dropCoords) return;

    const R = 6371;
    const dLat = (dropCoords.lat - pickupCoords.lat) * Math.PI / 180;
    const dLon = (dropCoords.lng - pickupCoords.lng) * Math.PI / 180;

    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(pickupCoords.lat * Math.PI / 180) * Math.cos(dropCoords.lat * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;

    updateFare(distance);

    if (pickupMarker && dropMarker) {
      const group = new L.featureGroup([pickupMarker, dropMarker]);
      map.fitBounds(group.getBounds().pad(0.1));
    }
  }

  // Update fare calculation
  function updateFare(distance) {
    const carTypeSelect = document.getElementById('carType');
    const selectedOption = carTypeSelect.options[carTypeSelect.selectedIndex];
    const rate = selectedOption ? parseFloat(selectedOption.dataset.rate) : 0;

    document.getElementById('distanceDisplay').textContent = `${distance.toFixed(1)} km`;

    if (rate > 0) {
      const fare = Math.round(distance * rate);
      document.getElementById('fareDisplay').textContent = `₹ ${fare}`;
      document.getElementById('carTypeDisplay').textContent = selectedOption.text;
      document.getElementById('estimatedFare').value = fare;
    } else {
      document.getElementById('fareDisplay').textContent = 'Select car type';
      document.getElementById('carTypeDisplay').textContent = 'Select car type';
    }

    document.getElementById('totalDistance').value = distance.toFixed(2);
    document.getElementById('journeySummary').style.display = 'block';

    checkFormValidity();
  }

  // Search functionality
  async function searchLocation(query, suggestionsContainer) {
    if (query.length < 3) {
      suggestionsContainer.style.display = 'none';
      return;
    }

    const results = await forwardGeocode(query);

    suggestionsContainer.innerHTML = '';

    if (results.length > 0) {
      results.forEach(result => {
        const suggestionDiv = document.createElement('div');
        suggestionDiv.className = 'search-suggestion';
        suggestionDiv.innerHTML = `
          <div class="suggestion-main">${result.display_name.split(',')[0]}</div>
          <div class="suggestion-detail">${result.display_name}</div>
        `;

        suggestionDiv.addEventListener('click', () => {
          const lat = parseFloat(result.lat);
          const lng = parseFloat(result.lon);

          if (suggestionsContainer.id === 'pickupSuggestions') {
            setPickupLocation(lat, lng, result.display_name);
            map.setView([lat, lng], 15);
          } else {
            setDropLocation(lat, lng, result.display_name);
            map.setView([lat, lng], 15);
          }

          suggestionsContainer.style.display = 'none';
        });

        suggestionsContainer.appendChild(suggestionDiv);
      });

      suggestionsContainer.style.display = 'block';
    } else {
      suggestionsContainer.style.display = 'none';
    }
  }

  // Check form validity
  function checkFormValidity() {
    const form = document.getElementById('taxiBookingForm');
    const requiredInputs = form.querySelectorAll('input[required], select[required]');
    let allValid = pickupCoords && dropCoords;

    requiredInputs.forEach(input => {
      if (!input.value.trim()) allValid = false;
    });

    const bookBtn = document.getElementById('bookTaxiBtn');
    bookBtn.disabled = !allValid;

    if (allValid) {
      bookBtn.innerHTML = `
        <span class="btn-icon">🚖</span>
        <span class="btn-text">Confirm Booking - ${document.getElementById('fareDisplay').textContent}</span>
      `;
    } else {
      bookBtn.innerHTML = `
        <span class="btn-icon">🚖</span>
        <span class="btn-text">Complete Details to Book</span>
      `;
    }
  }

  // Get current location
  function getCurrentLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          map.setView([lat, lng], 15);
          setPickupLocation(lat, lng);
        },
        (error) => {
          alert('Unable to get current location. Please search manually or click on the map.');
        }
      );
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  }

  // Chatbot functionality
  function initChatbot() {
    const chatbotBtn = document.querySelector('.chatbot-btn');
    const chatbotPopup = document.getElementById('chatbotPopup');
    const closeChatbot = document.getElementById('closeChatbot');
    const chatbotForm = document.getElementById('chatbotForm');
    const chatbotInput = document.getElementById('chatbotInput');
    const chatbotMessages = document.getElementById('chatbotMessages');

    if (!chatbotBtn || !chatbotPopup) return;

    chatbotBtn.addEventListener('click', () => {
      chatbotPopup.classList.add('open');
      chatbotInput.focus();
    });

    closeChatbot.addEventListener('click', () => {
      chatbotPopup.classList.remove('open');
    });

    function addMessage(text, sender) {
      const messageDiv = document.createElement('div');
      messageDiv.classList.add('chat-message', `chatbot-${sender}`);
      messageDiv.textContent = text;
      chatbotMessages.appendChild(messageDiv);
      chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }

    function getBotResponse(message) {
      const msg = message.toLowerCase().trim();

      if (msg.includes('search') || msg.includes('location') || msg.includes('address')) {
        return 'To search for locations: Type the place name in pickup or destination boxes and press Enter. You can also click "Use Current Location" for pickup or click directly on the map.';
      }
      if (msg.includes('fare') || msg.includes('cost') || msg.includes('price')) {
        return 'Our taxi fares vary by car type: Hatchback (₹12/km), Sedan (₹15/km), SUV (₹20/km), Premium (₹25/km). The fare is calculated based on distance between your locations.';
      }
      if (msg.includes('book') || msg.includes('confirm')) {
        return 'To book: 1) Set pickup and destination 2) Fill your details 3) Select car type 4) Click "Confirm Booking". The fare will be calculated automatically!';
      }
      if (msg.includes('hello') || msg.includes('hi')) {
        return 'Hello! I can help you with location search, fare calculation, and booking process. What would you like to know?';
      }
      return 'I can help you with location search, fare calculation, car types, and the booking process. What would you like to know?';
    }

    chatbotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const message = chatbotInput.value.trim();
      if (!message) return;

      addMessage(message, 'user');
      chatbotInput.value = '';

      setTimeout(() => {
        const response = getBotResponse(message);
        addMessage(response, 'bot');
      }, 500);
    });
  }

  // Initialize everything
  document.addEventListener('DOMContentLoaded', () => {
    initMap();
    initChatbot();

    // Event listeners
    document.getElementById('useCurrentLocation').addEventListener('click', getCurrentLocation);

    // Location search
    const pickupInput = document.getElementById('pickupLocation');
    const dropInput = document.getElementById('dropLocation');
    const pickupSuggestions = document.getElementById('pickupSuggestions');
    const dropSuggestions = document.getElementById('dropSuggestions');

    let pickupTimeout, dropTimeout;

    pickupInput.addEventListener('input', (e) => {
      clearTimeout(pickupTimeout);
      pickupTimeout = setTimeout(() => {
        searchLocation(e.target.value, pickupSuggestions);
      }, 300);
    });

    pickupInput.addEventListener('keypress', async (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const results = await forwardGeocode(e.target.value);
        if (results.length > 0) {
          const result = results[0];
          setPickupLocation(parseFloat(result.lat), parseFloat(result.lon), result.display_name);
          map.setView([result.lat, result.lon], 15);
          pickupSuggestions.style.display = 'none';
        }
      }
    });

    dropInput.addEventListener('input', (e) => {
      clearTimeout(dropTimeout);
      dropTimeout = setTimeout(() => {
        searchLocation(e.target.value, dropSuggestions);
      }, 300);
    });

    dropInput.addEventListener('keypress', async (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const results = await forwardGeocode(e.target.value);
        if (results.length > 0) {
          const result = results[0];
          setDropLocation(parseFloat(result.lat), parseFloat(result.lon), result.display_name);
          map.setView([result.lat, result.lon], 15);
          dropSuggestions.style.display = 'none';
        }
      }
    });

    // Hide suggestions when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-container')) {
        pickupSuggestions.style.display = 'none';
        dropSuggestions.style.display = 'none';
      }
    });

    // Car type change
    document.getElementById('carType').addEventListener('change', () => {
      if (pickupCoords && dropCoords) {
        calculateDistance();
      }
    });

    // Form validation
    const form = document.getElementById('taxiBookingForm');
    const inputs = form.querySelectorAll('input, select');
    inputs.forEach(input => {
      input.addEventListener('input', checkFormValidity);
      input.addEventListener('change', checkFormValidity);
    });
  });

})();
