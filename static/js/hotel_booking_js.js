(() => {
  // Chatbot controls
  const chatbotBtn = document.querySelector(".chatbot-btn");
  const chatbotPopup = document.getElementById("chatbotPopup");
  const closeChatbotBtn = document.getElementById("closeChatbot");
  const chatbotMessages = document.getElementById("chatbotMessages");
  const chatbotForm = document.getElementById("chatbotForm");
  const chatbotInput = document.getElementById("chatbotInput");

  chatbotBtn.addEventListener("click", () => {
    chatbotPopup.classList.add("open");
    chatbotPopup.setAttribute("aria-hidden", "false");
    chatbotInput.focus();
  });

  closeChatbotBtn.addEventListener("click", () => {
    chatbotPopup.classList.remove("open");
    chatbotPopup.setAttribute("aria-hidden", "true");
  });

  function addMessage(text, sender) {
    const messageDiv = document.createElement("div");
    messageDiv.classList.add("chat-message", sender === "user" ? "chatbot-user" : "chatbot-bot");
    const messageContent = document.createElement("p");
    messageContent.textContent = text;
    messageDiv.appendChild(messageContent);
    const timestamp = document.createElement("span");
    timestamp.classList.add("chat-timestamp");
    const time = new Date();
    timestamp.textContent = time.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    messageDiv.appendChild(timestamp);
    chatbotMessages.appendChild(messageDiv);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  }

  function botReply(message) {
    const msg = message.toLowerCase().trim();
    if (msg === "") return "Please type something to start the chat.";
    if (msg.includes("hello") || msg.includes("hi")) return "Hello! How can I assist you with your hotel booking today?";
    if (msg.includes("book")) return "Great! Please tell me your preferred location and check-in/check-out dates.";
    if (msg.includes("taxi")) return "I can help with taxi bookings. Where would you like to be picked up from?";
    if (msg.includes("thank")) return "You're welcome! Let me know if you need anything else.";
    if (msg.includes("price")) return "We offer hotels in a range of prices from budget to luxury. Any preference?";
    if (msg.includes("star")) return "You can filter hotels by star rating: 3, 4, or 5 stars.";
    if (msg.includes("food") || msg.includes("veg") || msg.includes("non-veg")) return "Many hotels offer Veg, Non-Veg, or Both food options. Use the 'Food' filter above!";
    return "Sorry, I didn't understand that. Could you please rephrase?";
  }

  chatbotForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const userMessage = chatbotInput.value.trim();
    if (!userMessage) return;
    addMessage(userMessage, "user");
    chatbotInput.value = "";
    chatbotInput.disabled = true;
    setTimeout(() => {
      const reply = botReply(userMessage);
      addMessage(reply, "bot");
      chatbotInput.disabled = false;
      chatbotInput.focus();
    }, 800);
  });

  // ------------ Hotel filtering functionality ------------
  const filters = {
    location: document.getElementById("filterLocation"),
    price: document.getElementById("filterPrice"),
    stars: document.getElementById("filterStars"),
    type: document.getElementById("filterType"),
    food: document.getElementById("filterFood"),
  };

  const hotelsContainer = document.getElementById("hotelsContainer");
  const hotelCards = Array.from(hotelsContainer.querySelectorAll(".hotel-card"));

  function filterHotels() {
    const locationVal = filters.location.value.trim().toLowerCase();
    const priceVal = filters.price.value;
    const starsVal = filters.stars.value;
    const typeVal = filters.type.value;
    const foodVal = filters.food.value;

    hotelCards.forEach(card => {
      const cardLocation = card.getAttribute("data-location") || "";
      const cardPrice = card.getAttribute("data-price") || "";
      const cardStars = card.getAttribute("data-stars") || "";
      const cardType = card.getAttribute("data-type") || "";
      const cardFood = card.getAttribute("data-food") || "";

      const matchesLocation = locationVal === "" || cardLocation.includes(locationVal);
      const matchesPrice = priceVal === "" || cardPrice === priceVal;
      const matchesStars = starsVal === "" || cardStars === starsVal;
      const matchesType = typeVal === "" || cardType === typeVal;
      const matchesFood = foodVal === "" || cardFood === foodVal;

      card.style.display = (matchesLocation && matchesPrice && matchesStars && matchesType && matchesFood) ? "" : "none";
    });
  }

  Object.values(filters).forEach(input => {
    input.addEventListener("input", filterHotels);
  });

  // *** Updated Book Now functionality: redirect to /checkout page ***
  hotelsContainer.querySelectorAll('.book-btn').forEach(button => {
    button.addEventListener('click', () => {
      const hotelName = button.closest('.hotel-card').querySelector('h3').textContent;
      // Redirect to Flask checkout route with hotel name as URL param
      window.location.href = `/checkout?hotel=${encodeURIComponent(hotelName)}`;
    });
  });

})();
