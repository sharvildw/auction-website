const products = [
  {
    title: 'Limited Edition Naruto Shippuden Statue',
    animeName: 'Naruto',
    description: 'A highly detailed, limited edition statue of Naruto Uzumaki in sage mode. Only 500 made worldwide.',
    image: '/images/naruto_statue.png',
    category: 'Figure',
    startingPrice: 150,
    currentBid: 150,
    auctionStartTime: new Date(),
    auctionEndTime: new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    status: 'active'
  },
  {
    title: 'Original Dragon Ball Z Animation Cel',
    animeName: 'Dragon Ball Z',
    description: 'An original, hand-painted animation cel used in the production of Dragon Ball Z featuring Goku. Includes certificate of authenticity.',
    image: '/images/goku_cel.png',
    category: 'Art',
    startingPrice: 500,
    currentBid: 500,
    auctionStartTime: new Date(),
    auctionEndTime: new Date(new Date().getTime() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    status: 'active'
  },
  {
    title: 'Signed Attack on Titan Manga Volume 1',
    animeName: 'Attack on Titan',
    description: 'The first volume of the Attack on Titan manga, signed by the creator Hajime Isayama. Mint condition.',
    image: 'https://images.unsplash.com/photo-1541562232579-512a21360020?q=80&w=1000&auto=format&fit=crop',
    category: 'Art',
    startingPrice: 300,
    currentBid: 300,
    auctionStartTime: new Date(),
    auctionEndTime: new Date(new Date().getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
    status: 'active'
  },
  {
    title: 'Demon Slayer Nichirin Sword Replica',
    animeName: 'Demon Slayer',
    description: 'A 1:1 scale, high-quality metal replica of Tanjiro Kamado\'s Nichirin Sword.',
    image: '/images/nichirin_sword.png',
    category: 'Accessory',
    startingPrice: 200,
    currentBid: 200,
    auctionStartTime: new Date(),
    auctionEndTime: new Date(new Date().getTime() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
    status: 'active'
  },
  {
    title: 'My Hero Academia Exclusive Hoodie',
    animeName: 'My Hero Academia',
    description: 'An exclusive, unreleased U.A. High School hoodie. Size Large. Perfect for cosplay or casual wear.',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=1000&auto=format&fit=crop',
    category: 'Apparel',
    startingPrice: 50,
    currentBid: 50,
    auctionStartTime: new Date(),
    auctionEndTime: new Date(new Date().getTime() + 1 * 24 * 60 * 60 * 1000), // 1 day from now
    status: 'active'
  }
];

module.exports = products;
