const storageName = "wardahOrders";
const cartStorageName = "wardahCart";
const favoritesStorageName = "wardahFavorites";
const themeStorageName = "wardahTheme";

let orders = JSON.parse(localStorage.getItem(storageName)) || [];
let cart = JSON.parse(localStorage.getItem(cartStorageName)) || [];
let favorites = JSON.parse(localStorage.getItem(favoritesStorageName)) || [];

function getElement(id) {
  return document.getElementById(id);
}

function showMessage(text, error) {
  const message = getElement("formMessage");
  if (message) {
    message.textContent = text;
    message.classList.toggle("message-error", error);
    message.classList.toggle("message-success", !error && text !== "");
  }
}

function saveOrders() {
  localStorage.setItem(storageName, JSON.stringify(orders));
}

function saveCart() {
  localStorage.setItem(cartStorageName, JSON.stringify(cart));
}

function saveFavorites() {
  localStorage.setItem(favoritesStorageName, JSON.stringify(favorites));
}

function render() {
  const list = getElement("ordersList");
  const emptyText = getElement("ordersEmpty");
  const template = getElement("orderTemplate");

  if (!list || !template) return;

  list.textContent = "";
  const fragment = document.createDocumentFragment();

  orders.forEach(function(order) {
    const item = template.content.cloneNode(true);
    const card = item.querySelector(".saved-order");
    const flower = item.querySelector(".saved-order-flower");
    const details = item.querySelector(".saved-order-summary");
    const removeButton = item.querySelector('[data-action="remove"]');

    flower.textContent = order.flower;
    details.textContent = order.name + " | " + order.date + " | " + order.address;
    card.dataset.id = order.id;
    removeButton.dataset.id = order.id;

    const savedLabel = document.createElement("p");
    savedLabel.textContent = "Saved";
    savedLabel.classList.add("saved-order-note");
    card.append(savedLabel);
    fragment.append(item);
  });

  list.append(fragment);

  if (emptyText) {
    emptyText.textContent = orders.length
      ? "Your orders are saved in this browser."
      : "No saved orders yet.";
  }
}

function renderCart() {
  const count = getElement("cartCount");
  const list = getElement("cartList");
  const empty = getElement("cartEmpty");
  const totalText = getElement("cartTotal");
  const totalItems = cart.reduce(function(sum, item) {
    return sum + item.quantity;
  }, 0);

  if (count) count.textContent = totalItems;
  if (list) {
    list.textContent = "";
    cart.forEach(function(item) {
      const row = document.createElement("div");
      row.classList.add("cart-row");
      const details = document.createElement("span");
      details.textContent = item.name + " × " + item.quantity + " — $" + (item.price * item.quantity);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Remove";
      remove.classList.add("remove-order");
      remove.dataset.action = "remove-cart";
      remove.dataset.name = item.name;
      row.append(details, remove);
      list.append(row);
    });
  }
  if (empty) empty.textContent = totalItems ? "" : "Your cart is empty.";
  if (totalText) {
    const total = cart.reduce(function(sum, item) {
      return sum + item.price * item.quantity;
    }, 0);
    totalText.textContent = totalItems ? "Total: $" + total : "";
  }
}

function renderFavorites() {
  const list = getElement("favoritesList");
  const empty = getElement("favoritesEmpty");
  if (!list) return;

  list.textContent = "";
  favorites.forEach(function(item) {
    const card = document.createElement("article");
    card.classList.add("favorite-item");
    const title = document.createElement("h3");
    title.textContent = item.name;
    const price = document.createElement("p");
    price.textContent = "$" + item.price;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove from favourites";
    remove.classList.add("remove-order");
    remove.dataset.action = "remove-favorite";
    remove.dataset.name = item.name;
    card.append(title, price, remove);
    list.append(card);
  });
  if (empty) empty.textContent = favorites.length ? "" : "Your favourite flowers will appear here.";
}

function setupFlowers() {
  const search = getElement("flowerSearch");
  const catalog = getElement("flowerCatalog");
  if (!catalog) return;

  if (search) {
    search.addEventListener("input", function(e) {
      const word = e.target.value.toLowerCase();
      const cards = catalog.querySelectorAll("[data-flower-card]");
      cards.forEach(function(card) {
        const title = card.querySelector("h3");
        const found = title.textContent.toLowerCase().includes(word);
        card.style.display = found ? "" : "none";
        card.dataset.found = found;
      });
    });
  }

  catalog.addEventListener("click", function(e) {
    const card = e.target.closest("[data-flower-card]");
    if (!card || !catalog.contains(card)) return;

    const title = card.querySelector("h3");
    const description = title.nextElementSibling;
    const name = title.textContent;
    const price = Number(card.querySelector(".price").textContent.replace("$", ""));
    const action = e.target.closest("[data-action]");

    if (!action) {
      card.classList.toggle("flower-highlight");
      card.dataset.selected = card.classList.contains("flower-highlight");
      if (description) description.setAttribute("title", "Selected flower");
      return;
    }

    if (action.dataset.action === "add-cart") {
      const existing = cart.find(function(item) { return item.name === name; });
      if (existing) existing.quantity += 1;
      else cart.push({ name: name, price: price, quantity: 1 });
      saveCart();
      renderCart();
      action.textContent = "Added!";
      return;
    }

    if (action.dataset.action === "favorite") {
      const exists = favorites.some(function(item) { return item.name === name; });
      if (exists) {
        favorites = favorites.filter(function(item) { return item.name !== name; });
        action.textContent = "♡ Favourite";
      } else {
        favorites.push({ name: name, price: price });
        action.textContent = "♥ Saved";
      }
      saveFavorites();
      renderFavorites();
    }
  });

  const favoritesList = getElement("favoritesList");
  if (favoritesList) {
    favoritesList.addEventListener("click", function(e) {
      const button = e.target.closest('[data-action="remove-favorite"]');
      if (!button) return;
      favorites = favorites.filter(function(item) { return item.name !== button.dataset.name; });
      saveFavorites();
      renderFavorites();
      updateFavoriteButtons();
    });
  }

  const cartList = getElement("cartList");
  if (cartList) {
    cartList.addEventListener("click", function(e) {
      const button = e.target.closest('[data-action="remove-cart"]');
      if (!button) return;
      cart = cart.filter(function(item) { return item.name !== button.dataset.name; });
      saveCart();
      renderCart();
    });
  }

  const clearCart = getElement("clearCart");
  if (clearCart) {
    clearCart.addEventListener("click", function() {
      cart = [];
      saveCart();
      renderCart();
    });
  }
}

function updateFavoriteButtons() {
  document.querySelectorAll("[data-flower-card]").forEach(function(card) {
    const name = card.querySelector("h3").textContent;
    const button = card.querySelector('[data-action="favorite"]');
    if (button) button.textContent = favorites.some(function(item) {
      return item.name === name;
    }) ? "♥ Saved" : "♡ Favourite";
  });
}

function setupForm() {
  const form = getElement("orderForm");
  if (!form) return;

  const nameInput = getElement("name");
  const emailInput = getElement("email");
  const firstField = form.children[1];
  if (firstField) firstField.classList.add("form-start");
  if (nameInput && nameInput.parentElement) nameInput.parentElement.dataset.field = "name";

  form.addEventListener("input", function(e) {
    e.target.classList.remove("field-invalid");
    showMessage("", false);
  });

  form.addEventListener("keydown", function(e) {
    if (e.key === "Escape") {
      form.reset();
      form.querySelectorAll(".field-invalid").forEach(function(field) {
        field.classList.remove("field-invalid");
      });
      showMessage("Form cleared.", false);
    }
  });

  form.addEventListener("submit", function(e) {
    e.preventDefault();
    const formData = new FormData(form);
    const name = formData.get("name").trim();
    const email = formData.get("email").trim();
    const phone = formData.get("phone").trim();
    const flower = formData.get("flower");
    const date = formData.get("date");
    const address = formData.get("address").trim();
    const note = formData.get("message").trim();

    let hasError = false;
    ["name", "phone", "date", "address"].forEach(function(id) {
      const field = getElement(id);
      if (!field.value.trim()) {
        field.classList.add("field-invalid");
        hasError = true;
      }
    });

    if (email !== "" && !emailInput.checkValidity()) {
      emailInput.classList.add("field-invalid");
      hasError = true;
    }

    if (hasError) {
      showMessage("Please fill in the required fields and check your email.", true);
      return;
    }

    const newOrder = {
      id: Date.now(),
      name: name,
      email: email,
      phone: phone,
      flower: flower,
      date: date,
      address: address,
      message: note
    };

    orders.push(newOrder);
    saveOrders();
    render();
    showMessage("Your order has been saved.", false);
    form.reset();
  });
}

function setupRemoveButtons() {
  const list = getElement("ordersList");
  if (!list) return;

  list.addEventListener("click", function(e) {
    const button = e.target.closest('[data-action="remove"]');
    if (!button) return;
    const card = button.closest(".saved-order");
    const id = Number(button.dataset.id);
    orders = orders.filter(function(order) { return order.id !== id; });
    saveOrders();
    if (card) card.remove();
    render();
  });
}

function setupNavigation() {
  const currentLink = document.querySelector("nav a.current");
  if (currentLink) {
    currentLink.setAttribute("aria-current", "page");
    currentLink.classList.add("active-page");
    currentLink.classList.remove("current");
  }
}

function setupTheme() {
  const button = getElement("themeToggle");
  const savedTheme = localStorage.getItem(themeStorageName) || "light";
  document.body.classList.toggle("dark-theme", savedTheme === "dark");
  if (!button) return;

  button.textContent = savedTheme === "dark" ? "Light mode" : "Dark mode";
  button.addEventListener("click", function() {
    const dark = document.body.classList.toggle("dark-theme");
    localStorage.setItem(themeStorageName, dark ? "dark" : "light");
    button.textContent = dark ? "Light mode" : "Dark mode";
  });
}

function setupFAQ() {
  document.querySelectorAll(".faq-question").forEach(function(button) {
    button.addEventListener("click", function() {
      const answer = button.nextElementSibling;
      const isOpen = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!isOpen));
      answer.hidden = isOpen;
      button.classList.toggle("faq-open", !isOpen);
    });
  });
}

function setupCartOrderLink() {
  const flowerSelect = getElement("flower");
  if (!flowerSelect || !cart.length) return;
  const firstItem = cart[0];
  const matchingOption = Array.from(flowerSelect.options).find(function(option) {
    return option.textContent.toLowerCase().includes(firstItem.name.toLowerCase());
  });
  if (matchingOption) flowerSelect.value = matchingOption.value;
}

setupFlowers();
setupForm();
setupRemoveButtons();
setupNavigation();
setupTheme();
setupFAQ();
setupCartOrderLink();
render();
renderCart();
renderFavorites();
updateFavoriteButtons();
