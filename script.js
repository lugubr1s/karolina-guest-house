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
    toggleTheme.querySelector(".theme-label").textContent = toggleTheme.title;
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
  let galleryImage = byId("galleryImage");
  const galleryState = byId("galleryState");
  const galleryMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let album = allPhotos;
  let position = 0;
  let galleryVersion = 0;
  let galleryTransition = null;
  let galleryClosing = false;
  let galleryCloseTimer = 0;
  let galleryOpener = null;

  function bindGalleryImage(image) {
    image.addEventListener("load", () => {
      if (image === galleryImage) galleryState.textContent = "";
    });
    image.addEventListener("error", () => {
      if (image === galleryImage) galleryState.textContent = "Не удалось загрузить фото. Попробуйте другой снимок.";
    });
  }
  bindGalleryImage(galleryImage);

  function updateGalleryInfo() {
    byId("galleryCounter").textContent = (position + 1) + " из " + album.length;
    byId("galleryCaption").textContent = images[album[position]][1];
    byId("galleryNext").hidden = byId("galleryPrev").hidden = album.length === 1;
  }
  function preloadGalleryNeighbors() {
    if (album.length < 2) return;
    for (const offset of [-1, 1]) {
      const image = new Image();
      image.decoding = "async";
      setImage(image, album[(position + offset + album.length) % album.length]);
    }
  }
  function finishGalleryTransition() {
    if (!galleryTransition) return;
    const {next, entering, leaving} = galleryTransition;
    galleryTransition = null;
    galleryImage.replaceWith(next);
    galleryImage = next;
    galleryImage.id = "galleryImage";
    galleryImage.classList.remove("gallery-incoming");
    galleryImage.removeAttribute("aria-hidden");
    bindGalleryImage(galleryImage);
    entering.cancel();
    leaving.cancel();
    galleryState.textContent = "";
  }
  function setGalleryPhoto(key) {
    galleryState.textContent = "Загружаем фото…";
    setImage(galleryImage, key);
    if (galleryImage.complete && galleryImage.naturalWidth) galleryState.textContent = "";
    updateGalleryInfo();
    preloadGalleryNeighbors();
  }
  function showPhoto(index) {
    if (dialog.open && galleryClosing) return;
    const direction = dialog.open ? Math.sign(index - position) : 0;
    position = (index + album.length) % album.length;
    const key = album[position];
    const version = ++galleryVersion;
    finishGalleryTransition();
    if (!direction || galleryMotion.matches || !galleryImage.animate ||
        !galleryImage.complete || !galleryImage.naturalWidth) {
      setGalleryPhoto(key);
      return;
    }

    const next = new Image(1024, 768);
    next.decoding = "async";
    setImage(next, key);
    if (next.src === galleryImage.src || !next.decode) {
      setGalleryPhoto(key);
      return;
    }
    next.decode().then(() => {
      if (version !== galleryVersion || !dialog.open) return;
      if (galleryMotion.matches) {
        setGalleryPhoto(key);
        return;
      }
      next.className = "gallery-incoming";
      next.setAttribute("aria-hidden", "true");
      galleryImage.after(next);
      galleryState.textContent = "";
      updateGalleryInfo();
      preloadGalleryNeighbors();

      const timing = {duration:360, easing:"cubic-bezier(.22,.61,.36,1)", fill:"both"};
      const entering = next.animate([
        {transform:"translateX(" + direction * 14 + "%)", opacity:0},
        {transform:"translateX(0)", opacity:1}
      ], timing);
      const leaving = galleryImage.animate([
        {transform:"translateX(0)", opacity:1},
        {transform:"translateX(" + direction * -14 + "%)", opacity:0}
      ], timing);
      galleryTransition = {next, entering, leaving};
      entering.finished.then(() => {
        if (galleryTransition?.entering === entering) finishGalleryTransition();
      }, () => {});
    }, () => {
      if (version === galleryVersion && dialog.open) setGalleryPhoto(key);
    });
  }
  function finishGalleryClose() {
    clearTimeout(galleryCloseTimer);
    galleryCloseTimer = 0;
    if (dialog.open) {
      dialog.close();
      if (galleryOpener?.isConnected) galleryOpener.focus({preventScroll:true});
    }
  }
  function closeGallery() {
    if (!dialog.open || galleryClosing) return;
    const visibleOpacity = Number(getComputedStyle(dialog).opacity);
    galleryClosing = true;
    galleryVersion++;
    dialog.classList.add("gallery-closing");
    dialog.classList.remove("gallery-visible");
    if (galleryMotion.matches || visibleOpacity < .001) finishGalleryClose();
    else galleryCloseTimer = setTimeout(finishGalleryClose, 900);
  }
  dialog.addEventListener("transitionend", event => {
    if (galleryClosing && event.target === dialog && !event.pseudoElement && event.propertyName === "opacity") {
      finishGalleryClose();
    }
  });
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    closeGallery();
  });
  galleryMotion.addEventListener("change", () => {
    if (!galleryMotion.matches) return;
    finishGalleryTransition();
    if (galleryClosing) finishGalleryClose();
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    clearTimeout(galleryCloseTimer);
    galleryCloseTimer = 0;
    galleryClosing = false;
    galleryVersion++;
    finishGalleryTransition();
    dialog.classList.remove("gallery-visible", "gallery-closing");
  });
  function openGallery(event, keys, index) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.showModal) return;
    event.preventDefault();
    if (dialog.open) return;
    galleryClosing = false;
    galleryOpener = event.currentTarget;
    dialog.classList.remove("gallery-visible", "gallery-closing");
    album = keys;
    showPhoto(index);
    dialog.showModal();
    getComputedStyle(dialog).opacity;
    getComputedStyle(dialog, "::backdrop").opacity;
    dialog.classList.add("gallery-visible");
  }
  document.querySelectorAll("[data-gallery]").forEach((link) => {
    link.addEventListener("click", (event) => openGallery(event, allPhotos, Number(link.dataset.gallery)));
  });
  byId("galleryPrev").addEventListener("click", () => showPhoto(position - 1));
  byId("galleryNext").addEventListener("click", () => showPhoto(position + 1));
  dialog.querySelector("[data-gallery-close]").addEventListener("click", closeGallery);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeGallery();
  });
  dialog.addEventListener("keydown", (event) => {
    if (galleryClosing || album.length < 2) return;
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


  const detailMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const activeDetails = new WeakMap();

  function clearDetailAnimation(detail, open) {
    const state = activeDetails.get(detail);
    activeDetails.delete(detail);
    if (state) state.animation.cancel();
    detail.style.height = "";
    detail.style.overflow = "";
    detail.removeAttribute("data-detail-closing");
    detail.open = open;
  }

  function desiredDetailState(detail) {
    return activeDetails.get(detail)?.open ?? detail.open;
  }

  function animateDetail(detail, open, initialHeight = detail.getBoundingClientRect().height) {
    const previous = activeDetails.get(detail);
    if (previous) {
      activeDetails.delete(detail);
      previous.animation.cancel();
    }
    if (detailMotion.matches || !detail.animate || detail.hidden || initialHeight <= 0) {
      clearDetailAnimation(detail, open);
      return Promise.resolve();
    }
    detail.style.height = "";
    detail.style.overflow = "";
    detail.open = true;
    const summary = detail.querySelector(":scope > summary");
    const style = getComputedStyle(detail);
    const finalHeight = open ? detail.getBoundingClientRect().height :
      summary.getBoundingClientRect().height + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
    if (Math.abs(initialHeight - finalHeight) < 1) {
      clearDetailAnimation(detail, open);
      return Promise.resolve();
    }
    detail.style.height = initialHeight + "px";
    detail.style.overflow = "hidden";
    detail.toggleAttribute("data-detail-closing", !open);
    const animation = detail.animate([
      {height:initialHeight + "px"},
      {height:finalHeight + "px"}
    ], {duration:open ? 350 : 290, easing:"cubic-bezier(.22,.61,.36,1)", fill:"forwards"});
    activeDetails.set(detail, {animation, open});
    return animation.finished.then(() => {
      if (activeDetails.get(detail)?.animation === animation) clearDetailAnimation(detail, open);
    }, () => {});
  }

  document.querySelectorAll("details:not(.room)").forEach(detail => {
    detail.querySelector(":scope > summary").addEventListener("click", event => {
      if (detailMotion.matches || !detail.animate) return;
      event.preventDefault();
      animateDetail(detail, !desiredDetailState(detail));
    });
  });
  detailMotion.addEventListener("change", () => {
    if (!detailMotion.matches) return;
    document.querySelectorAll("details").forEach(detail => {
      if (activeDetails.has(detail)) clearDetailAnimation(detail, desiredDetailState(detail));
    });
  });

  const filter = byId("partySize");
  const rooms = Array.from(document.querySelectorAll(".room"));
  const visual = document.querySelector(".room-visual");
  const thumbs = byId("roomThumbs");
  const cover = byId("roomCover");
  let roomImage = byId("roomImage");
  const guests = byId("guests");
  const roomType = byId("roomType");
  let roomSet;
  let photoIndex;
  let activeRoom = rooms.find(room => room.open) || null;


  let roomPhotoVersion = 0;
  let roomPhotoTransition = null;

  function onRoomImageError(event) {
    if (event.currentTarget === roomImage) {
      byId("roomCaption").textContent = "Не удалось загрузить фото. Посмотрите альбом на ИдиСюда.";
    }
  }

  function finishRoomPhotoTransition() {
    if (!roomPhotoTransition) return;
    const {next, animation} = roomPhotoTransition;
    roomPhotoTransition = null;
    roomImage.replaceWith(next);
    roomImage = next;
    roomImage.id = "roomImage";
    roomImage.classList.remove("room-photo-incoming");
    roomImage.removeAttribute("aria-hidden");
    roomImage.addEventListener("error", onRoomImageError);
    animation.cancel();
  }

  function swapRoomPhoto(key) {
    const next = new Image();
    next.decoding = "async";
    setImage(next, key);
    if (roomPhotoTransition?.next.src === next.src) return;
    const version = ++roomPhotoVersion;
    finishRoomPhotoTransition();
    if (roomImage.src === next.src) {
      roomImage.alt = next.alt;
      return;
    }
    if (detailMotion.matches || !next.animate || !next.decode || !roomImage.complete || !roomImage.naturalWidth || visual.hidden) {
      setImage(roomImage, key);
      return;
    }
    next.decode().then(() => {
      if (version !== roomPhotoVersion) return;
      if (detailMotion.matches || visual.hidden) {
        setImage(roomImage, key);
        return;
      }
      next.className = "room-photo-incoming";
      next.setAttribute("aria-hidden", "true");
      cover.insertBefore(next, cover.querySelector(".show-all"));
      const animation = next.animate([{opacity:0}, {opacity:1}], {
        duration:420,
        easing:"cubic-bezier(.22,.61,.36,1)",
        fill:"both"
      });
      roomPhotoTransition = {next, animation};
      animation.finished.then(() => {
        if (roomPhotoTransition?.animation === animation) finishRoomPhotoTransition();
      }, () => {});
    }, () => {
      if (version === roomPhotoVersion) setImage(roomImage, key);
    });
  }

  function selectPhoto(index) {
    photoIndex = index;
    const key = roomSet[index];
    const [file, description] = images[key];
    cover.href = "assets/photos/" + file + ".webp";
    byId("roomCaption").textContent = description;
    swapRoomPhoto(key);
    byId("roomImageCount").textContent = roomSet.length > 1
      ? (index + 1) + " из " + roomSet.length
      : "Увеличить фото";
    Array.from(thumbs.children).forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === index))
    );
  }
  function setRoom(room, animate = false) {
    const heights = new Map(rooms.map(item => [item, item.getBoundingClientRect().height]));
    activeRoom = room;
    if (!animate) rooms.forEach(item => clearDetailAnimation(item, item === room));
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
    if (!animate) return Promise.resolve();
    return Promise.all(rooms.map(item => {
      const open = item === room;
      if (!activeDetails.has(item) && item.open === open) return Promise.resolve();
      return animateDetail(item, open, heights.get(item));
    }));
  }
  cover.addEventListener("click", (event) => openGallery(event, roomSet, photoIndex));
  roomImage.addEventListener("error", onRoomImageError);
  detailMotion.addEventListener("change", () => { if (detailMotion.matches) finishRoomPhotoTransition(); });
  small.addEventListener("change", () => {
    setMenu(false);
    setRoom(activeRoom);
  });
  rooms.forEach((room) => {
    const summary = room.querySelector("summary");
    summary.addEventListener("click", (event) => {
      event.preventDefault();
      const next = activeRoom === room ? null : room;
      setRoom(next, true).then(() => {
        if (activeRoom === next && summary.getBoundingClientRect().top < header.offsetHeight) {
          summary.scrollIntoView({ block: "start" });
        }
      });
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
    setRoom(visible.includes(activeRoom) ? activeRoom : (visible[0] || null));
    byId("filterStatus").textContent = "Подходящих вариантов: " + visible.length;
  }
  filter.addEventListener("change", filterRooms);
  filterRooms();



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
  function bookingDateBounds() {
    const start = Date.parse(today());
    const end = start + maxBookingDays * day;
    const arrival = dateValue(checkin);
    const validArrival = arrival >= start && arrival <= end - day;
    return {start, end, departureStart: (validArrival ? arrival : start) + day};
  }
  function updateDates() {
    const {start, end, departureStart} = bookingDateBounds();
    const limits = [[checkin, "min", start], [checkin, "max", end - day],
      [checkout, "min", departureStart], [checkout, "max", end]];
    for (const [field, attr, time] of limits) {
      const value = isoDate(time);
      if (field.getAttribute(attr) !== value) field.setAttribute(attr, value);
    }
  }
  function dateError(field) {
    const isArrival = field === checkin;
    if (field.validity.badInput) return "Введите корректную дату.";
    if (!field.value) return isArrival ? "Выберите дату заезда." : "Выберите дату выезда.";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(field.value) || !Number.isFinite(dateValue(field))) {
      return "Введите корректную дату в пределах двух лет.";
    }
    const date = dateValue(field);
    const {start, end, departureStart} = bookingDateBounds();
    if (date > (isArrival ? end - day : end)) return "Можно выбрать дату не более чем на два года вперёд.";
    if (isArrival && date < start) return "Дата заезда не может быть в прошлом.";
    if (!isArrival && date < departureStart) {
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
      updateEstimate();
      if (field.hasAttribute("aria-invalid") && !dateError(field)) setError(field);
      return;
    }
    if (field === commentField) updateCommentCount();
    if (bookingFields.includes(field) && field.hasAttribute("aria-invalid")) setError(field, validate(field));
  });
  form.addEventListener("focusout", (event) => {
    const field = event.target;
    if (field === checkin || field === checkout) {
      updateDates();
      updateEstimate();
      if (field === checkin && (checkout.value || checkout.hasAttribute("aria-invalid"))) {
        setError(checkout, validate(checkout));
      }
    }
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
    if (field === checkin || field === checkout) {
      updateEstimate();
      if (document.activeElement === field) return;
      updateDates();
    }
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


  const reviews = byId("stories");
  const reviewCards = [...reviews.children];
  const reviewMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const reviewSpeed = 36;
  let reviewCopies = [];
  let reviewCycle = 0;
  let reviewPosition = 0;
  let reviewFrame = 0;
  let reviewLastFrame = 0;
  let reviewVisible = false;
  let reviewHovered = false;
  let reviewPointer = null;
  let reviewManualTimer = 0;
  let reviewDrag = null;
  let suppressReviewClick = false;


  function pauseReviews() {
    cancelAnimationFrame(reviewFrame);
    reviewFrame = 0;
    reviewLastFrame = 0;
  }
  function resumeReviews() {
    if (reviewFrame || !reviewCycle || reviewMotion.matches || !reviewVisible ||
        document.hidden || reviewHovered || reviewPointer !== null ||
        reviewManualTimer || reviews.contains(document.activeElement) &&
        document.activeElement.matches(":focus-visible")) return;
    reviewPosition = reviews.scrollLeft;
    reviewLastFrame = 0;
    reviewFrame = requestAnimationFrame(scrollReviews);
  }
  function scrollReviews(now) {
    if (reviewLastFrame) {
      reviewPosition += reviewSpeed * Math.min(now - reviewLastFrame, 50) / 1000;
      if (reviewPosition >= reviewCycle * 2 || reviewPosition < reviewCycle) {
        reviewPosition = reviewCycle + ((reviewPosition % reviewCycle) + reviewCycle) % reviewCycle;
      }
      reviews.scrollLeft = reviewPosition;
    }
    reviewLastFrame = now;
    reviewFrame = requestAnimationFrame(scrollReviews);
  }
  function cloneReview(card) {
    const copy = card.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.querySelectorAll("a,button,[tabindex]").forEach(el => el.tabIndex = -1);
    reviewCopies.push(copy);
    return copy;
  }
  function measureReviewCycle() {
    if (!reviewCopies.length) return;
    const oldCycle = reviewCycle;
    const current = reviews.scrollLeft;
    reviewCycle = reviewCards[0].getBoundingClientRect().left -
      reviewCopies[0].getBoundingClientRect().left;
    const fraction = oldCycle ? ((current % oldCycle) + oldCycle) % oldCycle / oldCycle : 0;
    pauseReviews();
    reviews.scrollLeft = reviewCycle * (1 + fraction);
    resumeReviews();
  }
  function prepareReviews() {
    pauseReviews();
    if (reviewMotion.matches || !("IntersectionObserver" in window) || reviewCards.length < 3) {
      if (reviewCopies.length) {
        const position = reviewCycle ? ((reviews.scrollLeft % reviewCycle) + reviewCycle) % reviewCycle : 0;
        reviewCopies.forEach(copy => copy.remove());
        reviewCopies = [];
        reviewCycle = 0;
        reviews.classList.remove("review-loop");
        reviews.scrollLeft = position;
      }
      return;
    }
    if (!reviewCopies.length) {
      reviews.prepend(...reviewCards.map(cloneReview));
      reviews.append(...reviewCards.map(cloneReview));
      reviews.classList.add("review-loop");
    }
    measureReviewCycle();
  }
  function deferReviewResume() {
    pauseReviews();
    clearTimeout(reviewManualTimer);
    reviewManualTimer = setTimeout(() => {
      reviewManualTimer = 0;
      resumeReviews();
    }, 2500);
  }
  reviews.addEventListener("pointerenter", event => {
    if (event.pointerType === "touch") return;
    reviewHovered = true;
    pauseReviews();
  });
  reviews.addEventListener("pointerleave", event => {
    if (event.pointerType === "touch") return;
    reviewHovered = false;
    resumeReviews();
  });
  reviews.classList.add("review-draggable");
  reviews.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressReviewClick = false;
    reviewPointer = event.pointerId;
    pauseReviews();
    if (event.pointerType !== "mouse") return;
    reviewDrag = {x:event.clientX, position:reviews.scrollLeft, active:false};
    reviews.classList.add("review-pressed");
  });
  reviews.addEventListener("dragstart", event => {
    if (reviewDrag) event.preventDefault();
  });
  window.addEventListener("pointermove", event => {
    if (!reviewDrag || event.pointerId !== reviewPointer) return;
    if (!reviewDrag.active) {
      if (Math.abs(event.clientX - reviewDrag.x) < 6) return;
      reviewDrag.active = true;
      reviews.classList.add("review-dragging");
      reviews.setPointerCapture(event.pointerId);
    }
    event.preventDefault();
    reviewDrag.position += reviewDrag.x - event.clientX;
    reviewDrag.x = event.clientX;
    if (reviewCycle) {
      reviewDrag.position = reviewCycle + ((reviewDrag.position % reviewCycle) + reviewCycle) % reviewCycle;
    } else {
      reviewDrag.position = Math.max(0, Math.min(reviews.scrollWidth - reviews.clientWidth, reviewDrag.position));
    }
    reviews.scrollLeft = reviewDrag.position;
  }, {passive:false});
  function releaseReviewPointer(event) {
    if (event.pointerId !== reviewPointer) return;
    if (reviewDrag) {
      suppressReviewClick = reviewDrag.active;
      reviewDrag = null;
      reviews.classList.remove("review-pressed", "review-dragging");
      if (reviews.hasPointerCapture(event.pointerId)) reviews.releasePointerCapture(event.pointerId);
      reviewHovered = reviews.matches(":hover");
    }
    reviewPointer = null;
    deferReviewResume();
  }
  window.addEventListener("pointerup", releaseReviewPointer);
  window.addEventListener("pointercancel", releaseReviewPointer);
  reviews.addEventListener("lostpointercapture", event => {
    if (reviewDrag) releaseReviewPointer(event);
  });
  reviews.addEventListener("click", event => {
    if (!suppressReviewClick || event.detail === 0) return;
    suppressReviewClick = false;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  reviews.addEventListener("wheel", deferReviewResume, {passive:true});
  reviews.addEventListener("scroll", () => {
    if (reviewManualTimer && !reviewFrame) deferReviewResume();
  }, {passive:true});
  reviews.addEventListener("focusin", pauseReviews);
  reviews.addEventListener("focusout", () => queueMicrotask(resumeReviews));
  reviewMotion.addEventListener("change", prepareReviews);
  window.addEventListener("resize", measureReviewCycle);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseReviews();
    else resumeReviews();
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      reviewVisible = entry.isIntersecting;
      if (reviewVisible) resumeReviews();
      else pauseReviews();
    }).observe(reviews);
  }
  prepareReviews();

  function initPhotoReveal() {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const photos = [...document.querySelectorAll(".home-gallery .photo, .room-cover")];
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("photo-reveal-visible");
        observer.unobserve(entry.target);
      }
    }, {rootMargin:"0px 0px -6% 0px", threshold:0.08});
    for (const photo of photos) {
      photo.classList.add("photo-reveal");
      photo.addEventListener("focusin", () => {
        photo.classList.add("photo-reveal-visible");
        observer.unobserve(photo);
      }, {once:true});
      observer.observe(photo);
    }
  }
  initPhotoReveal();
})();
