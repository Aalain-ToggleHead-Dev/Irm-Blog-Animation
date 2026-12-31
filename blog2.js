// function setBackgroundHeight() {
//   const image = document.querySelector(".blog_banner_custom");
//   // const background = document.querySelector(".background-img");
//   const background = document.querySelector(".single-entry-wrap");

//   if (image && background) {
//     background.style.marginTop = `${image.getBoundingClientRect().height}px`;
//   }
// }

// const image = document.querySelector(".blog_banner_custom");

// if (image) {
//   if (image.complete) {
//     setBackgroundHeight();
//   } else {
//     image.addEventListener("load", setBackgroundHeight, { once: true });
//   }

//   window.addEventListener("resize", setBackgroundHeight);
//   console.log("Event listener added for window resize");
// }

// gsap start
// window.addEventListener("load", () => {
document.addEventListener("DOMContentLoaded", () => {
  // Reuse the desktop risk/opportunity content in the mobile banner.
  const desktopTakeaways = document.querySelector(
    ".blog-desktop-background .keyTakeAways_description"
  );
  const compactTakeaways = document.querySelectorAll(
    ".blog-ipad-background .keyTakeAways_description, " +
      ".blog-mobile-background .keyTakeAways_description"
  );
  if (desktopTakeaways) {
    compactTakeaways.forEach((content) => {
      content.replaceWith(desktopTakeaways.cloneNode(true));
    });
  }

  const mobileTakeawayContent = document.querySelector(
    ".blog-mobile-background .keyTakeAways_description"
  );
  const sourceCard = desktopTakeaways?.querySelector(".card_col");
  if (mobileTakeawayContent && sourceCard) {
    const testSection = document.createElement("div");
    testSection.className = "list_wrapper mobile-scroll-test-cards";

    const testHeading = document.createElement("p");
    testHeading.className = "list_text";
    testHeading.textContent = "Mobile scroll test cards";
    testSection.appendChild(testHeading);

    const testRow = document.createElement("div");
    testRow.className = "card_row";
    for (let index = 1; index <= 4; index += 1) {
      const card = sourceCard.cloneNode(true);
      const descriptions = card.querySelectorAll(".card_desc");
      if (descriptions[1]) {
        descriptions[1].textContent = `Mobile scroll test card ${index}`;
      }
      if (descriptions[3]) {
        descriptions[3].textContent =
          "Temporary card content for checking the mobile sticky scroll.";
      }
      const button = card.querySelector(".card_btn");
      if (button) button.textContent = "TEST";
      testRow.appendChild(card);
    }
    testSection.appendChild(testRow);
    mobileTakeawayContent.appendChild(testSection);
  }

  const mobileBanner = document.querySelector(".single-billboard");
  const mobilePanel = document.querySelector(
    ".blog-mobile-background .keyTakeAways"
  );
  const updateMobileStickySection = () => {
    if (!mobileBanner || !mobilePanel || !mobileTakeawayContent) return;

    if (window.matchMedia("(max-width: 600px)").matches) {
      const contentScrollDistance = Math.max(
        0,
        mobileTakeawayContent.scrollHeight - mobilePanel.clientHeight
      );
      const stickyDistance = 673;
      mobileBanner.classList.add("mobile-sticky-runway");
      mobileBanner.style.removeProperty("--mobile-sticky-distance");

      const trackHeight = Math.max(0, mobilePanel.clientHeight - 24);
      const thumbHeight = Math.min(
        trackHeight,
        Math.max(
          20,
          trackHeight * mobilePanel.clientHeight /
            Math.max(mobileTakeawayContent.scrollHeight, 1)
        )
      );
      mobilePanel.style.setProperty(
        "--takeaway-scroll-thumb-height",
        `${thumbHeight}px`
      );

      const sectionTop = mobileBanner.getBoundingClientRect().top;
      const progress = stickyDistance
        ? Math.min(1, Math.max(0, -sectionTop / stickyDistance))
        : 0;
      mobileTakeawayContent.style.transform =
        `translateY(${-contentScrollDistance * progress}px)`;
      mobilePanel.style.setProperty(
        "--takeaway-scroll-thumb-offset",
        `${(trackHeight - thumbHeight) * progress}px`
      );
    } else {
      mobileBanner.classList.remove("mobile-sticky-runway");
      mobileBanner.style.removeProperty("--mobile-sticky-distance");
      mobileBanner.style.removeProperty("min-height");
      mobileTakeawayContent.style.removeProperty("transform");
      mobilePanel.style.removeProperty("--takeaway-scroll-thumb-height");
      mobilePanel.style.removeProperty("--takeaway-scroll-thumb-offset");
    }
  };

  const handleMobileScroll = () => {
    if (window.matchMedia("(max-width: 600px)").matches) {
      updateMobileStickySection();
    }
  };
  updateMobileStickySection();
  window.addEventListener("scroll", handleMobileScroll, { passive: true });
  window.addEventListener("resize", updateMobileStickySection);
  window.visualViewport?.addEventListener("resize", updateMobileStickySection);
  mobilePanel?.querySelectorAll("img").forEach((img) => {
    if (!img.complete) {
      img.addEventListener("load", updateMobileStickySection, { once: true });
    }
  });

  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const banner = document.querySelector(".single-billboard");
  const images = banner?.querySelectorAll(".blog_banner_custom");
  // All three copies (desktop / iPad / mobile); only the visible one shows via CSS
  const keyTakeAways = banner?.querySelectorAll(".keyTakeAways");
  const keyTakeAwayContent = banner?.querySelectorAll(
    ".keyTakeAways_description"
  );
  const article = document.querySelector(".single-entry-wrap");

  if (
    !banner ||
    !images?.length ||
    !keyTakeAways?.length ||
    !keyTakeAwayContent?.length ||
    !article
  ) {
    return;
  }

  // Wrapper carries the offset, so the pinned article never has its margin touched
  let offsetWrap = article.parentElement.classList.contains("entry-offset-wrap")
    ? article.parentElement
    : null;

  if (!offsetWrap) {
    offsetWrap = document.createElement("div");
    offsetWrap.className = "entry-offset-wrap";
    article.parentNode.insertBefore(offsetWrap, article);
    offsetWrap.appendChild(article);
  }

  const getActiveImageHeight = () => {
    const activeImage = [...images].find(
      (img) => img.getBoundingClientRect().height > 0
    );
    return activeImage?.getBoundingClientRect().height || 0;
  };

  // Inline !important beats any stylesheet rule (iPad/mobile overrides)
  const setCardOpacity = (value) => {
    keyTakeAways.forEach((card) => {
      card.style.setProperty("opacity", value, "important");
      card.style.setProperty(
        "visibility",
        value > 0.01 ? "visible" : "hidden",
        "important"
      );
    });
  };

  const clearCardStyles = () => {
    keyTakeAways.forEach((card) => {
      card.style.removeProperty("opacity");
      card.style.removeProperty("visibility");
    });
  };

  const mm = gsap.matchMedia();

  // Desktop + iPad
   mm.add("(min-width: 768px)", () => {
    const state = { opacity: 0 };
    setCardOpacity(0);

    const scrollKeyTakeaways = (event) => {
      const content = [...keyTakeAwayContent].find((candidate) => {
        const panel = candidate.closest(".keyTakeAways");
        const panelStyle = panel && getComputedStyle(panel);
        const bounds = candidate.getBoundingClientRect();

        return (
          panelStyle?.visibility === "visible" &&
          Number.parseFloat(panelStyle.opacity) > 0.01 &&
          event.clientX >= bounds.left &&
          event.clientX <= bounds.right &&
          event.clientY >= bounds.top &&
          event.clientY <= bounds.bottom
        );
      });

      if (!content) {
        return;
      }

      const maxScrollTop = content.scrollHeight - content.clientHeight;
      const canScrollUp = event.deltaY < 0 && content.scrollTop > 0;
      const canScrollDown =
        event.deltaY > 0 && content.scrollTop < maxScrollTop;

      if (maxScrollTop <= 0 || (!canScrollUp && !canScrollDown)) {
        return;
      }

      event.preventDefault();
      content.scrollTop = Math.max(
        0,
        Math.min(maxScrollTop, content.scrollTop + event.deltaY)
      );
    };

    document.addEventListener("wheel", scrollKeyTakeaways, {
      passive: false,
      capture: true,
    });

    gsap.set(images, { scale: 1, transformOrigin: "center center" });

    // Offset below the banner, and pull the page back up by the same amount
    // so there is no empty gap at the bottom once the article slides up.
    const applyOffsets = () => {
      const h = getActiveImageHeight();
      offsetWrap.style.marginTop = h + "px";
      offsetWrap.style.marginBottom = -h + "px";
    };
    applyOffsets();

    const timeline = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: offsetWrap,
        start: () => "top " + getActiveImageHeight(),
        end: () => "+=" + window.innerHeight * 2,  // total scroll distance for BOTH phases
        scrub: 0.8,                                // smoothing: higher = smoother/laggier
        pin: article,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefreshInit: applyOffsets,
      },
    });

    timeline
      // Phase 1: zoom + fade in (timeline 0 -> 1)
      .to(images, { scale: 1.35, duration: 1 }, 0)
      .to(
        state,
        {
          opacity: 1,
          duration: 1.3,
          ease: "power2.inOut",
          onUpdate: () => setCardOpacity(state.opacity),
        },
        0
      )
      // Phase 2: article slides up over the banner (timeline 1 -> 2.5)
      .fromTo(
        article,
        { y: 0 },
        {
          y: () => -getActiveImageHeight(),
          duration: 2.5,
          ease: "power1.inOut",
        },
        1
      );

    return () => {
      timeline.scrollTrigger?.kill(true);
      timeline.kill();
      document.removeEventListener("wheel", scrollKeyTakeaways, true);
      clearCardStyles();
      offsetWrap.style.removeProperty("margin-top");
      offsetWrap.style.removeProperty("margin-bottom");
      gsap.set([...images, article], { clearProps: "all" });
    };
  });

  // Mobile: no GSAP animation
  mm.add("(max-width: 767px)", () => {
    clearCardStyles();
    offsetWrap.style.removeProperty("margin-top");
    offsetWrap.style.removeProperty("margin-bottom");
    gsap.set(images, { clearProps: "transform" });
  });

  // Re-measure after images load and on rotation
  images.forEach((img) => {
    if (!img.complete) img.addEventListener("load", () => ScrollTrigger.refresh());
  });
  window.addEventListener("orientationchange", () => {
    setTimeout(() => ScrollTrigger.refresh(), 300);
  });
});
// gsap end
