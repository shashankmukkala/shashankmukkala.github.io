/* Every photo on the site. Captions are what visitors read.
   wide / tall: where a print lands on a wide or narrow screen.
   [left, top, width, tilt], as a share of the table's width, tilt in degrees. */
window.PHOTOS = {
  me: [
    { src: 'images/shashank.jpg', alt: 'Shashank laughing in a yellow checked shirt', caption: 'Me, off duty' },
    { src: 'images/mirror.jpg', alt: 'Shashank taking a mirror selfie in a red printed shirt', caption: 'Me, mirror check' },
    { src: 'images/suit.jpg', alt: 'Shashank in a navy suit and tie', caption: 'Me, dressed up' }
  ],
  travel: {
    height: { wide: .66, tall: 2.42 },
    prints: [
      { src: 'images/travel/planes.jpg', size: [1600, 900], alt: 'One plane taking off above another on the runway, in black and white', caption: 'One leaving, one waiting', wide: [.255, .01, .45, 1.2], tall: [.03, .87, .94, -1.5] },
      { src: 'images/travel/mountains.jpg', size: [960, 1280], alt: 'Mountain ridge catching orange light under a teal sky', caption: 'Last light', wide: [.01, .1, .265, -4], tall: [0, .02, .49, -3] },
      { src: 'images/travel/temple.jpg', size: [1080, 1440], alt: 'Carved stone temple tower against a blue sky', caption: 'Every inch carved', wide: [.7, .07, .285, 3.5], tall: [.505, .1, .49, 3] },
      { src: 'images/travel/cloud.jpg', size: [1080, 1440], alt: 'A single pink cloud glowing in a grey evening sky', caption: 'One pink cloud', wide: [.38, .32, .215, -2.5], tall: [.2, 1.5, .6, 2.5] }
    ]
  },
  food: {
    height: { wide: .56, tall: 1.85 },
    prints: [
      { src: 'images/food/fried-rice.jpg', size: [1080, 1440], alt: 'Plate of fried rice held up in a car, rain on the windows', caption: 'Fried rice, rainy night', wide: [.01, .08, .28, -4.5], tall: [0, .02, .49, -3] },
      { src: 'images/food/banana-leaf.jpg', size: [1080, 1440], alt: 'Three small stuffed rounds on a banana leaf', caption: 'Dinner on a banana leaf', wide: [.245, .015, .28, 2], tall: [.505, .12, .49, 3] },
      { src: 'images/food/pasta.jpg', size: [1080, 1440], alt: 'Green penne with cashews, and a basket of bread', caption: 'Penne with cashews', wide: [.475, .1, .28, -2], tall: [0, .86, .49, 2] },
      { src: 'images/food/breakfast.jpg', size: [1080, 1440], alt: 'Avocado toast, a flaky pastry and chocolate toast on a sunny table', caption: 'Breakfast in Pondicherry', wide: [.71, .03, .28, 4.5], tall: [.505, .97, .49, -2.5] }
    ]
  }
};
