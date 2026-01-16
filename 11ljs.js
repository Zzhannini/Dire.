class NavigationManager {
  constructor() {
    this.burger = document.getElementById('burger');
    this.mainNav = document.getElementById('mainNav');
    this.submenuButtons = document.querySelectorAll('.submenu-btn');
    this.submenus = document.querySelectorAll('.submenu');
    this.shareFloatBtn = document.getElementById('shareFloatBtn');
    this.shareFloatMenu = document.getElementById('shareFloatMenu');
    
    this.shareLocked = false;
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.closeAllSubmenus();
  }

  setupEventListeners() {
    // Burger menu
    this.burger.addEventListener('click', (e) => this.handleBurgerClick(e));
    
    // Document click handler
    document.addEventListener('click', (e) => this.handleDocumentClick(e));
    
    // Navigation click handler
    if (this.mainNav) {
      this.mainNav.addEventListener('click', (e) => e.stopPropagation());
    }
    
    // Submenus
    this.setupSubmenus();
    
    // Share button
    this.setupShareButton();
  }

  handleBurgerClick(e) {
    e.stopPropagation();
    const opened = this.mainNav.classList.toggle('open');
    this.burger.setAttribute('aria-expanded', opened.toString());
  }

  handleDocumentClick(e) {
    const path = e.composedPath ? e.composedPath() : [];
    const clickedBurger = path.includes(this.burger);
    const clickedNav = path.includes(this.mainNav);
    const clickedSubmenuBtn = path.some(el => el.classList?.contains('submenu-btn'));
    const clickedShareBtn = path.includes(this.shareFloatBtn);
    const clickedShareMenu = path.includes(this.shareFloatMenu);

    if (clickedBurger) return;

    // Close mobile navigation
    if (window.innerWidth <= 720 && this.mainNav && this.mainNav.classList.contains('open') && !clickedNav) {
      this.mainNav.classList.remove('open');
    }

    // Close submenus
    if (!clickedSubmenuBtn) {
      this.closeAllSubmenus();
    }

    // Close share menu
    if (!clickedShareBtn && !clickedShareMenu) {
      this.closeShareMenu();
    }
  }

  setupSubmenus() {
    this.submenuButtons.forEach(btn => {
      const targetId = btn.dataset.target;
      const menu = document.getElementById(targetId);
      const parentLi = btn.closest('.has-sub');
      
      let locked = false;
      let enterTimer = null;
      let leaveTimer = null;

      // Click handler
      btn.addEventListener('click', (e) => this.handleSubmenuClick(e, btn, menu, locked));
      
      // Hover handlers
      parentLi.addEventListener('mouseenter', () => this.handleSubmenuEnter(btn, menu, locked, enterTimer, leaveTimer));
      parentLi.addEventListener('mouseleave', () => this.handleSubmenuLeave(btn, menu, locked, leaveTimer));
      
      // Submenu hover handlers
      menu.addEventListener('mouseenter', () => this.clearTimer(leaveTimer));
      menu.addEventListener('mouseleave', () => this.handleSubmenuLeave(btn, menu, locked, leaveTimer));
      
      // Link click handlers
      menu.querySelectorAll('.submenu-link').forEach(link => {
        link.addEventListener('click', () => {
          locked = false;
          this.closeSubmenu(btn, menu);
        });
      });
    });
  }

  handleSubmenuClick(e, btn, menu, locked) {
    e.preventDefault();
    e.stopPropagation();
    locked = !locked;

    if (locked) {
      this.openSubmenu(btn, menu);
    } else {
      this.closeSubmenu(btn, menu);
    }
  }

  handleSubmenuEnter(btn, menu, locked, enterTimer, leaveTimer) {
    this.clearTimer(leaveTimer);
    enterTimer = setTimeout(() => {
      if (!locked) this.openSubmenu(btn, menu);
    }, 80);
  }

  handleSubmenuLeave(btn, menu, locked, leaveTimer) {
    this.clearTimer(enterTimer);
    leaveTimer = setTimeout(() => {
      if (!locked) this.closeSubmenu(btn, menu);
    }, 120);
  }

  openSubmenu(btn, menu) {
    // Close other submenus
    this.submenus.forEach(s => {
      if (s !== menu) {
        s.classList.remove('show');
        s.setAttribute('aria-hidden', 'true');
        const otherBtn = document.querySelector(`.submenu-btn[data-target="${s.id}"]`);
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      }
    });

    menu.classList.add('show');
    menu.setAttribute('aria-hidden', 'false');
    btn.setAttribute('aria-expanded', 'true');
  }

  closeSubmenu(btn, menu) {
    menu.classList.remove('show');
    menu.setAttribute('aria-hidden', 'true');
    btn.setAttribute('aria-expanded', 'false');
  }

  closeAllSubmenus() {
    this.submenus.forEach(s => {
      s.classList.remove('show');
      s.setAttribute('aria-hidden', 'true');
    });
    
    this.submenuButtons.forEach(btn => {
      btn.setAttribute('aria-expanded', 'false');
    });
  }

  setupShareButton() {
    if (!this.shareFloatBtn || !this.shareFloatMenu) return;

    let shareLeaveTimer = null;
    let shareEnterTimer = null;

    // Основной клик по кнопке
    this.shareFloatBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.shareLocked = !this.shareLocked;
      this.toggleShareMenu();
    });

    // Для десктопов - hover эффект
    this.shareFloatBtn.addEventListener('mouseenter', () => {
      this.clearTimer(shareLeaveTimer);
      if (!this.shareLocked) {
        shareEnterTimer = setTimeout(() => {
          if (!this.shareLocked) this.openShareMenu();
        }, 100);
      }
    });

    this.shareFloatBtn.addEventListener('mouseleave', () => {
      this.clearTimer(shareEnterTimer);
      if (!this.shareLocked) {
        shareLeaveTimer = setTimeout(() => {
          if (!this.shareLocked) this.closeShareMenu();
        }, 200);
      }
    });

    // Для мобильных - touch события
    this.shareFloatBtn.addEventListener('touchstart', (e) => {
      e.stopPropagation();
      this.shareLocked = !this.shareLocked;
      this.toggleShareMenu();
    });

    this.shareFloatMenu.addEventListener('mouseenter', () => {
      this.clearTimer(shareLeaveTimer);
      this.clearTimer(shareEnterTimer);
    });

    this.shareFloatMenu.addEventListener('mouseleave', () => {
      if (!this.shareLocked) {
        shareLeaveTimer = setTimeout(() => {
          if (!this.shareLocked) this.closeShareMenu();
        }, 200);
      }
    });

    // Обработка кликов по ссылкам в меню
    this.shareFloatMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const siteName = link.textContent.trim();
        const confirmed = confirm(`Вы уверены что хотите перейти на сайт ${siteName}?`);
        if (confirmed) {
          window.open(link.href, '_blank');
        }
        this.shareLocked = false;
        this.closeShareMenu();
      });
    });

    this.shareFloatMenu.addEventListener('click', (e) => e.stopPropagation());
  }

  toggleShareMenu() {
    if (this.shareLocked) {
      this.openShareMenu();
    } else {
      this.closeShareMenu();
    }
  }

  openShareMenu() {
    this.shareFloatMenu.classList.add('show');
    this.shareFloatMenu.setAttribute('aria-hidden', 'false');
    this.shareFloatBtn.setAttribute('aria-expanded', 'true');
  }

  closeShareMenu() {
    this.shareFloatMenu.classList.remove('show');
    this.shareFloatMenu.setAttribute('aria-hidden', 'true');
    this.shareFloatBtn.setAttribute('aria-expanded', 'false');
    this.shareLocked = false;
  }

  clearTimer(timer) {
    if (timer) clearTimeout(timer);
  }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new NavigationManager();
});

// Ensure submenus start closed on full load
window.addEventListener('load', () => {
  const submenus = document.querySelectorAll('.submenu');
  const submenuButtons = document.querySelectorAll('.submenu-btn');
  
  submenus.forEach(s => s.classList.remove('show'));
  submenuButtons.forEach(btn => btn.setAttribute('aria-expanded', 'false'));
  submenus.forEach(s => s.setAttribute('aria-hidden', 'true'));
});

document.querySelectorAll('.city-card').forEach(card => {
  const bg = card.getAttribute('data-bg');
  if (bg) {
    card.style.backgroundImage = `url(${bg})`;
  }
});

document.querySelectorAll('.city-card a.city-link').forEach(link => {
  link.addEventListener('click', (e) => {
    const cityName = link.querySelector('h2').textContent.split('—')[0].trim();
    alert(`Страница города ${cityName} успешно открыта`);
    // Переход по ссылке произойдет после alert
  });
});

// Сайдбар с городами
const burger = document.getElementById('burger');
const citySidebar = document.getElementById('citySidebar');

if (burger && citySidebar) {
  burger.addEventListener('click', (e) => {
    e.stopPropagation();
    citySidebar.classList.toggle('show');
    citySidebar.setAttribute('aria-hidden', !citySidebar.classList.contains('show'));
  });

  // Закрытие по клику вне
  document.addEventListener('click', (e) => {
    if (!citySidebar.contains(e.target) && !burger.contains(e.target)) {
      citySidebar.classList.remove('show');
      citySidebar.setAttribute('aria-hidden', 'true');
    }
  });

  // Чтобы клики внутри сайдбара не закрывали его
  citySidebar.addEventListener('click', (e) => e.stopPropagation());
}

document.addEventListener("DOMContentLoaded", () => {
  const loadingBar = document.getElementById('loadingBar');
  if (loadingBar) {
    let width = 0;

    // Имитируем прогресс
    const interval = setInterval(() => {
      width += Math.random() * 10; // скорость прогресс-бара
      if (width >= 100) width = 100;
      loadingBar.style.width = width + '%';

      if (width === 100) {
        clearInterval(interval);
        // Убираем полосу после короткой паузы
        setTimeout(() => loadingBar.style.display = 'none', 200);
      }
    }, 200);
  }
});

document.querySelectorAll('#citySidebar a').forEach(link => {
  link.addEventListener('click', (e) => {
    const cityName = link.textContent.trim();
    alert(`Страница города ${cityName} успешно открыта`);
    // Переход по ссылке произойдет после alert
  });
});

const promptBtn = document.getElementById('promptBtn');
if (promptBtn) {
  promptBtn.addEventListener('click', () => {
    const city = prompt("Какой город хотите посетить?");
    if(city) {
      alert(`Вы выбрали: ${city}`);
    } else {
      alert("Вы не выбрали город");
    }
  });
}

document.addEventListener('DOMContentLoaded', function () {
  // "О нас" dropdown hover-пен ашылсын
  var dropdown = document.querySelector('.nav-item.dropdown');

  if (dropdown) {
    dropdown.addEventListener('mouseenter', function () {
      var bsDropdown = new bootstrap.Dropdown(dropdown.querySelector('.dropdown-toggle'));
      bsDropdown.show();
    });

    dropdown.addEventListener('mouseleave', function () {
      var bsDropdown = new bootstrap.Dropdown(dropdown.querySelector('.dropdown-toggle'));
      bsDropdown.hide();
    });
  }
});


// JS для показа toast при клике на рекламу
document.querySelectorAll('.ad-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    const toastEl = document.getElementById('adToast');
    const toast = new bootstrap.Toast(toastEl, { delay: 3000 });
    toast.show();

    // Переход на сайт после короткой задержки (например, 3 секунды)
    const href = btn.getAttribute('href');
    setTimeout(() => {
      window.open(href, '_blank');
    }, 3000);
  });
});
document.addEventListener('DOMContentLoaded', () => {
  const tourPriceInput = document.getElementById('tourPrice');
  const calculateBtn = document.getElementById('calculateBtn');
  const resultBlock = document.querySelector('.calculator-result');
  const totalCostEl = document.getElementById('totalCost');
  const installmentsList = document.getElementById('installmentsList');
  const selectionInfo = document.getElementById('selectionInfo');

  const decreaseBtn = document.getElementById('decreasePeople');
  const increaseBtn = document.getElementById('increasePeople');
  const peopleDisplay = document.getElementById('peopleCountDisplay');
  const discountInfo = document.getElementById('discountInfo');

  let peopleCount = 1;

  function updatePeopleDisplay() {
    peopleDisplay.textContent = peopleCount;
    if (peopleCount === 3) discountInfo.textContent = "Скидка 15%";
    else if (peopleCount === 4) discountInfo.textContent = "Скидка 20%";
    else if (peopleCount >= 5) discountInfo.textContent = "Скидка 25%";
    else discountInfo.textContent = "";
    discountInfo.style.display = discountInfo.textContent ? 'block' : 'none';
  }

  decreaseBtn.addEventListener('click', () => {
    if (peopleCount > 1) {
      peopleCount--;
      updatePeopleDisplay();
    }
  });

  increaseBtn.addEventListener('click', () => {
    if (peopleCount < 10) {
      peopleCount++;
      updatePeopleDisplay();
    }
  });

  calculateBtn.addEventListener('click', () => {
    const price = parseFloat(tourPriceInput.value);
    if (isNaN(price) || price <= 0) {
      alert('Введите корректную цену тура');
      return;
    }

    let discount = 0;
    if (peopleCount === 3) discount = 0.15;
    else if (peopleCount === 4) discount = 0.20;
    else if (peopleCount >= 5) discount = 0.25;

    const totalCost = price * peopleCount * (1 - discount);

    const installmentMonths = [3, 6, 12, 24];
    installmentsList.innerHTML = '';

    installmentMonths.forEach(months => {
      const monthly = Math.round(totalCost / months).toLocaleString('ru-RU') + ' ₸/мес';
      const btn = document.createElement('button');
      btn.textContent = `На ${months} мес`;
      const li = document.createElement('div');
      li.classList.add('installment-item');
      li.appendChild(btn);
      const span = document.createElement('span');
      span.textContent = monthly;
      li.insertBefore(span, btn);
      installmentsList.appendChild(li);
    });

    totalCostEl.textContent = totalCost.toLocaleString('ru-RU') + ' ₸';

    selectionInfo.textContent = `Вы выбрали путевку для ${peopleCount} ${peopleCount===1?'человека':'человек'} и получаете скидку ${Math.round(discount*100)}%`;

    resultBlock.style.display = 'block';
  });

  updatePeopleDisplay();
});
