/* ============================================================================
 * RPS A2Z SERVICES — Central Services & Products Data
 * Edit `showOnHome: true` or `false` on any item to control what appears on
 * the Home page (index.html). You can also toggle them live on index.html
 * using the "Allow / Manage Home Products" button and copy updated data here.
 * ============================================================================ */

window.RPS_CONFIG = {
  brandName: 'RPS A2Z SERVICES',
  website: 'rpsa2z.github.io',
  waNumber: '918765951002',
  primaryPhone: '8765951002',
  secondaryPhone: '9112559641',
  branches: [
    {
      label: 'Branch 1 · Main Hub',
      name: 'Kamta, Faizabad Road, Gomti Nagar',
      city: 'Lucknow, Uttar Pradesh',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Kamta+Faizabad+Road+Gomti+Nagar+Lucknow',
      accentTop: 'from-royal to-cyan-400',
      iconGrad: 'from-royal to-cyan-500',
      badgeClass: 'bg-royal-light text-royal hover:bg-blue-100',
      labelClass: 'text-royal'
    },
    {
      label: 'Branch 2',
      name: 'Verma Market, Samesi - Nagram Road',
      city: 'Lucknow, Uttar Pradesh',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Verma+Market+Samesi+Nagram+Road+Lucknow',
      accentTop: 'from-amber-400 to-pink-500',
      iconGrad: 'from-amber-400 to-orange-500',
      badgeClass: 'bg-amber-light text-amber-dark hover:bg-amber-200',
      labelClass: 'text-amber-dark'
    }
  ]
};

window.RPS_SERVICES = [
  {
    id: 'printing',
    page: 'printing.html',
    shortNav: 'Printing',
    emoji: '🖨️',
    titleEn: 'Printing',
    titleHi: 'प्रिंटिंग',
    tagline: 'शादी कार्ड, कैलेण्डर, कलर/B&W प्रिंट, बैनर, फ्लेक्स, लेमिनेशन एवं स्पाइरल बाइंडिंग — तेज और साफ प्रिंटिंग।',
    heroSubtitle: 'Digital & Screen Printing in Lucknow — Wedding Cards, Calendars, Banners, Visiting Cards, Xerox & Office Documents with sharp colors and fast turnaround.',
    ctaLabel: 'Open Printing Page →',
    theme: {
      topBar: 'from-pink-500 via-rose-500 to-pink-400',
      iconGrad: 'from-pink-500 to-rose-400',
      titleHiColor: 'text-pink-600',
      btnGrad: 'from-pink-500 to-rose-500',
      pillActive: 'bg-gradient-to-r from-pink-500 to-rose-500 text-white border-transparent shadow-sm',
      pillIdle: 'bg-pink-50 text-pink-700 border-pink-200 hover:bg-pink-100',
      heroBg: 'from-pink-50 via-rose-50 to-white',
      badgeBg: 'bg-pink-100 text-pink-700 border-pink-200',
      shadow: 'shadow-pink-500/10'
    },
    iconSvg: '<svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>',
    items: [
      { id: 'pr-wedding-card', shortLabel: 'Wedding Card', nameEn: 'Wedding Card', nameHi: 'शादी कार्ड', priceText: 'Custom Quote', desc: 'Stylish & traditional shaadi cards, mundan & invitation cards with custom Hindi/English printing.', tag: 'Popular', showOnHome: true },
      { id: 'pr-calendar', shortLabel: 'Calendar', nameEn: 'Calendar', nameHi: 'कैलेण्डर', priceText: 'Custom Quote', desc: 'Personalized photo calendars, wall calendars aur business promotional calendars.', tag: 'Seasonal', showOnHome: false },
      { id: 'pr-color-bw', shortLabel: 'Color & B/W Printing', nameEn: 'Color & B/W Printing', nameHi: 'कलर एवं B/W प्रिंटिंग', priceText: 'Best Rate', desc: 'High-clarity laser color and black & white document printing for school, college & office.', tag: 'Fast Print', showOnHome: false },
      { id: 'pr-xerox', shortLabel: 'Xerox / Photocopy', nameEn: 'Xerox / Photocopy', nameHi: 'फोटो कॉपी', priceText: 'Best Rate', desc: 'Bulk aur single page crisp photocopy — Aadhar, forms, notes aur office files.', tag: 'Walk-in', showOnHome: false },
      { id: 'pr-photo-printing', shortLabel: 'Photo Printing', nameEn: 'Photo Printing', nameHi: 'फोटो प्रिंटिंग', priceText: 'Best Rate', desc: 'Glossy HD photo prints in passport, 4×6, 5×7, A4 aur 12×18 sizes.', tag: 'HD Quality', showOnHome: false },
      { id: 'pr-visiting-card', shortLabel: 'Visiting Card', nameEn: 'Visiting Card', nameHi: 'विजिटिंग कार्ड', priceText: 'Custom Quote', desc: 'Matte, glossy aur textured business cards — bulk aur urgent printing available.', tag: 'Business', showOnHome: true },
      { id: 'pr-pamphlet-poster', shortLabel: 'Pamphlet & Poster', nameEn: 'Pamphlet & Poster', nameHi: 'पम्पलेट एवं पोस्टर', priceText: 'Custom Quote', desc: 'Shop promotion pamphlets, coaching posters, handbills aur event flyers.', tag: 'Marketing', showOnHome: false },
      { id: 'pr-banner-flex', shortLabel: 'Banner & Flex', nameEn: 'Banner & Flex', nameHi: 'बैनर एवं फ्लेक्स', priceText: 'Custom Quote', desc: 'Outdoor weather-resistant flex banners, shop boards, standees aur event backdrops.', tag: 'Outdoor', showOnHome: true },
      { id: 'pr-sticker', shortLabel: 'Sticker', nameEn: 'Sticker', nameHi: 'स्टीकर', priceText: 'Custom Quote', desc: 'Custom product labels, branding stickers aur die-cut vinyl/paper stickers.', tag: 'Custom', showOnHome: false },
      { id: 'pr-lamination', shortLabel: 'Lamination', nameEn: 'Lamination', nameHi: 'लेमिनेशन', priceText: 'Best Rate', desc: 'Hot & glossy document lamination for certificates, ID cards, charts aur posters.', tag: 'Protection', showOnHome: false },
      { id: 'pr-spiral-binding', shortLabel: 'Spiral Binding', nameEn: 'Spiral Binding', nameHi: 'स्पाइरल बाइंडिंग', priceText: 'Best Rate', desc: 'Neat spiral binding for college projects, notes, booklets aur office reports.', tag: 'Office/Study', showOnHome: false }
    ]
  },
  {
    id: 'photo-frame',
    page: 'photo-frame.html',
    shortNav: 'Photo Frame',
    emoji: '🖼️',
    titleEn: 'Photo Frame',
    titleHi: 'फोटो फ्रेम',
    tagline: 'Normal A4 ₹250 से लेकर 12×18 NT HD Sheet ₹599 aur Custom Acrylic Frames — 24-Hr ऑनलाइन ऑर्डर उपलब्ध।',
    heroSubtitle: 'Custom Wooden, Laminated, NT HD Sheet & Premium Acrylic Photo Frames in Lucknow. Transparent pricing & 24-hour WhatsApp ordering.',
    ctaLabel: 'Open Photo Frame Page →',
    theme: {
      topBar: 'from-sky-500 via-cyan-400 to-blue-500',
      iconGrad: 'from-sky-400 to-cyan-500',
      titleHiColor: 'text-cyan-600',
      btnGrad: 'from-sky-500 to-cyan-500',
      pillActive: 'bg-gradient-to-r from-sky-500 to-cyan-500 text-white border-transparent shadow-sm',
      pillIdle: 'bg-cyan-50 text-cyan-700 border-cyan-200 hover:bg-cyan-100',
      heroBg: 'from-sky-50 via-cyan-50 to-white',
      badgeBg: 'bg-cyan-100 text-cyan-700 border-cyan-200',
      shadow: 'shadow-cyan-500/10'
    },
    iconSvg: '<svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 16l5-5 4 4 5-6 4 5"/></svg>',
    pricingPlans: [
      { id: 'plan-a4-unlam', label: 'Popular Starter', title: 'Normal A4 (8×12) Unlaminated', price: '₹250', note: 'Starting range ₹299 for framed/upgraded variants', points: ['Crisp A4 HD Photo Print', 'Clean wall-ready backing', 'Ideal for gifts & offices'], bar: 'from-pink-500 to-rose-400', btn: 'from-pink-500 to-rose-500 text-white', featured: false, waText: 'Hello RPS A2Z SERVICES, I want to order Normal A4 (8x12) Unlaminated Photo Frame (₹250).' },
      { id: 'plan-a4-hd', label: 'HD Gloss Finish', title: 'A4 (8×12) HD NT Sheet Frame', price: 'Best Price', note: 'Upgraded A4 range starts ₹299+', points: ['Waterproof NT HD Sheet', 'Non-breakable glossy look', 'Rich long-lasting colors'], bar: 'from-sky-400 to-cyan-500', btn: 'from-sky-500 to-cyan-500 text-white', featured: false, waText: 'Hello RPS A2Z SERVICES, please share the price for A4 (8x12) HD NT Sheet Frame.' },
      { id: 'plan-12x18-unlam', label: 'Wall Favorite', title: '12×18 Unlaminated', price: '₹499', note: 'Large statement wall size', points: ['Big 12×18 portrait/landscape', 'Sharp wedding/family print', 'Pickup at both branches'], bar: 'from-emerald-400 to-teal-500', btn: 'from-emerald-500 to-teal-600 text-white', featured: false, waText: 'Hello RPS A2Z SERVICES, I want to order 12x18 Unlaminated Photo Frame (₹499).' },
      { id: 'plan-12x18-hd', label: '★ Bestseller', title: '12×18 NT HD Sheet', price: '₹599', note: 'Top-selling wedding gift frame', points: ['Ultra-glossy NT HD Sheet', 'Moisture & dust resistant', 'Stunning wedding portrait look'], bar: 'from-amber-300 via-amber to-orange-500', btn: 'from-amber-400 to-orange-500 text-navy', featured: true, waText: 'Hello RPS A2Z SERVICES, I want to order 12x18 NT HD Sheet Photo Frame (₹599).' },
      { id: 'plan-acrylic', label: 'Custom Luxury', title: 'Acrylic Photo Frames', price: 'Custom Quote', note: 'Get Quote on WhatsApp', points: ['Glass-like crystal clarity', 'Shatterproof modern finish', 'Stud mount & table options'], bar: 'from-royal via-indigo-600 to-purple-600', btn: 'from-royal to-indigo-600 text-white', featured: false, waText: 'Hello RPS A2Z SERVICES, please share a quote for Custom Acrylic Photo Frames.' }
    ],
    items: [
      { id: 'fr-all-size', shortLabel: 'All Size Frame', nameEn: 'All Size Photo Frame', nameHi: 'सभी आकार के फोटो फ्रेम', priceText: '₹250 onwards', desc: 'A4 (8×12), 12×18 aur sabhi custom sizes mein premium wall/table frames.', tag: 'All Sizes', showOnHome: true },
      { id: 'fr-collage', shortLabel: 'Collage Frame', nameEn: 'Collage Photo Frame', nameHi: 'कोलाज फोटो फ्रेम', priceText: 'Custom Quote', desc: 'Multiple yaadon ko ek hi khoobsurat frame design mein sajayein — birthday & anniversary special.', tag: 'Gift Idea', showOnHome: false },
      { id: 'fr-family', shortLabel: 'Family Frame', nameEn: 'Family Photo Frame', nameHi: 'फैमिली फोटो फ्रेम', priceText: '₹499 onwards', desc: 'Ghar ke living room ke liye durable aur crisp family portrait frames.', tag: 'Home Decor', showOnHome: false },
      { id: 'fr-wedding', shortLabel: 'Wedding Frame', nameEn: 'Wedding Photo Frame', nameHi: 'शादी फोटो फ्रेम', priceText: '₹599 (12×18 HD)', desc: 'Shaadi aur reception ki khaas photos ke liye ultra-glossy NT HD Sheet finishing.', tag: 'Bestseller', showOnHome: true },
      { id: 'fr-customized', shortLabel: 'Customized Frame', nameEn: 'Customized Photo Frame', nameHi: 'कस्टमाइज्ड फोटो फ्रेम', priceText: 'Custom Quote', desc: 'Naam, date, wishes ya custom border design ke saath personalized gift frames.', tag: 'Personalized', showOnHome: false },
      { id: 'fr-glass', shortLabel: 'Glass Frame', nameEn: 'Glass Photo Frame', nameHi: 'ग्लास फोटो फ्रेम', priceText: '₹299 onwards', desc: 'Classic crystal glass finishing with sturdy wooden & fibre border options.', tag: 'Classic', showOnHome: false },
      { id: 'fr-wall', shortLabel: 'Wall Frame', nameEn: 'Wall Photo Frame', nameHi: 'वॉल फोटो फ्रेम', priceText: '₹499 onwards', desc: 'Ready-to-hang lightweight aur मजबूत wall frames home & office decor ke liye.', tag: 'Wall Ready', showOnHome: false },
      { id: 'fr-acrylic', shortLabel: 'Acrylic Frame', nameEn: 'Acrylic Photo Frame', nameHi: 'एक्रेलिक फोटो फ्रेम', priceText: 'Get Quote on WhatsApp', desc: 'Premium shatterproof glass-like acrylic frames — custom sizes & stud mount.', tag: 'Luxury', showOnHome: true }
    ]
  },
  {
    id: 'graphic-designing',
    page: 'graphic-designing.html',
    shortNav: 'Graphic Design',
    emoji: '🎨',
    titleEn: 'Graphic Designing',
    titleHi: 'ग्राफिक डिजाइनिंग',
    tagline: 'Logo, Banner, Social Media Post, Wedding Card, Menu Card, Certificate, Photo Editing & Thumbnail Designing।',
    heroSubtitle: 'Creative CorelDRAW layouts, brand logos, promotional posters, social media creatives, photo editing & custom file designing — print-ready quality.',
    ctaLabel: 'Open Graphic Design Page →',
    theme: {
      topBar: 'from-amber-400 via-yellow-400 to-orange-500',
      iconGrad: 'from-amber-400 to-orange-400',
      titleHiColor: 'text-amber-dark',
      btnGrad: 'from-amber-400 to-orange-500',
      pillActive: 'bg-gradient-to-r from-amber-400 to-orange-500 text-white border-transparent shadow-sm',
      pillIdle: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100',
      heroBg: 'from-amber-50 via-yellow-50 to-white',
      badgeBg: 'bg-amber-100 text-amber-800 border-amber-200',
      shadow: 'shadow-amber-500/10'
    },
    iconSvg: '<svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"/></svg>',
    items: [
      { id: 'gd-logo', shortLabel: 'Logo Designing', nameEn: 'Logo Designing', nameHi: 'लोगो डिजाइनिंग', priceText: 'Custom Quote', desc: 'Unique, memorable brand logos for shops, startups, schools aur YouTube channels.', tag: 'Branding', showOnHome: true },
      { id: 'gd-banner', shortLabel: 'Banner Designing', nameEn: 'Banner Designing', nameHi: 'बैनर डिजाइनिंग', priceText: 'Custom Quote', desc: 'Eye-catching CorelDRAW flex, hoarding, shop board aur stage backdrop designs.', tag: 'Print-Ready', showOnHome: false },
      { id: 'gd-social', shortLabel: 'Social Media Post', nameEn: 'Social Media Post', nameHi: 'सोशल मीडिया पोस्ट डिजाइन', priceText: 'Custom Quote', desc: 'Instagram, Facebook aur WhatsApp festival/offer creatives jo zyada reach laayein.', tag: 'Digital', showOnHome: false },
      { id: 'gd-wedding-card', shortLabel: 'Wedding Card Design', nameEn: 'Wedding Card Designing', nameHi: 'शादी कार्ड डिजाइनिंग', priceText: 'Custom Quote', desc: 'Digital e-invite aur print-ready Hindi/English shaadi card layouts.', tag: 'Popular', showOnHome: false },
      { id: 'gd-menu', shortLabel: 'Menu Card', nameEn: 'Menu Card Designing', nameHi: 'मेन्यू कार्ड डिजाइनिंग', priceText: 'Custom Quote', desc: 'Restaurants, cafes aur sweets shops ke liye attractive modern menu cards.', tag: 'Hospitality', showOnHome: false },
      { id: 'gd-certificate', shortLabel: 'Certificate Design', nameEn: 'Certificate Designing', nameHi: 'प्रमाण पत्र डिजाइनिंग', priceText: 'Custom Quote', desc: 'Schools, coaching institutes aur competitions ke liye crisp certificates.', tag: 'Institute', showOnHome: false },
      { id: 'gd-photo-edit', shortLabel: 'Photo Editing', nameEn: 'Photo Editing', nameHi: 'फोटो एडिटिंग', priceText: 'Custom Quote', desc: 'Background removal, old photo restoration, retouching aur color enhancement.', tag: 'Retouch', showOnHome: false },
      { id: 'gd-thumbnail', shortLabel: 'Thumbnail Design', nameEn: 'Thumbnail Designing', nameHi: 'थंबनेल डिजाइनिंग', priceText: 'Custom Quote', desc: 'High-CTR YouTube aur video thumbnails jo turant attention capture karein.', tag: 'Creator', showOnHome: false }
    ]
  },
  {
    id: 'photo-video',
    page: 'photo-video.html',
    shortNav: 'Photo & Video',
    emoji: '📸',
    titleEn: 'Photo & Video',
    titleHi: 'वीडियोग्राफी',
    tagline: 'Wedding Photography, Cinematic Video, Drone Shoot, Event Coverage, Album/Reel Editing & Passport Photos।',
    heroSubtitle: 'Capture every celebration in cinematic quality — Wedding Photography, Drone Videography, Event Coverage & Studio Portrait Services in Lucknow.',
    ctaLabel: 'Open Photo & Video Page →',
    theme: {
      topBar: 'from-purple-600 via-fuchsia-500 to-pink-500',
      iconGrad: 'from-purple-600 to-fuchsia-500',
      titleHiColor: 'text-purple-600',
      btnGrad: 'from-purple-600 to-fuchsia-500',
      pillActive: 'bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white border-transparent shadow-sm',
      pillIdle: 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100',
      heroBg: 'from-purple-50 via-fuchsia-50 to-white',
      badgeBg: 'bg-purple-100 text-purple-700 border-purple-200',
      shadow: 'shadow-purple-500/10'
    },
    iconSvg: '<svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><circle cx="12" cy="13" r="3"/></svg>',
    items: [
      { id: 'pv-wedding', shortLabel: 'Wedding Photography', nameEn: 'Wedding Photography', nameHi: 'शादी फोटोग्राफी', priceText: 'Custom Package', desc: 'Candid aur traditional wedding coverage — har emotion aur ritual ko crisp capture karein.', tag: 'Wedding', showOnHome: true },
      { id: 'pv-cinematic', shortLabel: 'Cinematic Video', nameEn: 'Cinematic Videography', nameHi: 'सिनेमैटिक वीडियो', priceText: 'Custom Package', desc: 'Film-style highlight teasers, slow-motion frames aur crisp audio/color grading.', tag: 'Trending', showOnHome: false },
      { id: 'pv-drone', shortLabel: 'Drone Shoot', nameEn: 'Drone Videography', nameHi: 'ड्रोन वीडियोग्राफी', priceText: 'Custom Package', desc: 'Grand aerial shots venues, baraat, functions aur real-estate shoots ke liye.', tag: 'Aerial 4K', showOnHome: false },
      { id: 'pv-event', shortLabel: 'Event Coverage', nameEn: 'Event Coverage', nameHi: 'इवेंट एवं पार्टी कवरेज', priceText: 'Custom Package', desc: 'Birthdays, engagements, school functions aur corporate events ke complete packages.', tag: 'Events', showOnHome: false },
      { id: 'pv-album-reel', shortLabel: 'Album & Reel Edit', nameEn: 'Album & Reel Editing', nameHi: 'एल्बम एवं रील एडिटिंग', priceText: 'Custom Quote', desc: 'Karizma/Canvera style wedding albums aur trendy Instagram reels editing.', tag: 'Post-Prod', showOnHome: false },
      { id: 'pv-passport', shortLabel: 'Passport Photo', nameEn: 'Passport Size Photo', nameHi: 'पासपोर्ट साइज फोटो', priceText: 'Instant Print', desc: 'Urgent passport, visa, PAN/Aadhar aur job form photos — minutes mein ready.', tag: 'Urgent', showOnHome: false }
    ]
  },
  {
    id: 'excel-mis',
    page: 'excel-mis.html',
    shortNav: 'Excel MIS',
    emoji: '📊',
    titleEn: 'Excel MIS',
    titleHi: 'रिपोर्ट्स & डैशबोर्ड',
    tagline: 'Automated Dashboards, Pivot Tables, Power Query, Sales & Collection Reports — hours ka kaam seconds mein।',
    heroSubtitle: 'Smart Excel MIS Automation for shops, distributors, offices & schools — refresh once and get live sales, collection, payroll & stock insights.',
    ctaLabel: 'Open Excel MIS Page →',
    showDarkDashboard: true,
    theme: {
      topBar: 'from-emerald-500 via-teal-400 to-green-500',
      iconGrad: 'from-emerald-500 to-teal-500',
      titleHiColor: 'text-emerald-600',
      btnGrad: 'from-emerald-500 to-teal-600',
      pillActive: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-transparent shadow-sm',
      pillIdle: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
      heroBg: 'from-emerald-50 via-teal-50 to-white',
      badgeBg: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      shadow: 'shadow-emerald-500/10'
    },
    iconSvg: '<svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>',
    items: [
      { id: 'mis-dashboard', shortLabel: 'Automated Dashboards', nameEn: 'Automated Dashboards', nameHi: 'ऑटोमेटेड डैशबोर्ड', priceText: 'Free Consultation', desc: 'Interactive KPI management dashboards — sales, targets aur trends ek glance mein.', tag: 'Popular', showOnHome: true },
      { id: 'mis-pivot', shortLabel: 'Pivot & Slicers', nameEn: 'Pivot Tables & Slicers', nameHi: 'पिवट टेबल & स्लाइसर', priceText: 'Free Consultation', desc: 'Click-to-filter dynamic reports region, staff, product ya month-wise analysis ke liye.', tag: 'Analytics', showOnHome: false },
      { id: 'mis-pq', shortLabel: 'Power Query', nameEn: 'Power Query Reports', nameHi: 'पावर क्वेरी ऑटोमेशन', priceText: 'Free Consultation', desc: 'Multiple Excel/CSV files ko ek click mein clean, combine aur auto-update karein.', tag: 'Automation', showOnHome: false },
      { id: 'mis-sales', shortLabel: 'Sales & Collection', nameEn: 'Sales & Collection', nameHi: 'सेल्स एवं कलेक्शन रिपोर्ट', priceText: 'Free Consultation', desc: 'Party-wise outstanding, ageing, daily collection aur target vs achievement tracker.', tag: 'Finance', showOnHome: false },
      { id: 'mis-payroll', shortLabel: 'Attendance & Payroll', nameEn: 'Attendance & Payroll', nameHi: 'सैलरी एवं अटेंडेंस शीट', priceText: 'Free Consultation', desc: 'Automated staff attendance, overtime, leave deduction aur salary slip generation.', tag: 'HR Sheet', showOnHome: false },
      { id: 'mis-stock', shortLabel: 'Stock & Profit Track', nameEn: 'Stock & Profit Track', nameHi: 'स्टॉक और प्रॉफिट रिपोर्ट', priceText: 'Free Consultation', desc: 'Opening/closing inventory, reorder alerts aur live margin/profit calculation.', tag: 'Inventory', showOnHome: false }
    ]
  },
  {
    id: 'apps-script',
    page: 'apps-script.html',
    shortNav: 'Web & Auto',
    emoji: '💻',
    titleEn: 'Websites & Automation',
    titleHi: 'वेबसाइट्स एवं ऑटोमेशन',
    tagline: 'Custom Websites, Automated CRM, Billing & Auto PDF, Stock Apps, AppSheet Mobile Tools aur WhatsApp/Email Alerts।',
    heroSubtitle: 'Custom Business Websites & Cloud Automation Apps powered by Google Sheets, Apps Script & AppSheet — run your CRM, billing & inventory right from your phone.',
    ctaLabel: 'Explore Websites & Automation →',
    showDarkDashboard: true,
    theme: {
      topBar: 'from-royal via-indigo-500 to-violet-500',
      iconGrad: 'from-royal to-indigo-600',
      titleHiColor: 'text-indigo-600',
      btnGrad: 'from-royal to-indigo-600',
      pillActive: 'bg-gradient-to-r from-royal to-indigo-600 text-white border-transparent shadow-sm',
      pillIdle: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100',
      heroBg: 'from-blue-50 via-indigo-50 to-white',
      badgeBg: 'bg-indigo-100 text-indigo-700 border-indigo-200',
      shadow: 'shadow-indigo-500/10'
    },
    iconSvg: '<svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/></svg>',
    items: [
      { id: 'as-crm', shortLabel: 'Automated CRM', nameEn: 'Automated CRM', nameHi: 'कस्टमर लीड CRM सिस्टम', priceText: 'Free Consultation', desc: 'Lead tracking, follow-up reminders, status pipeline aur team performance live Sheets par.', tag: 'Cloud App', showOnHome: true },
      { id: 'as-billing', shortLabel: 'Billing & Auto PDF', nameEn: 'Billing & Auto PDF', nameHi: 'बिलिंग एवं ऑटो इनवॉइस', priceText: 'Free Consultation', desc: 'GST/non-GST bill generate karein, auto PDF save aur customer email/WhatsApp dispatch.', tag: 'Auto Invoice', showOnHome: false },
      { id: 'as-inventory', shortLabel: 'Inventory App', nameEn: 'Inventory & Stock App', nameHi: 'स्टॉक मैनेजमेंट ऐप', priceText: 'Free Consultation', desc: 'Real-time purchase/sale entry, godown stock balance aur low-stock warning alerts.', tag: 'Stock', showOnHome: false },
      { id: 'as-appsheet', shortLabel: 'AppSheet Mobile', nameEn: 'AppSheet Mobile Apps', nameHi: 'मोबाइल डेटा एंट्री टूल', priceText: 'Free Consultation', desc: 'Field staff ke liye custom Android/iOS data collection app — bina heavy coding ke.', tag: 'Mobile App', showOnHome: false },
      { id: 'as-alerts', shortLabel: 'Auto Email / Alerts', nameEn: 'Auto Email / Alerts', nameHi: 'ऑटोमैटिक अलर्ट्स', priceText: 'Free Consultation', desc: 'Scheduled daily summary reports, payment due reminders aur instant form notifications.', tag: 'Alerts', showOnHome: false },
      { id: 'as-custom-sheets', shortLabel: 'Custom Google Sheets', nameEn: 'Custom Google Sheets', nameHi: 'बिजनेस ऑटोमेशन', priceText: 'Free Consultation', desc: 'Apke exact workflow ke hisaab se bespoke Google Forms + Sheets web apps.', tag: 'Custom', showOnHome: false }
    ]
  }
];

/* ===== Shared Live Sync Helper (Admin Panel <-> CRM <-> Website) ===== */
window.RPS_SERVICES_KEY = 'rps_services_override_v1';

window.RPS_THEME_PRESETS = {
  pink: {
    label: 'Pink / Rose',
    topBar: 'from-pink-500 via-rose-500 to-pink-400',
    iconGrad: 'from-pink-500 to-rose-400',
    titleHiColor: 'text-pink-600',
    btnGrad: 'from-pink-500 to-rose-500',
    pillActive: 'bg-gradient-to-r from-pink-500 to-rose-500 text-white border-transparent shadow-sm',
    pillIdle: 'bg-pink-50 text-pink-700 border-pink-200 hover:bg-pink-100',
    heroBg: 'from-pink-50 via-rose-50 to-white',
    badgeBg: 'bg-pink-100 text-pink-700 border-pink-200',
    shadow: 'shadow-pink-500/10'
  },
  cyan: {
    label: 'Cyan / Sky',
    topBar: 'from-sky-500 via-cyan-400 to-blue-500',
    iconGrad: 'from-sky-400 to-cyan-500',
    titleHiColor: 'text-cyan-600',
    btnGrad: 'from-sky-500 to-cyan-500',
    pillActive: 'bg-gradient-to-r from-sky-500 to-cyan-500 text-white border-transparent shadow-sm',
    pillIdle: 'bg-cyan-50 text-cyan-700 border-cyan-200 hover:bg-cyan-100',
    heroBg: 'from-sky-50 via-cyan-50 to-white',
    badgeBg: 'bg-cyan-100 text-cyan-700 border-cyan-200',
    shadow: 'shadow-cyan-500/10'
  },
  amber: {
    label: 'Amber / Gold',
    topBar: 'from-amber-400 via-yellow-400 to-orange-500',
    iconGrad: 'from-amber-400 to-orange-400',
    titleHiColor: 'text-amber-dark',
    btnGrad: 'from-amber-400 to-orange-500',
    pillActive: 'bg-gradient-to-r from-amber-400 to-orange-500 text-white border-transparent shadow-sm',
    pillIdle: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100',
    heroBg: 'from-amber-50 via-yellow-50 to-white',
    badgeBg: 'bg-amber-100 text-amber-800 border-amber-200',
    shadow: 'shadow-amber-500/10'
  },
  purple: {
    label: 'Purple / Fuchsia',
    topBar: 'from-purple-600 via-fuchsia-500 to-pink-500',
    iconGrad: 'from-purple-600 to-fuchsia-500',
    titleHiColor: 'text-purple-600',
    btnGrad: 'from-purple-600 to-fuchsia-500',
    pillActive: 'bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white border-transparent shadow-sm',
    pillIdle: 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100',
    heroBg: 'from-purple-50 via-fuchsia-50 to-white',
    badgeBg: 'bg-purple-100 text-purple-700 border-purple-200',
    shadow: 'shadow-purple-500/10'
  },
  emerald: {
    label: 'Emerald / Teal',
    topBar: 'from-emerald-500 via-teal-400 to-green-500',
    iconGrad: 'from-emerald-500 to-teal-500',
    titleHiColor: 'text-emerald-600',
    btnGrad: 'from-emerald-500 to-teal-600',
    pillActive: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-transparent shadow-sm',
    pillIdle: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    heroBg: 'from-emerald-50 via-teal-50 to-white',
    badgeBg: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    shadow: 'shadow-emerald-500/10'
  },
  indigo: {
    label: 'Royal Blue / Indigo',
    topBar: 'from-royal via-indigo-500 to-violet-500',
    iconGrad: 'from-royal to-indigo-600',
    titleHiColor: 'text-indigo-600',
    btnGrad: 'from-royal to-indigo-600',
    pillActive: 'bg-gradient-to-r from-royal to-indigo-600 text-white border-transparent shadow-sm',
    pillIdle: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100',
    heroBg: 'from-blue-50 via-indigo-50 to-white',
    badgeBg: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    shadow: 'shadow-indigo-500/10'
  }
};

window.RPS_DEFAULT_SERVICES = JSON.parse(JSON.stringify(window.RPS_SERVICES));

window.loadSyncedServices = function () {
  try {
    const raw = localStorage.getItem(window.RPS_SERVICES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return JSON.parse(JSON.stringify(window.RPS_DEFAULT_SERVICES));
};

window.saveSyncedServices = function (list) {
  localStorage.setItem(window.RPS_SERVICES_KEY, JSON.stringify(list));
  window.RPS_SERVICES = list;
};

// Always load latest synced services automatically on every page!
window.RPS_SERVICES = window.loadSyncedServices();
