// custom-product-grid.js
// auth : mustafa egeh
// section: custom product grid 

// ----------------------------------------------------------------------

//  responsibilities :
// 1. open popup when "+" is clicked on products card
// 2. fatch live product data from /products/handle.js using the window.Shopify.theme.products
// 3. populate popup dynamically with product data (image, price, options, description)
// 4. handle product form submissions (add to cart)
// 5. handle color swatches selection and update popup image accordingly

(function () {
  "use strict";

// Dom references  -, all queried by data-section-id so this file works
// even if the section is added mulitbale times on the page 
 
const section = document.querySelector('[data-section-id="custom-product-grid"]');

if(!section) return;

const sectionId = section.dataset.sectionId;


const popup = document.getElementById('cpg-popup-' + sectionId);
const backdrop = document.getElementById('cpg-backdrop-' + sectionId);

const closeBtn = document.getElementById('cpg-close-' + sectionId);
const popupImg = document.getElementById('cpg-img-' + sectionId);
const titleEl = document.getElementById('cpg-title-' + sectionId);
const priceEl = document.getElementById('cpg-price-' + sectionId);
const descEl = document.getElementById('cpg-desc-' + sectionId);
const colorGroup = document.getElementById('cpg-clr-grp-' +sectionId);
const sizeGroup = document.getElementById('cpg-sz-grp-' +sectionId);
const colorPills=document.getElementById('cpg-clr-' +sectionId);
const sizeSelect= document.getElementById('cpg-sz-' +sectionId);
const feedbackEl=document.getElementById('cpg-feedback-' +sectionId);
const atcBtn=document.getElementById('cpg-atc-' +sectionId);


// state
let currentProuct = null;
let selectedColor = null;
let selectedSize = null;

//  open popup when "+" is clicked on products card

async function openPopup(handle){
   try{
     // show popup immediatly in loading state

    enterLoadingState();
    showPopup();

    // fatch fresh product data from shopify
    currentProuct=await fetchProduct(handle);

    // reset user selection for new products
    selectedColor = null;
    selectedSize = null;
    
    // fill the popup with data and show
    populatePopup(currentProuct);

   }catch(err) {
    console.log('[cpg] openPopup error :' , err)
    setFeedback('coudnt load product. please try again.' , 'error')

   }
      
 
}




  
})

// ---------------------------------------------------------------

// . FETCH PRODUCT
//      Hits Shopify's product JSON endpoint.
//      Returns the full product object including all variants.
//      @param  {string} handle  – Shopify product handle (slug)
//      @return {Promise<Object>}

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
//  ---------------------------------------------------------------
