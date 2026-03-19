import express from "express";
import Category from "../models/Category.js";
import Product from "../models/Product.js";

const router = express.Router();

/*
   PRODUCT DATA TEMPLATES BY CATEGORY KEYWORD */

const MOBILE_BRANDS = [
  "Samsung",
  "Apple",
  "Xiaomi",
  "Realme",
  "OnePlus",
  "Vivo",
  "OPPO",
  "Motorola",
];
const LAPTOP_BRANDS = [
  "Dell",
  "HP",
  "Lenovo",
  "Asus",
  "Acer",
  "Apple",
  "MSI",
  "Microsoft",
];
const TV_BRANDS = [
  "Samsung",
  "LG",
  "Sony",
  "Mi",
  "TCL",
  "Vu",
  "OnePlus",
  "Hisense",
];
const APPLIANCE_BRANDS = [
  "LG",
  "Samsung",
  "Whirlpool",
  "Bosch",
  "IFB",
  "Haier",
  "Godrej",
  "Voltas",
];
const HEADPHONE_BRANDS = [
  "Sony",
  "Boat",
  "JBL",
  "Sennheiser",
  "Bose",
  "Jabra",
  "Skullcandy",
  "OnePlus",
];
const FASHION_BRANDS = [
  "Levis",
  "H&M",
  "Zara",
  "Nike",
  "Adidas",
  "Puma",
  "Allen Solly",
  "Van Heusen",
];
const CAMERA_BRANDS = [
  "Canon",
  "Nikon",
  "Sony",
  "Fujifilm",
  "Olympus",
  "Panasonic",
];
const BOOK_CATEGORIES = [
  "Fiction",
  "Non-Fiction",
  "Self Help",
  "Science",
  "History",
  "Technology",
];

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function randFloat(min, max, dec = 1) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(dec));
}

/** Randomize createdAt within last 180 days */
function randomCreatedAt() {
  const now = Date.now();
  const past = 180 * 24 * 60 * 60 * 1000;
  return new Date(now - Math.floor(Math.random() * past));
}

/** Generate realistic salePrice from price */
function salePrice(price) {
  const disc = rand(5, 30) / 100;
  return Math.round(price * (1 - disc));
}

/*GENERATORS */

function generateMobile(cat) {
  const brand = pick(MOBILE_BRANDS);
  const ram = pick([4, 6, 8, 12]);
  const storage = pick([64, 128, 256]);
  const color = pick([
    "Midnight Black",
    "Phantom Blue",
    "Arctic White",
    "Lavender",
    "Forest Green",
  ]);
  const battery = pick([4000, 4500, 5000, 5500]);
  const camera = pick([48, 64, 108, 200]);
  const display = pick(["6.1 inch", "6.4 inch", "6.6 inch", "6.7 inch"]);
  const proc = pick([
    "Snapdragon 778G",
    "Snapdragon 8 Gen 2",
    "MediaTek Dimensity 9000",
    "Apple A16 Bionic",
    "Exynos 2200",
  ]);
  const price = rand(8000, 120000);
  const sp = salePrice(price);
  const models = ["Pro", "Ultra", "Plus", "Max", "Neo", "Lite", "Edge"];
  const name = `${brand} ${pick(models)} ${rand(10, 99)} 5G (${ram}GB/${storage}GB)`;

  return {
    name,
    brand,
    description: `${name} features a stunning ${display} AMOLED display with ${camera}MP camera system. Powered by ${proc} with ${ram}GB RAM and ${storage}GB storage. Equipped with a ${battery}mAh battery supporting fast charging. Available in ${color}.`,
    price,
    salePrice: sp,
    category: cat._id,
    quantity: rand(5, 100),
    rating: 0,
    reviewsCount: 0,
    highlights: [
      `${camera}MP AI Triple Camera System`,
      `${display} Super AMOLED 120Hz Display`,
      `${proc} Processor`,
      `${battery}mAh Battery with Fast Charging`,
      `${ram}GB RAM + ${storage}GB Storage`,
    ],
    specifications: [
      { key: "Display", value: `${display} Super AMOLED, 120Hz` },
      { key: "Processor", value: proc },
      { key: "RAM", value: `${ram} GB` },
      { key: "Storage", value: `${storage} GB` },
      { key: "Camera", value: `${camera}MP + 12MP + 5MP Triple Camera` },
      { key: "Battery", value: `${battery} mAh` },
      { key: "OS", value: "Android 14" },
      { key: "Color", value: color },
    ],
    imageUrl: `https://placehold.co/400x400/e2e8f0/475569?text=${encodeURIComponent(brand)}+Phone`,
  };
}

function generateLaptop(cat) {
  const brand = pick(LAPTOP_BRANDS);
  const ram = pick([8, 16, 32]);
  const storage = pick([256, 512, 1024]);
  const ssd = pick(["NVMe SSD", "PCIe SSD", "M.2 SSD"]);
  const display = pick(["13.3 inch", "14 inch", "15.6 inch", "16 inch"]);
  const proc = pick([
    "Intel Core i5-13th Gen",
    "Intel Core i7-13th Gen",
    "AMD Ryzen 5 7530U",
    "AMD Ryzen 7 7735H",
    "Apple M2",
    "Intel Core i9-13th Gen",
  ]);
  const gpu = pick([
    "Intel Iris Xe",
    "NVIDIA RTX 3050",
    "NVIDIA RTX 4060",
    "AMD Radeon",
    "NVIDIA GTX 1650",
  ]);
  const res = pick(["Full HD (1920×1080)", "2K (2560×1440)", "4K (3840×2160)"]);
  const battery = pick([40, 50, 60, 72, 86]);
  const price = rand(35000, 250000);
  const sp = salePrice(price);
  const series = pick([
    "VivoBook",
    "Inspiron",
    "ThinkPad X",
    "ZenBook",
    "Aspire",
    "MacBook Air",
    "XPS",
    "Pavilion",
  ]);
  const name = `${brand} ${series} ${rand(13, 16)} (${ram}GB/${storage}GB ${ssd})`;

  return {
    name,
    brand,
    description: `${name} is a powerful ${display} laptop powered by ${proc} with ${gpu} graphics. Ideal for professionals and students with ${ram}GB RAM and ${storage}GB ${ssd}. The ${res} display ensures stunning visuals.`,
    price,
    salePrice: sp,
    category: cat._id,
    quantity: rand(5, 50),
    rating: 0,
    reviewsCount: 0,
    highlights: [
      `${proc} Processor`,
      `${display} ${res} Display`,
      `${ram}GB DDR5 RAM + ${storage}GB ${ssd}`,
      `${gpu} Graphics`,
      `${battery}Wh Battery — up to 10hrs`,
    ],
    specifications: [
      { key: "Processor", value: proc },
      { key: "RAM", value: `${ram} GB DDR5` },
      { key: "Storage", value: `${storage} GB ${ssd}` },
      { key: "Display", value: `${display} ${res} IPS` },
      { key: "Graphics", value: gpu },
      { key: "Battery", value: `${battery} Wh` },
      { key: "OS", value: "Windows 11 Home" },
      { key: "Weight", value: `${randFloat(1.2, 2.5)} kg` },
    ],
    imageUrl: `https://placehold.co/400x400/e2e8f0/475569?text=${encodeURIComponent(brand)}+Laptop`,
  };
}

function generateTV(cat) {
  const brand = pick(TV_BRANDS);
  const size = pick([32, 43, 50, 55, 65, 75]);
  const res = pick(["Full HD", "4K Ultra HD", "8K"]);
  const freq = pick([60, 120]);
  const price = rand(10000, 200000);
  const sp = salePrice(price);
  const name = `${brand} ${size} inch ${res} Smart TV ${rand(2023, 2025)}`;

  return {
    name,
    brand,
    description: `${name} with ${freq}Hz refresh rate and Dolby Vision. Built-in apps for Netflix, Prime Video, YouTube. Crystal clear ${res} panel for an immersive experience.`,
    price,
    salePrice: sp,
    category: cat._id,
    quantity: rand(5, 50),
    rating: 0,
    reviewsCount: 0,
    highlights: [
      `${size} inch ${res} Display`,
      `${freq}Hz Refresh Rate`,
      "Dolby Vision & Atmos",
      "Built-in Netflix, Prime, YouTube",
      "3 HDMI, 2 USB Ports",
    ],
    specifications: [
      { key: "Screen Size", value: `${size} inches` },
      { key: "Resolution", value: res },
      { key: "Refresh Rate", value: `${freq} Hz` },
      { key: "OS", value: "Android TV / Smart TV" },
      { key: "HDMI Ports", value: "3" },
      { key: "USB Ports", value: "2" },
      { key: "VESA", value: `${size === 65 ? "400×200" : "200×200"} mm` },
    ],
    imageUrl: `https://placehold.co/400x400/e2e8f0/475569?text=${encodeURIComponent(brand)}+TV`,
  };
}

function generateAppliance(cat) {
  const brand = pick(APPLIANCE_BRANDS);
  const types = [
    {
      type: "Washing Machine",
      capacity: `${rand(6, 10)}kg`,
      price: rand(15000, 70000),
    },
    {
      type: "Refrigerator",
      capacity: `${rand(200, 580)}L`,
      price: rand(18000, 120000),
    },
    {
      type: "Air Conditioner",
      capacity: `${pick([1, 1.5, 2])} Ton`,
      price: rand(25000, 80000),
    },
    {
      type: "Microwave Oven",
      capacity: `${pick([20, 25, 30, 32])}L`,
      price: rand(5000, 25000),
    },
  ];
  const item = pick(types);
  const price = item.price;
  const sp = salePrice(price);
  const stars = pick(["3 Star", "4 Star", "5 Star"]);
  const name = `${brand} ${item.capacity} ${item.type} (${stars})`;

  return {
    name,
    brand,
    description: `${name} with energy-efficient ${stars} rating. Built for Indian conditions with anti-rust cabinet and high durability. Backed by ${rand(1, 5)}-year manufacturer warranty.`,
    price,
    salePrice: sp,
    category: cat._id,
    quantity: rand(5, 40),
    rating: 0,
    reviewsCount: 0,
    highlights: [
      `${item.capacity} Capacity`,
      `${stars} Energy Rating`,
      `Inverter Technology`,
      `${rand(1, 5)}-Year Warranty`,
      "Anti-Rust Stainless Body",
    ],
    specifications: [
      { key: "Brand", value: brand },
      { key: "Capacity", value: item.capacity },
      { key: "Energy", value: stars },
      { key: "Voltage", value: "220-240V" },
      { key: "Warranty", value: `${rand(1, 5)} Years` },
      { key: "Color", value: pick(["Silver", "White", "Dark Grey"]) },
    ],
    imageUrl: `https://placehold.co/400x400/e2e8f0/475569?text=${encodeURIComponent(brand)}+${encodeURIComponent(item.type)}`,
  };
}

function generateFashion(cat) {
  const brand = pick(FASHION_BRANDS);
  const items = [
    "Slim Fit Jeans",
    "Polo T-Shirt",
    "Formal Shirt",
    "Chino Pants",
    "Joggers",
    "Kurta",
    "Blazer",
    "Hoodie",
  ];
  const colors = [
    "Navy Blue",
    "Black",
    "White",
    "Olive Green",
    "Burgundy",
    "Grey",
    "Sky Blue",
  ];
  const sizes = ["S", "M", "L", "XL", "XXL"];
  const fabrics = [
    "100% Cotton",
    "Cotton-Polyester Blend",
    "Linen",
    "Denim",
    "Knit",
  ];
  const item = pick(items);
  const color = pick(colors);
  const price = rand(499, 6999);
  const sp = salePrice(price);
  const name = `${brand} Men's ${color} ${item}`;

  return {
    name,
    brand,
    description: `${name} made from ${pick(fabrics)}. Perfect for casual and semi-formal occasions. Machine washable and easy to maintain. Available in sizes ${sizes.join(", ")}.`,
    price,
    salePrice: sp,
    category: cat._id,
    quantity: rand(20, 200),
    rating: 0,
    reviewsCount: 0,
    highlights: [
      `${pick(fabrics)} Fabric`,
      `Regular / Slim Fit`,
      `Machine Washable`,
      `Available in All Sizes`,
      `Wrinkle Resistant`,
    ],
    specifications: [
      { key: "Brand", value: brand },
      { key: "Fabric", value: pick(fabrics) },
      { key: "Fit", value: pick(["Slim Fit", "Regular Fit", "Relaxed Fit"]) },
      { key: "Color", value: color },
      {
        key: "Occasion",
        value: pick(["Casual", "Formal", "Semi-Formal", "Sports"]),
      },
      { key: "Care", value: "Machine Wash Cold" },
    ],
    imageUrl: `https://placehold.co/400x400/e2e8f0/475569?text=${encodeURIComponent(brand)}+${encodeURIComponent(item)}`,
  };
}

function generateHeadphone(cat) {
  const brand = pick(HEADPHONE_BRANDS);
  const types = [
    "Wireless Earbuds",
    "Over-Ear Headphones",
    "Neckband",
    "Sports Earphones",
    "True Wireless Earbuds",
  ];
  const type = pick(types);
  const battery = rand(8, 80);
  const price = rand(999, 35000);
  const sp = salePrice(price);
  const name = `${brand} ${type} with ${battery}Hr Battery`;

  return {
    name,
    brand,
    description: `${name} with Active Noise Cancellation and premium sound quality. Equipped with fast charging — 10 minutes for 2 hours of playback. IPX${rand(4, 7)} water resistance rating.`,
    price,
    salePrice: sp,
    category: cat._id,
    quantity: rand(10, 100),
    rating: 0,
    reviewsCount: 0,
    highlights: [
      `${battery} Hour Battery Life`,
      "Active Noise Cancellation",
      `IPX${rand(4, 7)} Water Resistance`,
      "Quick Charge Support",
      "Bluetooth 5.3",
    ],
    specifications: [
      { key: "Type", value: type },
      { key: "Battery", value: `${battery} Hours` },
      { key: "Bluetooth", value: "5.3" },
      { key: "Driver Size", value: `${rand(6, 15)}mm` },
      { key: "Aux", value: type.includes("True") ? "No" : "3.5mm" },
      { key: "Weight", value: `${rand(20, 350)}g` },
    ],
    imageUrl: `https://placehold.co/400x400/e2e8f0/475569?text=${encodeURIComponent(brand)}+${encodeURIComponent(type)}`,
  };
}

function generateCamera(cat) {
  const brand = pick(CAMERA_BRANDS);
  const types = [
    "DSLR Camera",
    "Mirrorless Camera",
    "Action Camera",
    "Point & Shoot Camera",
  ];
  const type = pick(types);
  const mp = pick([12, 20, 24, 33, 45]);
  const price = rand(15000, 300000);
  const sp = salePrice(price);
  const name = `${brand} ${mp}MP ${type} with 18-55mm Lens Kit`;

  return {
    name,
    brand,
    description: `${name} — perfect for photography enthusiasts. Records ${pick(["4K", "1080p", "8K"])} video. Lightweight body with long battery life.`,
    price,
    salePrice: sp,
    category: cat._id,
    quantity: rand(5, 30),
    rating: 0,
    reviewsCount: 0,
    highlights: [
      `${mp}MP Full-Frame Sensor`,
      `4K Video Recording`,
      `Wi-Fi + Bluetooth Connectivity`,
      `Eye & Face Detection AF`,
      `Included: 18-55mm Kit Lens`,
    ],
    specifications: [
      { key: "Type", value: type },
      { key: "Resolution", value: `${mp} MP` },
      { key: "Video", value: "4K / 1080p" },
      { key: "ISO", value: "100-51200" },
      { key: "Shutter", value: "1/4000s" },
      { key: "Body Color", value: "Black" },
    ],
    imageUrl: `https://placehold.co/400x400/e2e8f0/475569?text=${encodeURIComponent(brand)}+Camera`,
  };
}

function generateBook(cat) {
  const titles = [
    "The Art of Thinking Clearly",
    "Deep Work",
    "Atomic Habits",
    "The Lean Startup",
    "You Can Win",
    "Rich Dad Poor Dad",
    "The Power of Habit",
    "Ikigai",
    "Zero to One",
    "Think and Grow Rich",
    "Sapiens",
    "The Psychology of Money",
    "The Alchemist",
    "12 Rules for Life",
    "Can't Hurt Me",
    "The Hard Thing About Hard Things",
  ];
  const title = pick(titles);
  const cat2 = pick(BOOK_CATEGORIES);
  const price = rand(199, 999);
  const sp = salePrice(price);

  return {
    name: `${title} (${cat2})`,
    brand: "Popular Books",
    description: `A highly rated ${cat2} book that has transformed millions of lives worldwide. Available in paperback and hardcover editions. ${rand(200, 450)} pages.`,
    price,
    salePrice: sp,
    category: cat._id,
    quantity: rand(50, 500),
    rating: 0,
    reviewsCount: 0,
    highlights: [
      "Bestselling Title",
      `${rand(200, 450)} Pages`,
      "Available in Paperback",
      "International Edition",
    ],
    specifications: [
      { key: "Language", value: "English" },
      { key: "Pages", value: `${rand(200, 450)}` },
      { key: "Publisher", value: "Penguin / HarperCollins" },
      { key: "Format", value: pick(["Paperback", "Hardcover"]) },
    ],
    imageUrl: `https://placehold.co/400x400/e2e8f0/475569?text=${encodeURIComponent(title)}`,
  };
}

/** Match category to a generator */
function pickGenerator(categoryName) {
  const n = categoryName.toLowerCase();
  if (n.includes("mobile") || n.includes("phone") || n.includes("smartphone"))
    return generateMobile;
  if (n.includes("laptop") || n.includes("computer") || n.includes("notebook"))
    return generateLaptop;
  if (n.includes("tv") || n.includes("television") || n.includes("display"))
    return generateTV;
  if (
    n.includes("appliance") ||
    n.includes("washing") ||
    n.includes("fridge") ||
    n.includes("refrigerator") ||
    n.includes("ac") ||
    n.includes("air")
  )
    return generateAppliance;
  if (
    n.includes("fashion") ||
    n.includes("clothing") ||
    n.includes("wear") ||
    n.includes("apparel") ||
    n.includes("shirt") ||
    n.includes("jeans")
  )
    return generateFashion;
  if (
    n.includes("headphone") ||
    n.includes("earphone") ||
    n.includes("audio") ||
    n.includes("earbud")
  )
    return generateHeadphone;
  if (n.includes("camera") || n.includes("photo")) return generateCamera;
  if (n.includes("book") || n.includes("novel") || n.includes("literature"))
    return generateBook;
  // fallback — generic product
  return (cat) => {
    const price = rand(499, 50000);
    return {
      name: `${cat.name} Item ${rand(100, 999)}`,
      brand: "Generic Brand",
      description: `Quality ${cat.name} product with great features and value for money.`,
      price,
      salePrice: salePrice(price),
      category: cat._id,
      quantity: rand(10, 100),
      rating: 0,
      reviewsCount: 0,
      highlights: ["Quality Product", "Value for Money", "Fast Delivery"],
      specifications: [
        { key: "Category", value: cat.name },
        { key: "Brand", value: "Generic" },
      ],
      imageUrl: `https://placehold.co/400x400/e2e8f0/475569?text=${encodeURIComponent(cat.name)}`,
    };
  };
}

/*
   ROUTE: POST /api/admin/generate-products */
router.post("/generate-products", async (req, res) => {
  try {
    const categories = await Category.find({ status: "active" });
    if (!categories.length) {
      return res.status(400).json({
        message: "No active categories found. Create categories first.",
      });
    }

    const COUNT_PER_CAT = 20;
    const created = [];

    for (const cat of categories) {
      const generator = pickGenerator(cat.name);
      const existingNames = new Set();

      for (let i = 0; i < COUNT_PER_CAT; i++) {
        let attempt = 0;
        let product;
        // ensure unique name per attempt (up to 5 retries)
        do {
          product = generator(cat);
          attempt++;
        } while (existingNames.has(product.name) && attempt < 5);

        existingNames.add(product.name);
        product.createdAt = randomCreatedAt();
        created.push(product);
      }
    }

    const result = await Product.insertMany(created, { ordered: false });
    res.json({
      success: true,
      message: `Generated ${result.length} products across ${categories.length} categories.`,
      count: result.length,
      categories: categories.length,
    });
  } catch (err) {
    console.error("Generator error:", err);
    res.status(500).json({ message: err.message });
  }
});

/*
   ROUTE: DELETE /api/admin/clear-demo-products
   Removes products that have placeholder imageUrl */
router.delete("/clear-demo-products", async (req, res) => {
  try {
    const result = await Product.deleteMany({
      imageUrl: { $regex: /placehold\.co/, $options: "i" },
    });
    res.json({
      success: true,
      message: `Cleared ${result.deletedCount} demo products.`,
      count: result.deletedCount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
