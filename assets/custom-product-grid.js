// custom-product-grid.js
// auth : mustafa egeh
// section: custom product grid 

import { ProductCard } from "./product-card";

// ----------------------------------------------------------------------

//  responsibilities :
// 1. open popup when "+" is clicked on products card
// 2. fetch live product data from /products/handle.js using the window.Shopify.theme.products
// 3. populate popup dynamically with product data (image, price, options, description)
// 4. handle product form submissions (add to cart)
// 5. handle color swatches selection and update popup image accordingly

(function () {
  "use strict";

  // Dom references  -, all queried by data-section-id so this file works
  // even if the section is added multiple times on the page 
  
  const section = document.querySelector('[data-section-id="custom-product-grid"]');

  if (!section) return;

  const sectionId = section.dataset.sectionId;

  const popup = document.getElementById('cpg-popup-' + sectionId);
  const backdrop = document.getElementById('cpg-backdrop-' + sectionId);

  const closeBtn = document.getElementById('cpg-close-' + sectionId);
  const popupImg = document.getElementById('cpg-img-' + sectionId);
  const titleEl = document.getElementById('cpg-title-' + sectionId);
  const priceEl = document.getElementById('cpg-price-' + sectionId);
  const descEl = document.getElementById('cpg-desc-' + sectionId);
  const colorGroup = document.getElementById('cpg-clr-grp-' + sectionId);
  const sizeGroup = document.getElementById('cpg-sz-grp-' + sectionId);
  const colorPills = document.getElementById('cpg-clr-' + sectionId);
  const sizeSelect = document.getElementById('cpg-sz-' + sectionId);
  const feedbackEl = document.getElementById('cpg-feedback-' + sectionId);
  const atcBtn = document.getElementById('cpg-atc-' + sectionId);

  // state
  let currentProduct = null;
  let selectedColor = null;
  let selectedSize = null;
  // ----------------------------------------------------------------------------------------------------------------------
  // 1- open popup when "+" is clicked on products card
  async function openPopup(handle) {
    try {
      // show popup immediately in loading state
      enterLoadingState();
      showPopup();

      // fetch fresh product data from shopify
      currentProduct = await fetchProduct(handle);

      // reset user selection for new products
      selectedColor = null;
      selectedSize = null;

      // fill the popup with data and show
      populatePopup(currentProduct);

    } catch (err) {
      console.log('[cpg] openPopup error :', err);
      setFeedback('couldnt load product. please try again.', 'error');
    }
  }
  //--------------------------------------------------------------------------------------
  // 2- FETCH PRODUCT
  async function fetchProduct(handle) {
    const res = await fetch('/products/' + handle + '.js', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });

    if (!res.ok) {
      throw new Error('Product fetch failed – HTTP ' + res.status);
    }

    return res.json();
  }
  //--------------------------------------------------------------------------------------
  // 3- populate popup dynamically 
  function populatePopup(product) {
    // image 
    popupImg.src = product.featured_image ? product.featured_image : '';
    popupImg.alt = product.title;

    // text fields
    titleEl.textContent = product.title;
    priceEl.textContent = formatMoney(product.price);
    descEl.textContent = stripHtml(product.description).substring(0, 220);

    // clear any previous feedback messages
    setFeedback('', '');

    // build optional selectors
    buildColorPills(product);
    buildSizeSelect(product);

    // re-enable ATC button 
    atcBtn.disabled = false;
  }
  //----------------------------------------------------------------------------------------- 
  // 4- build color pills from the product variations 
  function buildColorPills(product) {
    // clear previous pills
    colorPills.innerHTML = '';

    // find the first color variant index
    const colorIdx = product.options.findIndex(function (opt) {
      return opt.toLowerCase() === 'color';
    });

    if (colorIdx === -1) {
      colorGroup.classList.add('is-hidden');
      return;
    }
    colorGroup.classList.remove('is-hidden');

    // Collect unique color values
    const colorValues = product.variants.map(function (v) {
      return v.options[colorIdx];
    }).filter(function (value, index, self) {
      return self.indexOf(value) === index; // deduplicate
    });

    // create the pill element for each color
    colorValues.forEach(function (colorValue) {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'cpg-popup_pill';
      pill.textContent = colorValue;
      pill.dataset.value = colorValue;
      pill.setAttribute('role', 'radio');
      pill.setAttribute('aria-pressed', 'false');

      pill.addEventListener('click', function () {
        // deselect all pills 
        colorPills.querySelectorAll('.cpg-popup_pill').forEach(function (p) {
          p.classList.remove('is-selected');
          p.setAttribute('aria-pressed', 'false');
        });

        // select this pill
        this.classList.add('is-selected');
        this.setAttribute('aria-pressed', 'true');
        selectedColor = colorValue;

        // clear error feedback when user makes a selection 
        setFeedback('', '');
      });
      colorPills.appendChild(pill);
    });
  }
  //---------------------------------------------------------------------------------
  // 5- build size selector for size option
  function buildSizeSelect(product) {
    // clear previous options 
    sizeSelect.innerHTML = '<option value="">Select Size</option>';

    // reset size 
    selectedSize = null;

    // find the size option index
    const sizeIdx = product.options.findIndex(function (opt) {
      return opt.toLowerCase() === 'size';
    });

    // If no size option, hide the size selector 
    if (sizeIdx === -1) {
      sizeGroup.classList.add('is-hidden');
      return;
    }
    sizeGroup.classList.remove('is-hidden');

    // Collect unique size values
    const sizeValues = product.variants.map(function (v) {
      return v.options[sizeIdx];
    }).filter(function (value, index, self) {
      return self.indexOf(value) === index;
    });

    // Create options
    sizeValues.forEach(function (sizeValue) {
      const opt = document.createElement('option');
      opt.value = sizeValue;
      opt.textContent = sizeValue;
      sizeSelect.appendChild(opt);
    });

    // Handle change event
    sizeSelect.addEventListener('change', function () {
      selectedSize = this.value || null;
      setFeedback('', '');
    });
  }
  //-----------------------------------------------------------------
  // 6 - matched product variations to user selection
  function findMatchingVariant(product, color, size) {
    return product.variants.find(function (variant) {
      const options = variant.options.map(function (o) {
        return o.toLowerCase();
      });

      const matchColor = !color || options.includes(color.toLowerCase());
      const matchSize = !size || options.includes(size.toLowerCase());

      return matchColor && matchSize;
    }) || null;
  }

  // Helper functions (placeholders or implementations)
  function setFeedback(msg, type) {
    feedbackEl.textContent = msg;
    feedbackEl.className = 'cpg-feedback ' + (type === 'error' ? 'is-error' : 'is-success');
  }

  function formatMoney(cents) {
    return '$' + (cents / 100).toFixed(2);
  }

  function stripHtml(html) {
    const tmp = document.createElement('DIV');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  }

  function enterLoadingState() {
    atcBtn.disabled = true;
    atcBtn.textContent = 'Loading...';
  }

  function showPopup() {
    popup.classList.add('is-open');
    backdrop.classList.add('is-open');
  }

  function closePopup() {
    popup.classList.remove('is-open');
    backdrop.classList.remove('is-open');
  }

  // Event Listeners
  if (closeBtn) closeBtn.addEventListener('click', closePopup);
  if (backdrop) backdrop.addEventListener('click', closePopup);

  // Expose openPopup to window for the "+" buttons
  window.openCPGPopup = openPopup;



  //-----------------------------------------------------------------------------------------

  // 7-add to cart with variation selection
  async function addToCart(item) {
    const res = await fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: item.id,
        quantity: 1,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.description || 'Failed to add to cart');
    }

    return data;
  }

  //-----------------------------------------------------------------------------------------
  
  // 8- special rule - soft winter jacket auto-add fatches the 'soft-winter-jacket'  product handle and returns the first avaiale variant id used only when black + medium selected 

  async function getSoftWinterJacketVariantId() {
    async function getSoftWinterJacketVariantId() {
    try {
      const product = await fetchProduct('soft-winter-jacket');

      if (product && Array.isArray(product.variants) && product.variants.length > 0) {
        // Return the first variant's ID
        return product.variants[0].id;
      }
    } catch (err) {
      // Product not found or network error — fail silently
      // The main product still gets added to cart normally
      console.warn('[cpg] Soft Winter Jacket not found:', err.message);
    }

    return null;
  }

  /* ══════════════════════════════════════════════════════
     HANDLE ADD TO CART CLICK
     Validates selections → finds variant → posts to cart.
     Implements the Black + Medium auto-add rule.
  ══════════════════════════════════════════════════════ */
  async function handleAddToCart() {
    if (!currentProduct) return;

    /* ── Validation ── */
    const hasColorOption = currentProduct.options.some(function (o) {
      return o.toLowerCase() === 'color';
    });
    const hasSizeOption = currentProduct.options.some(function (o) {
      return o.toLowerCase() === 'size';
    });

    if (hasColorOption && !selectedColor) {
      setFeedback('Please select a color.', 'error');
      return;
    }

    if (hasSizeOption && !selectedSize) {
      setFeedback('Please choose a size.', 'error');
      return;
    }

    /* ── Find variant ── */
    const variant = findMatchingVariant(currentProduct, selectedColor, selectedSize);

    if (!variant) {
      setFeedback('This combination is not available.', 'error');
      return;
    }

    /* ── Build cart items ── */
    const itemsToAdd = [{ id: variant.id, quantity: 1 }];

    /* ────────────────────────────────────────────────────
       ⚠️ SPECIAL RULE
       If the customer picks Color = "Black" AND Size = "Medium"
       (or "M"), automatically add the Soft Winter Jacket.
    ──────────────────────────────────────────────────── */
    const colorIsBlack = selectedColor &&
      selectedColor.toLowerCase() === 'black';

    const sizeIsMedium = selectedSize &&
      (selectedSize.toLowerCase() === 'medium' ||
       selectedSize.toLowerCase() === 'm');

    if (colorIsBlack && sizeIsMedium) {
      console.log('[cpg] Black + Medium selected → auto-adding Soft Winter Jacket');

      const jacketId = await getSoftWinterJacketVariantId();

      if (jacketId) {
        itemsToAdd.push({ id: jacketId, quantity: 1 });
      }
    }

    /* ── POST to cart ── */
    atcBtn.disabled = true;
    setFeedback('Adding…', '');

    try {
      await addToCart(itemsToAdd);

      // Build success message
      let msg = 'Added to cart!';
      if (itemsToAdd.length > 1) {
        msg += ' (+ Soft Winter Jacket added automatically)';
      }
      setFeedback(msg, 'success');

      // Tell Dawn's header to refresh the cart count
      // Dawn listens for the native 'cart:updated' custom event
      document.dispatchEvent(new CustomEvent('cart:updated', { bubbles: true }));

    } catch (err) {
      console.error('[cpg] addToCart error:', err);
      setFeedback(err.message || 'Could not add to cart. Please try again.', 'error');

    } finally {
      atcBtn.disabled = false;
    }
  }

  /* ──────────────────────────────────────────────────────
     POPUP SHOW / HIDE
  ────────────────────────────────────────────────────── */

  /** Display the popup and prevent background scrolling */
  function showPopup() {
    popup.classList.add('is-open');
    popup.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  /** Hide the popup and restore scroll */
  function closePopup() {
    popup.classList.remove('is-open');
    popup.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    currentProduct = null;
    selectedColor  = null;
    selectedSize   = null;
  }

  /** Reset popup to loading state (shown before data arrives) */
  function enterLoadingState() {
    atcBtn.disabled        = true;
    titleEl.textContent    = 'Loading…';
    priceEl.textContent    = '';
    descEl.textContent     = '';
    popupImg.src           = '';
    popupImg.alt           = '';
    colorPills.innerHTML   = '';
    sizeSelect.innerHTML   = '<option value="">Choose your size</option>';
    setFeedback('', '');
  }

  /* ──────────────────────────────────────────────────────
     UTILITY HELPERS
  ────────────────────────────────────────────────────── */

  /**
   * Format Shopify price (stored as integer cents) to display string.
   * Shopify gives price as integer e.g. 98000 = 980.00
   * @param  {number} cents
   * @return {string}  e.g. "980,00€"
   */
  function formatMoney(cents) {
    return (cents / 100).toFixed(2).replace('.', ',') + '\u20AC';
  }

  /**
   * Strip HTML tags from a string (product description).
   * @param  {string} html
   * @return {string}
   */
  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  }

  /**
   * Set the feedback message and apply visual style.
   * @param {string} msg   – message text (empty string to clear)
   * @param {string} type  – 'success' | 'error' | ''
   */
  function setFeedback(msg, type) {
    feedbackEl.textContent = msg;
    feedbackEl.className   = 'cpg-popup__feedback';
    if (type) {
      feedbackEl.classList.add('is-' + type);
    }
  }

  // ------------------------------------------------------------------------------
    // EVENT LISTENERS — wired up once on page load
    //  +trigger on each product card
  section.querySelectorAll('.cpg-card__trigger').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      const handle = this.dataset.handle;
      if (handle) openPopup(handle);
    });
  });

  // Size dropdown change
  sizeSelect.addEventListener('change', function () {
    selectedSize = this.value || null;
    setFeedback('', '');
  });

  // Add to Cart button
  atcBtn.addEventListener('click', handleAddToCart);

  // × close button
  closeBtn.addEventListener('click', closePopup);

  // Backdrop click
  backdrop.addEventListener('click', closePopup);

  // Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && popup.classList.contains('is-open')) {
      closePopup();
    }
  });
  

  
})();