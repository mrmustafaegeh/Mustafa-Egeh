// custom-banner.js
// auth : mustafa egeh
// section: custom banner 

  (function () {
    'use strict';
  
    // init
    // find the humburger button inside the banner section 
    // and wires up the aria-expanded toggle 
    // called once the DOM is ready 

    function init(){
        const humburger = document.querySelector('.cb-nav_hamburger')
        if(!humburger) return;
        // get the collapsible element 
        humburger.addEventListener('click', function(){
            const isOpen = this.getAttribute('aria-expanded') === 'true';
            this.setAttribute('aria-expanded', String(!isOpen));
        })
    }
    //  run after dom is fully parsed
    if(document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init)
    }else{
        init();
    }
  })();