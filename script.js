(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const nav = document.getElementById("siteNav");
  const navList = document.getElementById("navList");
  const navLinks = Array.from(document.querySelectorAll("[data-nav-link]"));
  const sections = Array.from(document.querySelectorAll("[data-nav]"));

  /* Current section in the tab bar */
  let currentSection = navLinks.find((link) => link.classList.contains("is-active"))?.dataset.navLink || null;

  const keepActiveLinkVisible = (activeLink) => {
    if (!navList || !activeLink) return;
    const overflow = navList.scrollWidth - navList.clientWidth;
    if (overflow <= 1) return;

    const listRect = navList.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    const target = navList.scrollLeft + (linkRect.left - listRect.left) - (listRect.width - linkRect.width) / 2;
    const left = Math.min(Math.max(target, 0), overflow);
    navList.scrollTo({ left, behavior: reduceMotion.matches ? "auto" : "smooth" });
  };

  const setActiveSection = (sectionName) => {
    if (!sectionName || sectionName === currentSection) return;
    currentSection = sectionName;
    let activeLink = null;

    navLinks.forEach((link) => {
      const isActive = link.dataset.navLink === sectionName;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
        activeLink = link;
      } else {
        link.removeAttribute("aria-current");
      }
    });

    keepActiveLinkVisible(activeLink);
  };

  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.dataset.nav);
          }
        });
      },
      { rootMargin: "-38% 0px -57% 0px", threshold: 0 }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* Navigation becomes solid after the hero */
  const heroSentinel = document.querySelector(".hero-sentinel");
  if (nav && heroSentinel) {
    const syncNavSurface = () => {
      const pastHero = heroSentinel.getBoundingClientRect().top < 0;
      nav.classList.toggle("is-solid", pastHero);
    };

    syncNavSurface();

    if ("IntersectionObserver" in window) {
      const sentinelObserver = new IntersectionObserver(() => {
        syncNavSurface();
      });
      sentinelObserver.observe(heroSentinel);
    }

    window.addEventListener("resize", syncNavSurface, { passive: true });
  }

  /* Photo gallery */
  const photos = [
    {
      slug: "room-kitchenette",
      widths: [800, 1024],
      width: 1024,
      height: 766,
      caption: "Номер с кухонной зоной",
      alt: "Номер с двуспальной кроватью, телевизором и кухонной зоной"
    },
    {
      slug: "dining-room",
      widths: [640, 768],
      width: 768,
      height: 1024,
      caption: "Столовая зона в номере",
      alt: "Номер с обеденным столом у окна и двуспальной кроватью"
    },
    {
      slug: "kitchen",
      widths: [640, 768],
      width: 768,
      height: 1024,
      caption: "Кухня с холодильником и микроволновкой",
      alt: "Кухня с холодильником, микроволновкой и шкафами"
    },
    {
      slug: "double-room",
      widths: [640, 768],
      width: 768,
      height: 1024,
      caption: "Двуспальная кровать в номере с деревянной стеной",
      alt: "Двуспальная кровать в номере с деревянной стеной и кондиционером"
    },
    {
      slug: "family-room",
      widths: [800, 1024],
      width: 1024,
      height: 768,
      caption: "Просторный номер с двумя кроватями",
      alt: "Просторный номер с двумя кроватями, кондиционером и окном"
    },
    {
      slug: "kitchen-dining",
      widths: [800, 1024],
      width: 1024,
      height: 768,
      caption: "Кухня-столовая с диваном",
      alt: "Кухня-столовая с диваном и обеденным столом"
    },
    {
      slug: "house-atrium",
      widths: [800, 1024],
      width: 1024,
      height: 768,
      caption: "Внутренний холл с лестницей и коваными перилами",
      alt: "Внутренний холл гостевого дома с лестницей и коваными перилами"
    },
    {
      slug: "laundry",
      widths: [800, 1024],
      width: 1024,
      height: 768,
      caption: "Зона стирки со стиральной машиной",
      alt: "Прачечная зона со стиральной машиной и сушилкой для белья"
    },
    {
      slug: "room-dining",
      widths: [640, 768],
      width: 768,
      height: 1024,
      caption: "Номер с обеденным столом",
      alt: "Номер с обеденным столом, телевизором и кондиционером"
    },
    {
      slug: "family-room-2",
      widths: [800, 1024],
      width: 1024,
      height: 768,
      caption: "Номер с диваном и двумя кроватями",
      alt: "Номер с диваном, двумя кроватями и обеденным столом"
    },
    {
      slug: "four-bed-room",
      widths: [800, 1024],
      width: 1024,
      height: 768,
      caption: "Номер с диваном, двумя кроватями и телевизором",
      alt: "Номер с двумя кроватями, диваном и телевизором"
    }
  ];

  const galleryDialog = document.getElementById("galleryDialog");
  const galleryImage = document.getElementById("galleryImage");
  const galleryCaption = document.getElementById("galleryCaption");
  const galleryCounter = document.getElementById("galleryCounter");
  const galleryPrev = document.getElementById("galleryPrev");
  const galleryNext = document.getElementById("galleryNext");
  let galleryIndex = 0;

  const renderGallery = () => {
    const photo = photos[galleryIndex];
    if (!photo || !galleryImage) return;

    const largestWidth = photo.widths[photo.widths.length - 1];
    galleryImage.src = `assets/photos/${photo.slug}-${largestWidth}.webp`;
    galleryImage.alt = photo.alt;
    galleryImage.width = photo.width;
    galleryImage.height = photo.height;
    if (galleryCaption) galleryCaption.textContent = photo.caption;
    if (galleryCounter) galleryCounter.textContent = `${galleryIndex + 1} / ${photos.length}`;
  };

  const showGalleryPhoto = (index) => {
    galleryIndex = (index + photos.length) % photos.length;
    renderGallery();
  };

  const openGallery = (index) => {
    if (!galleryDialog) return;
    showGalleryPhoto(index);
    if (typeof galleryDialog.showModal === "function") {
      galleryDialog.showModal();
      document.body.classList.add("dialog-open");
    }
  };

  document.querySelectorAll("[data-gallery]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const index = Number(trigger.dataset.gallery);
      openGallery(Number.isFinite(index) ? index : 0);
    });
  });

  if (galleryDialog) {
    galleryDialog.querySelectorAll("[data-gallery-close]").forEach((button) => {
      button.addEventListener("click", () => galleryDialog.close());
    });

    if (galleryPrev) {
      galleryPrev.addEventListener("click", () => showGalleryPhoto(galleryIndex - 1));
    }

    if (galleryNext) {
      galleryNext.addEventListener("click", () => showGalleryPhoto(galleryIndex + 1));
    }

    galleryDialog.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showGalleryPhoto(galleryIndex - 1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        showGalleryPhoto(galleryIndex + 1);
      }
    });

    galleryDialog.addEventListener("click", (event) => {
      if (event.target === galleryDialog) galleryDialog.close();
    });

    galleryDialog.addEventListener("close", () => {
      document.body.classList.remove("dialog-open");
    });
  }

  /* Booking draft: local-only message builder, nothing is sent to a server */
  const form = document.getElementById("bookingForm");
  if (form) {
    const checkin = document.getElementById("checkin");
    const checkout = document.getElementById("checkout");
    const guests = document.getElementById("guests");
    const guestName = document.getElementById("guestName");
    const comment = document.getElementById("comment");
    const checkinError = document.getElementById("checkin-error");
    const checkoutError = document.getElementById("checkout-error");
    const guestNameError = document.getElementById("guestName-error");
    const draftPanel = document.getElementById("draftPanel");
    const draftMeta = document.getElementById("draftMeta");
    const draftText = document.getElementById("draftText");
    const copyDraft = document.getElementById("copyDraft");
    const copyStatus = document.getElementById("copyStatus");
    const smsLink = document.getElementById("smsLink");

    const phone = "+79409911666";
    let draftMessage = "";

    const toIsoDate = (date) => date.toISOString().slice(0, 10);
    const today = new Date();
    const todayIso = toIsoDate(new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())));

    const parseIsoDate = (value) => {
      const [year, month, day] = value.split("-").map(Number);
      return new Date(Date.UTC(year, month - 1, day));
    };

    const addDays = (value, days) => {
      const date = parseIsoDate(value);
      date.setUTCDate(date.getUTCDate() + days);
      return toIsoDate(date);
    };

    const formatDate = (value) => {
      const [year, month, day] = value.split("-");
      return `${day}.${month}.${year}`;
    };

    const plural = (value, one, few, many) => {
      const mod10 = value % 10;
      const mod100 = value % 100;
      if (mod10 === 1 && mod100 !== 11) return one;
      if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
      return many;
    };

    const setError = (input, errorElement, message) => {
      if (!input || !errorElement) return;
      input.setAttribute("aria-invalid", "true");
      errorElement.textContent = message;
      errorElement.hidden = false;
    };

    const clearError = (input, errorElement) => {
      if (!input || !errorElement) return;
      input.removeAttribute("aria-invalid");
      errorElement.textContent = "";
      errorElement.hidden = true;
    };

    const clearAllErrors = () => {
      clearError(checkin, checkinError);
      clearError(checkout, checkoutError);
      clearError(guestName, guestNameError);
    };

    const hideDraft = () => {
      if (!draftPanel) return;
      draftPanel.hidden = true;
      if (copyStatus) copyStatus.textContent = "";
    };

    const syncCheckoutRange = () => {
      if (!checkin || !checkout) return;
      const minimum = checkin.value ? addDays(checkin.value, 1) : todayIso;
      checkout.min = minimum;
      if (checkout.value && checkout.value < minimum) checkout.value = "";
    };

    if (checkin) checkin.min = todayIso;
    if (checkout) checkout.min = todayIso;

    if (checkin) {
      checkin.addEventListener("change", () => {
        syncCheckoutRange();
        clearError(checkin, checkinError);
        clearError(checkout, checkoutError);
        hideDraft();
      });
      checkin.addEventListener("input", () => {
        clearError(checkin, checkinError);
        hideDraft();
      });
    }

    if (checkout) {
      checkout.addEventListener("input", () => {
        clearError(checkout, checkoutError);
        hideDraft();
      });
      checkout.addEventListener("change", () => {
        clearError(checkout, checkoutError);
        hideDraft();
      });
    }

    if (guestName) {
      guestName.addEventListener("input", () => {
        clearError(guestName, guestNameError);
        hideDraft();
      });
    }

    if (comment) {
      comment.addEventListener("input", hideDraft);
    }

    if (guests) {
      guests.addEventListener("change", hideDraft);
    }

    const validate = () => {
      clearAllErrors();
      let firstInvalid = null;

      if (!checkin || !checkin.value) {
        setError(checkin, checkinError, "Выберите дату заезда.");
        firstInvalid = firstInvalid || checkin;
      } else if (checkin.value < todayIso) {
        setError(checkin, checkinError, "Дата заезда не может быть в прошлом.");
        firstInvalid = firstInvalid || checkin;
      }

      if (!checkout || !checkout.value) {
        setError(checkout, checkoutError, "Выберите дату выезда.");
        firstInvalid = firstInvalid || checkout;
      } else if (checkin && checkin.value && checkout.value <= checkin.value) {
        setError(checkout, checkoutError, "Дата выезда должна быть позже даты заезда.");
        firstInvalid = firstInvalid || checkout;
      }

      if (!guestName || !guestName.value.trim()) {
        setError(guestName, guestNameError, "Укажите имя, чтобы хозяин знал, к кому обращаться.");
        firstInvalid = firstInvalid || guestName;
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return false;
      }
      return true;
    };

    const buildDraft = () => {
      if (!checkin || !checkout || !guests || !guestName || !draftPanel || !draftMeta || !draftText) return;

      const nights = Math.round((parseIsoDate(checkout.value) - parseIsoDate(checkin.value)) / 86400000);
      const guestCount = Number(guests.value);
      const cleanName = guestName.value.trim();
      const cleanComment = comment ? comment.value.trim() : "";

      const lines = [
        "Здравствуйте! Хочу уточнить бронирование в гостевом доме «Каролина».",
        `Заезд: ${formatDate(checkin.value)}`,
        `Выезд: ${formatDate(checkout.value)}`,
        `Гостей: ${guestCount}`,
        `Ночей: ${nights}`,
        `Имя: ${cleanName}`
      ];

      if (cleanComment) lines.push(`Комментарий: ${cleanComment}`);

      draftMessage = lines.join("\n");
      draftMeta.textContent = `${nights} ${plural(nights, "ночь", "ночи", "ночей")}, ${guestCount} ${plural(guestCount, "гость", "гостя", "гостей")}`;
      draftText.textContent = draftMessage;

      if (smsLink) {
        smsLink.href = `sms:${phone}?body=${encodeURIComponent(draftMessage)}`;
      }

      if (copyStatus) copyStatus.textContent = "";
      draftPanel.hidden = false;
      draftPanel.focus({ preventScroll: true });
      draftPanel.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "nearest" });
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      hideDraft();
      if (!validate()) return;
      buildDraft();
    });

    const copyTextToClipboard = async (text) => {
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          return true;
        } catch (error) {
          /* fall through to the older clipboard path */
        }
      }

      const helper = document.createElement("textarea");
      helper.value = text;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.top = "-1000px";
      helper.style.left = "-1000px";
      document.body.appendChild(helper);
      helper.select();
      let copied = false;
      try {
        copied = document.execCommand("copy");
      } catch (error) {
        copied = false;
      }
      helper.remove();
      return copied;
    };

    if (copyDraft) {
      copyDraft.addEventListener("click", async () => {
        if (!draftMessage) return;
        copyDraft.disabled = true;
        const copied = await copyTextToClipboard(draftMessage);
        copyDraft.disabled = false;

        if (copyStatus) {
          copyStatus.textContent = copied
            ? "Текст скопирован. Его можно вставить в SMS или мессенджер."
            : "Не удалось скопировать автоматически. Выделите текст сообщения вручную.";
        }

        if (copied) {
          copyDraft.textContent = "Скопировано";
          window.setTimeout(() => {
            copyDraft.textContent = "Скопировать текст";
          }, 1800);
        }
      });
    }
  }
})();
