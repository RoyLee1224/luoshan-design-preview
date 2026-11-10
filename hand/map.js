(() => {
  // 只放粉專與會議中提過的內容；其他據點待學堂補介紹與照片。
  const places = {
    chongde: { name: '崇德小學堂', county: '花蓮・秀林鄉', text: '靠海的學堂。阿浩老師常帶孩子去海邊玩，一起划 SUP。', img: null },
    taiping: { name: '太平小學堂', county: '花蓮・卓溪鄉', text: '介紹與照片待補。', img: null },
    yuli: { name: '玉里小學堂', county: '花蓮・玉里鎮', text: '介紹與照片待補。', img: null },
    gufeng: { name: '古風小學堂', county: '花蓮・卓溪鄉', text: '介紹與照片待補。', img: null },
    shiping: { name: '石平小學堂', county: '花蓮・卓溪鄉', text: '2024 年 5 月開幕。古風國小石平分校停收學生三十年後，村民和老師一起整理教室，讓布農族部落的孩子回到這所學校。', img: ['shiping.jpg', '石平小學堂開幕當天，村民、孩子與老師在教室前合照'] },
    dongli: { name: '東里小學堂', county: '花蓮・富里鄉', text: '介紹與照片待補。', img: null },
    fuli: { name: '富里小學堂', county: '花蓮・富里鄉', text: '2023 年底搬進富里老街上的新家。富里農會的阿姨們每天傍晚幫孩子準備晚餐。', img: ['fuli.jpg', '富里老街上的富里小學堂'] },
    luoshan: { name: '羅山小學堂', county: '花蓮・富里鄉', text: '一切從這裡開始。每到上數學課的夜晚，羅山村總會看到孩子背著書包走過。', img: ['math.jpg', '羅山小學堂的孩子在白板前上數學課'] },
    chishang: { name: '池上小學堂', county: '台東・池上鄉', text: '池上農會也加入供餐，孩子吃的是池上米。', img: ['meal.jpg', '孩子拿著便當笑得很開心'] },
  };
  const pins = [...document.querySelectorAll('.pin')];
  const img = document.getElementById('place-img');
  const show = key => {
    const place = places[key];
    document.getElementById('place-name').textContent = place.name;
    document.getElementById('place-county').textContent = place.county;
    document.getElementById('place-text').textContent = place.text;
    img.src = place.img ? 'img/' + place.img[0] : 'img/paint-yellow.jpg';
    img.alt = place.img ? place.img[1] : '照片待補';
    img.closest('figure').classList.toggle('is-placeholder', !place.img);
    for (const pin of pins) pin.classList.toggle('is-active', pin.dataset.place === key);
    for (const tab of tabs) tab.setAttribute('aria-pressed', tab.dataset.place === key);
  };
  // 手機上地圖太小、點太擠，改用一排可以左右滑的學堂名字，點了卡片就在正下方換掉
  const tabBox = document.querySelector('.place-tabs');
  const tabs = pins.map(pin => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'place-tab'; b.dataset.place = pin.dataset.place;
    b.textContent = pin.getAttribute('aria-label');
    b.setAttribute('aria-pressed', pin.classList.contains('is-active'));
    b.addEventListener('click', () => { show(b.dataset.place); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); });
    tabBox.append(b);
    return b;
  });
  // 一開始就讓目前選的學堂露出來（只捲這一排，不捲整頁）
  const active = tabs.find(t => t.getAttribute('aria-pressed') === 'true');
  if (active) tabBox.scrollLeft = active.offsetLeft - tabBox.offsetLeft - 16;
  for (const pin of pins) {
    pin.title = places[pin.dataset.place].name;
    pin.addEventListener('click', () => show(pin.dataset.place));
  }
})();
