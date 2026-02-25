import React, { useEffect } from 'react';

const ScrollFix = () => {
  useEffect(() => {
    // Fix pour le scroll sur mobile et desktop
    const fixScroll = () => {
      // Empêcher le body de scroll quand le chat est ouvert
      document.body.style.overflow = 'auto';
      document.body.style.height = 'auto';
      
      // S'assurer que le conteneur principal peut scroll
      const mainContainer = document.querySelector('.min-h-screen');
      if (mainContainer) {
        mainContainer.style.overflow = 'auto';
        mainContainer.style.height = 'auto';
      }
      
      // Fix pour les conteneurs flex
      const flexContainers = document.querySelectorAll('.flex');
      flexContainers.forEach(container => {
        if (container.style.height === '100vh') {
          container.style.height = 'auto';
          container.style.minHeight = '100vh';
          container.style.overflow = 'auto';
        }
      });
    };

    fixScroll();
    
    // Appliquer le fix quand le composant est monté
    const timer = setTimeout(fixScroll, 100);
    
    // Nettoyer
    return () => clearTimeout(timer);
  }, []);

  return null;
};

export default ScrollFix;
