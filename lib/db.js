/**
 * Database Service Layer
 * ----------------------
 * Provides productRepo and orderRepo for the API endpoints.
 * Currently uses temporary in-memory data (matching js/data.js) so the
 * backend works while the SQL database is being prepared.
 *
 * TODO (SQL Integration): Replace the in-memory lookups below with SQL
 * queries once the teammate's database schema and connection are ready.
 */

const PROVISIONAL_SIZES = {
  classic: { M: 100, L: 120 },
  premium: { M: 150, L: 170 }
};

const PROVISIONAL_BEST_SELLERS = new Set(["graham", "mango-premium", "melon-fruit"]);

const PROVISIONAL_PRODUCTS = [
  { id: "mango-fruit", name: "Mango Fruit Shake", cat: "classic",
    desc: "Sun-ripened Philippine mangoes blended into a rich tropical classic." },
  { id: "strawberry-fruit", name: "Strawberry Fruit Shake", cat: "classic",
    desc: "Fresh, sweet strawberries blended with chilled milk into a bright, fruity classic." },
  { id: "buko-fruit", name: "Buko Fruit Shake", cat: "classic",
    desc: "Tender young coconut meat and fresh buko juice blended with creamy milk." },
  { id: "melon-fruit", name: "Melon Fruit Shake", cat: "classic",
    desc: "Crisp, chilled cantaloupe blended into a light, refreshing summer treat." },
  { id: "avocado-fruit", name: "Avocado Fruit Shake", cat: "classic",
    desc: "Thick, creamy ripe avocado blended with rich milk for a smooth, indulgent sip." },
  { id: "graham", name: "Graham Shake", cat: "classic",
    desc: "Rich cream and sweet milk layered with crushed honey graham crackers." },
  { id: "guyabano", name: "Guyabano Fruit Shake", cat: "classic",
    desc: "Sweet and tangy fresh guyabano blended with chilled milk for a bright refresh." },
  { id: "cookies-cream", name: "Cookies n\u2019 Cream Shake", cat: "classic",
    desc: "Crunchy chocolate sandwich cookies crushed into rich, velvety vanilla cream." },
  { id: "cheese", name: "Cheese Shake", cat: "classic",
    desc: "Creamy, savory-sweet cheddar blended with chilled milk into a nostalgic favorite." },
  { id: "mango-overload", name: "Mango Overload Shake", cat: "premium",
    desc: "Creamy mango shake topped with boba, cheesecake foam, graham, and cheese." },
  { id: "mango-premium", name: "Mango Premium Shake", cat: "premium",
    desc: "Rich mango blend topped with chewy boba and creamy cheesecake foam." },
  { id: "corn", name: "Corn Shake", cat: "classic",
    desc: "Sweet golden corn kernels blended with creamy milk for a smooth, comforting sip." },
  { id: "chocolate", name: "Chocolate Shake", cat: "classic",
    desc: "Rich, velvety cocoa blended with creamy milk for a smooth everyday treat." },
  { id: "strawberry-premium", name: "Strawberry Premium Shake", cat: "premium",
    desc: "Sweet strawberry blend topped with chewy boba and cheesecake foam." },
  { id: "avocado-premium", name: "Avocado Premium Shake", cat: "premium",
    desc: "Creamy avocado blend topped with chewy boba and cheesecake foam." }
].map((p) => ({
  id: p.id,
  name: p.name,
  desc: p.desc,
  cat: p.cat,
  img: `assets/images/products/${p.id}.jpg`,
  prices: { ...PROVISIONAL_SIZES[p.cat] },
  isAvailable: true,
  isBestSeller: PROVISIONAL_BEST_SELLERS.has(p.id)
}));

// Temporary in-memory order store for development/testing
const memoryOrders = new Map();
let nextOrderId = 1;

const productRepo = {
  // SQL: SELECT * FROM products WHERE is_available = 1
  async getAll({ includeUnavailable = false } = {}) {
    return PROVISIONAL_PRODUCTS
      .filter((p) => includeUnavailable || p.isAvailable)
      .map((p) => ({ ...p, prices: { ...p.prices } }));
  },

  // SQL: SELECT * FROM products WHERE id = ?
  async getById(id) {
    const found = PROVISIONAL_PRODUCTS.find((p) => p.id === id);
    return found ? { ...found, prices: { ...found.prices } } : null;
  },

  // SQL: SELECT DISTINCT category FROM products
  async getCategories() {
    const cats = Array.from(new Set(PROVISIONAL_PRODUCTS.map((p) => p.cat)));
    return cats.map((id) => ({
      id,
      name: id.charAt(0).toUpperCase() + id.slice(1)
    }));
  }
};

const orderRepo = {
  // SQL: INSERT INTO orders (...) VALUES (...) + INSERT INTO order_items (...)
  async create({ orderRef, customer, paymentMethod, totalAmount, status, items }) {
    const record = {
      id: nextOrderId++,
      orderRef,
      customer: { ...customer },
      paymentMethod,
      totalAmount,
      status,
      createdAt: new Date().toISOString(),
      items: items.map((item) => ({ ...item }))
    };
    memoryOrders.set(orderRef, record);
    return { ...record, items: record.items.map((i) => ({ ...i })) };
  },

  // SQL: SELECT * FROM orders WHERE order_ref = ? (+ order_items)
  async getByRef(orderRef) {
    const record = memoryOrders.get(orderRef);
    return record ? { ...record, items: record.items.map((i) => ({ ...i })) } : null;
  }
};

module.exports = { productRepo, orderRepo };
