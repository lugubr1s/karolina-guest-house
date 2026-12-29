(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const small = matchMedia("(max-width: 820px)");
  const header = byId("siteNav");
  const navigation = byId("navList");
  const menu = document.querySelector(".menu-button");
  const links = Array.from(navigation.querySelectorAll("a"));
  const sections = links.map((link) => document.querySelector(link.hash));

  if (location.protocol === "file:") {
    const card = byId("saveCard");
    card.removeAttribute("download");
    card.target = "_blank";
    card.rel = "noopener";
    card.lastChild.textContent = "Открыть открытку";
  }

  function setMenu(open) {
    if (open === navigation.classList.contains("open")) return;
    menu.setAttribute("aria-expanded", String(open));
    navigation.classList.toggle("open", open);
    markSection();
  }
  menu.addEventListener("click", () => {
    const open = !navigation.classList.contains("open");
    setMenu(open);
    if (open) links[0].focus({ preventScroll: true });
  });
  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  header.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navigation.classList.contains("open")) {
      setMenu(false);
      menu.focus();
    }
  });
  function markSection() {
    header.classList.toggle("is-solid", window.scrollY > 10 || navigation.classList.contains("open"));
    const atBottom = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const current = atBottom ? sections.length - 1 : sections.findLastIndex((section) =>
      section.getBoundingClientRect().top < header.offsetHeight + innerHeight * 0.27
    );
    links.forEach((link, index) => {
      link.classList.toggle("is-active", index === current);
      if (index === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", markSection, { passive: true });
  window.addEventListener("resize", markSection);
  markSection();

  const systemTheme = matchMedia("(prefers-color-scheme: dark)");
  const toggleTheme = byId("themeToggle");
  let themePreference;
  try { themePreference = localStorage.getItem("karolina-theme"); } catch {}
  function setTheme() {
    const dark = themePreference ? themePreference === "dark" : systemTheme.matches;
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    byId("nightScene").media = dark ? "all" : "not all";
    toggleTheme.title = dark ? "Включить светлую тему" : "Включить тёмную тему";
    toggleTheme.setAttribute("aria-label", toggleTheme.title);
    document.querySelector("meta[name=theme-color]").content = dark ? "#01262b" : "#fceed8";
  }
  setTheme();
  systemTheme.addEventListener("change", setTheme);
  toggleTheme.addEventListener("click", () => {
    themePreference = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("karolina-theme", themePreference); } catch {}
    setTheme();
  });

  const images = {
    hall: ["house-atrium-1024", "Лестница и открытая галерея"],
    kitchen: ["kitchen-768", "Кухонный уголок с микроволновой печью"],
    laundry: ["laundry-1024", "Стиральная машина и сушилка в общей зоне"],
    double: ["double-room-768", "Двуспальная кровать у окна"],
    triple: ["room-kitchenette-1024", "Трёхместный номер с холодильником и телевизором"],
    family: ["family-room-2-1024", "Семейный номер с диваном и обеденным столом"],
    beds: ["four-bed-room-1024", "Спальные места в семейном номере"],
    dining: ["dining-room-768", "Стол у окна и шкаф"],
    window: ["room-dining-768", "Столик у окна в комнате с двумя кроватями"],
    table: ["apartment-table-1024", "Обеденный стол, кухня и диван в апартаментах"],
    doors: ["apartment-doors-1024", "Вид из столовой в две комнаты"],
    bedroom: ["family-room-1024", "Спальня с двумя кроватями в апартаментах"],
    sofa: ["kitchen-dining-1024", "Кухня с диваном и микроволновой печью"],
    shower: ["shower-768", "Один из санузлов дома с душем и бойлером"]
  };
  const allPhotos = Object.keys(images);
  const sets = {
    double: ["double"],
    triple: ["triple"],
    family: ["family", "beds", "kitchen", "dining", "window"],
    apartment: ["table", "doors", "bedroom", "sofa"]
  };

  function setImage(img, key) {
    const [file, description] = images[key];
    img.alt = description;
    img.src = "assets/photos/" + file + ".webp";
  }
  const dialog = byId("galleryDialog");
  const galleryImage = byId("galleryImage");
  const galleryState = byId("galleryState");
  let album = allPhotos;
  let position = 0;
  function showPhoto(index) {
    position = (index + album.length) % album.length;
    galleryState.textContent = "Загружаем фото…";
    setImage(galleryImage, album[position]);
    byId("galleryCounter").textContent = (position + 1) + " из " + album.length;
    byId("galleryCaption").textContent = galleryImage.alt;
    byId("galleryNext").hidden = byId("galleryPrev").hidden = album.length === 1;
  }
  galleryImage.addEventListener("load", () => { galleryState.textContent = ""; });
  galleryImage.addEventListener("error", () => {
    galleryState.textContent = "Не удалось открыть фото. Попробуйте другой снимок.";
  });
  function openGallery(event, keys, index) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.showModal) return;
    event.preventDefault();
    album = keys;
    showPhoto(index);
    dialog.showModal();
  }
  document.querySelectorAll("[data-gallery]").forEach((link) => {
    link.addEventListener("click", (event) => openGallery(event, allPhotos, Number(link.dataset.gallery)));
  });
  byId("galleryPrev").addEventListener("click", () => showPhoto(position - 1));
  byId("galleryNext").addEventListener("click", () => showPhoto(position + 1));
  dialog.querySelector("[data-gallery-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", (event) => {
    if (album.length < 2) return;
    if (event.key === "ArrowLeft") showPhoto(position - 1);
    if (event.key === "ArrowRight") showPhoto(position + 1);
  });
  function onSwipe(element, move) {
    let origin;
    element.addEventListener("touchstart", (event) => {
      origin = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    element.addEventListener("touchend", (event) => {
      if (!origin || event.touches.length) return;
      const dx = event.changedTouches[0].clientX - origin.clientX;
      const dy = event.changedTouches[0].clientY - origin.clientY;
      if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
      origin = null;
    });
  }
  onSwipe(dialog.querySelector(".stage"), (step) => {
    if (album.length > 1) showPhoto(position + step);
  });

  const filter = byId("partySize");
  const rooms = Array.from(document.querySelectorAll(".room"));
  const visual = document.querySelector(".room-visual");
  const thumbs = byId("roomThumbs");
  const cover = byId("roomCover");
  const roomImage = byId("roomImage");
  const guests = byId("guests");
  const roomType = byId("roomType");
  let roomSet;
  let photoIndex;

  function selectPhoto(index) {
    photoIndex = index;
    setImage(roomImage, roomSet[index]);
    cover.href = roomImage.src;
    byId("roomCaption").textContent = roomImage.alt;
    byId("roomImageCount").textContent = roomSet.length > 1
      ? (index + 1) + " из " + roomSet.length
      : "Увеличить фото";
    Array.from(thumbs.children).forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === index))
    );
  }
  function setRoom(room) {
    rooms.forEach((item) => { item.open = room === item; });
    if (small.matches && room) room.querySelector(".room-detail").prepend(visual);
    else document.querySelector(".room-browser").prepend(visual);
    visual.hidden = !room && small.matches;
    roomSet = room ? sets[room.dataset.type] : allPhotos;
    thumbs.replaceChildren();
    if (room && roomSet.length > 1) {
      roomSet.forEach((key, i) => {
        const button = document.createElement("button");
        button.type = "button";
        const img = new Image(84, 66);
        img.loading = "lazy";
        setImage(img, key);
        button.setAttribute("aria-label", img.alt);
        button.append(img);
        button.addEventListener("click", () => selectPhoto(i));
        thumbs.append(button);
      });
    }
    selectPhoto(0);
  }
  cover.addEventListener("click", (event) => openGallery(event, roomSet, photoIndex));
  roomImage.addEventListener("error", () => {
    byId("roomCaption").textContent = "Не удалось загрузить фото. Посмотрите альбом на ИдиСюда.";
  });
  small.addEventListener("change", () => {
    setMenu(false);
    setRoom(rooms.find((room) => room.open));
  });
  rooms.forEach((room) => {
    const summary = room.querySelector("summary");
    summary.addEventListener("click", (event) => {
      event.preventDefault();
      setRoom(room.open ? null : room);
      if (summary.getBoundingClientRect().top < header.offsetHeight || small.matches) {
        summary.scrollIntoView({ block: "start" });
      }
    });
    room.querySelector(".choose").addEventListener("click", () => {
      roomType.value = room.dataset.type;
      guests.value = filter.value !== "0" ? filter.value : { double:"2", triple:"3", family:"4", apartment:"6" }[roomType.value];
      updateCapacity();
      setError(guests, validate(guests));
      setError(roomType, validate(roomType));
      updateEstimate();
    });
  });
  function filterRooms() {
    const count = Number(filter.value);
    for (const room of rooms) {
      room.hidden = count > 0 && (count < Number(room.dataset.min) || count > Number(room.dataset.max));
    }
    const visible = rooms.filter((room) => !room.hidden);
    setRoom(visible.find((room) => room.open) || visible[0]);
    byId("filterStatus").textContent = "Подходящих вариантов: " + visible.length;
  }
  filter.addEventListener("change", filterRooms);
  filterRooms();

  const stories = Array.from(document.querySelectorAll(".stories figure"));
  let review = 0;
  function turnReview(step) {
    review = (review + step + stories.length) % stories.length;
    stories.forEach((figure, i) => {
      figure.setAttribute("aria-hidden", String(i !== review));
      figure.inert = i !== review;
    });
    byId("reviewCount").textContent = (review + 1) + " из " + stories.length;
  }
  turnReview(0);
  document.querySelector("#reviewControls .prev").addEventListener("click", () => turnReview(-1));
  document.querySelector("#reviewControls .next").addEventListener("click", () => turnReview(1));
  onSwipe(document.querySelector(".stories"), turnReview);


  const form = byId("bookingForm");
  const checkin = byId("checkin");
  const checkout = byId("checkout");
  const guestName = byId("guestName");
  const commentField = byId("comment");
  const estimate = byId("estimate");
  const day = 86400000;
  const maxBookingDays = 730;
  const commentLimit = 500;
  const bookingFields = [checkin, checkout, guests, guestName, roomType, commentField];
  function today() {
    const date = new Date();
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")].join("-");
  }
  function isoDate(time) {
    return new Date(time).toISOString().slice(0, 10);
  }
  function dateValue(field) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(field.value)) return NaN;
    const time = Date.parse(field.value + "T00:00:00Z");
    return Number.isFinite(time) && isoDate(time) === field.value ? time : NaN;
  }
  function updateDates() {
    const start = Date.parse(today());
    const end = start + maxBookingDays * day;
    checkin.min = isoDate(start);
    checkin.max = isoDate(end - day);
    checkout.max = isoDate(end);
    const arrival = dateValue(checkin);
    const validArrival = arrival >= start && arrival <= end - day;
    checkout.min = isoDate((validArrival ? arrival : start) + day);
  }
  function dateError(field) {
    const isArrival = field === checkin;
    if (field.validity.badInput) return "Введите корректную дату.";
    if (!field.value) return isArrival ? "Выберите дату заезда." : "Выберите дату выезда.";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(field.value) || !Number.isFinite(dateValue(field))) {
      return "Введите корректную дату в пределах двух лет.";
    }
    const date = dateValue(field);
    if (date > Date.parse(field.max)) return "Можно выбрать дату не более чем на два года вперёд.";
    if (isArrival && date < Date.parse(checkin.min)) return "Дата заезда не может быть в прошлом.";
    if (!isArrival && date < Date.parse(checkout.min)) {
      return !dateError(checkin) ? "Выезд должен быть позже заезда." : "Выберите дату выезда в будущем.";
    }
    return "";
  }
  function guestError() {
    return /^[1-6]$/.test(guests.value) ? "" : "Выберите от 1 до 6 гостей.";
  }
  function roomError() {
    if (!roomType.value) return "";
    const room = rooms.find(item => item.dataset.type === roomType.value);
    if (!room) return "Выберите номер из списка.";
    if (!guestError() && Number(guests.value) > Number(room.dataset.max)) {
      return "Этот номер не вмещает указанное количество гостей.";
    }
    return "";
  }
  function nameError() {
    const name = guestName.value.trim().normalize("NFC");
    if (!name) return "Укажите, как к вам обращаться.";
    if (name.length < 2 || name.length > 80) return "Имя должно содержать от 2 до 80 символов.";
    if (!/^\p{L}[\p{L}\p{M}]*(?:[ ’'\-]\p{L}[\p{L}\p{M}]*)*$/u.test(name)) {
      return "Введите имя буквами, без цифр и посторонних символов.";
    }
    return "";
  }
  function commentError() {
    return commentField.value.length > commentLimit ? "Комментарий должен содержать не более 500 символов." : "";
  }
  function validate(field) {
    if (field === checkin || field === checkout) return dateError(field);
    if (field === guests) return guestError();
    if (field === roomType) return roomError();
    if (field === guestName) return nameError();
    if (field === commentField) return commentError();
    return "";
  }
  function updateCommentCount() {
    byId("comment-limit").textContent = commentField.value.length + " / " + commentLimit + " символов";
  }
  function setError(field, message = "") {
    const feedback = byId(field.id + "-error");
    feedback.hidden = !message;
    feedback.textContent = message;
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  }
  function plural(count, forms) {
    if (count % 100 < 11 || count % 100 > 14) {
      if (count % 10 === 1) return forms[0];
      if ([2, 3, 4].includes(count % 10)) return forms[1];
    }
    return forms[2];
  }
  function format(field) {
    return field.value.split("-").reverse().join(".");
  }

  // Both inputs and ISO table dates use UTC midnight. Departure is not a billable night.
  function updateEstimate() {
    estimate.replaceChildren();
    const start = dateValue(checkin);
    const end = dateValue(checkout);
    if (dateError(checkin) || dateError(checkout) || guestError() || roomError()) return;
    const nights = (end - start) / day;
    const duration = nights + " " + plural(nights, ["ночь", "ночи", "ночей"]);
    if (!roomType.value) {
      estimate.textContent = "Срок проживания: " + duration + ". Выберите номер, чтобы узнать примерную стоимость.";
      return;
    }
    const column = document.querySelector(`#prices th[data-room="${roomType.value}"]`).cellIndex;
    let total = 0;
    let priced = 0;
    for (const row of document.querySelectorAll("#prices tbody tr")) {
      const from = Math.max(start, Date.parse(row.dataset.from));
      const until = Math.min(end, Date.parse(row.dataset.to) + day);
      const rate = Number(row.cells[column].textContent);
      if (until > from && rate > 0) {
        const count = (until - from) / day;
        priced += count;
        total += count * rate;
      }
    }
    if (priced !== nights) {
      estimate.textContent = "Срок проживания: " + duration + ". В таблице нет цен на весь срок. Уточните сумму у хозяина.";
      return;
    }
    const heading = document.createElement("strong");
    heading.textContent = "Около " + total.toLocaleString("ru-RU") + " ₽ за " + nights + " " +
      plural(nights, ["ночь", "ночи", "ночей"]);
    estimate.append(heading, "По ценам ПриветТура за номер, без доплат за дополнительные места. Итоговую сумму подтвердит хозяин.");
  }
  updateDates();
  updateCommentCount();
  form.addEventListener("input", (event) => {
    const field = event.target;
    if (field === checkin || field === checkout) {
      updateDates();
      updateEstimate();
    }
    if (field === commentField) updateCommentCount();
    if (bookingFields.includes(field) && field.hasAttribute("aria-invalid")) setError(field, validate(field));
    if (field === checkin && checkout.hasAttribute("aria-invalid")) setError(checkout, validate(checkout));
  });
  form.addEventListener("focusout", (event) => {
    const field = event.target;
    if (bookingFields.includes(field) && (field.value || field.validity.badInput || field.hasAttribute("aria-invalid"))) {
      setError(field, validate(field));
    }
  });
  function updateCapacity() {
    for (const room of rooms) {
      const option = roomType.querySelector(`option[value="${room.dataset.type}"]`);
      option.disabled = Number(guests.value) > Number(room.dataset.max);
      if (option.disabled && option.selected) roomType.value = "";
    }
  }
  form.addEventListener("change", (event) => {
    const field = event.target;
    if (field === checkin || field === checkout) updateDates();
    if (field === guests) updateCapacity();
    if (bookingFields.includes(field) && (field.value || field.hasAttribute("aria-invalid") || field.validity.badInput)) {
      setError(field, validate(field));
    }
    if (field === checkin && checkout.value) setError(checkout, validate(checkout));
    if (field === guests) setError(roomType, validate(roomType));
    if (field.matches("select, input[type=date]")) updateEstimate();
  });
  updateCapacity();
  updateEstimate();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    updateDates();
    updateEstimate();
    updateCommentCount();
    bookingFields.forEach(field => setError(field, validate(field)));
    const invalid = form.querySelector("[aria-invalid=true]");
    if (invalid) {
      invalid.focus();
      return;
    }

    const nights = (dateValue(checkout) - dateValue(checkin)) / day;
    const duration = nights + " " + plural(nights, ["ночь", "ночи", "ночей"]);
    const party = guests.selectedOptions[0].textContent;
    const comment = commentField.value.trim();
    const message = [
      "Ёсик, здравствуйте! Меня зовут " + guestName.value.trim() + ".",
      "Планируем поездку в «Каролину» с " + format(checkin) + " по " + format(checkout) + ".",
      party + ", " + duration + ".",
      roomType.value ? "Интересует вариант «" + roomType.selectedOptions[0].textContent + "»." : "Помогите, пожалуйста, выбрать номер.",
      roomType.value === "family" ? "Подскажите, отдельный ли санузел и какие есть спальные места?" : "",
      roomType.value === "apartment" ? "Сколько в апартаментах спален и какие есть кровати?" : "",
      comment,
      "Есть ли место на эти даты? Сколько стоит проживание за весь срок и каковы условия предоплаты и отмены?"
    ].filter(Boolean).join("\n");
    const whatsappUrl = "https://wa.me/79409911666?text=" + encodeURIComponent(message);
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });

})();
