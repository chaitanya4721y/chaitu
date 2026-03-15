
/**
 * ProductService
 * Handles all interactions with Firebase Firestore for product data.
 * Uses client-side filtering/pagination for simplicity with Firestore's constraints.
 */
class ProductService {
    constructor() {
        this.pageSize = 12;
        this.cache = null; // Cache products to reduce reads
        this.lastFetch = 0;
        this.CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
        this.fetchPromise = null; // Promise sharing for concurrent requests
    }

    async _waitForDB() {
        const maxRetries = 20;
        let attempts = 0;
        while (!window.db && attempts < maxRetries) {
            await new Promise(resolve => setTimeout(resolve, 200));
            attempts++;
        }
        if (!window.db) {
            // Fallback: try to init if firebaseApp and Firestore avail
            if (window.firebaseApp && window.Firestore) {
                window.db = window.Firestore.getFirestore(window.firebaseApp);
            } else {
                throw new Error("Firebase DB timeout: config not loaded.");
            }
        }
        return window.db;
    }

    async _getAllProducts() {
        const now = Date.now();
        if (this.cache && (now - this.lastFetch < this.CACHE_DURATION)) {
            return this.cache;
        }

        // If a fetch is already in progress, return that promise
        if (this.fetchPromise) {
            return this.fetchPromise;
        }

        this.fetchPromise = (async () => {
            try {
                await this._waitForDB(); // Ensure DB is ready

                const { collection, getDocs } = window.Firestore;
                const querySnapshot = await getDocs(collection(window.db, "products"));

                const products = [];
                querySnapshot.forEach((doc) => {
                    products.push({ id: doc.id, ...doc.data() });
                });

                console.log("Fetched Products:", products.length); // DEBUG
                if (products.length === 0) {
                    console.warn("Snapshot empty. Collection might be empty or permissions denied.");
                } else if (!window.hasAlertedInit) {
                    window.hasAlertedInit = true;
                }

                this.cache = products;
                this.lastFetch = Date.now();
                return products;
            } catch (error) {
                console.error("Error fetching products from Firestore:", error);
                return [];
            } finally {
                this.fetchPromise = null; // Reset promise when done
            }
        })();

        return this.fetchPromise;
    }

    /**
     * Fetch paginated products with optional filters
     * @param {number} page - Page number (1-based)
     * @param {Object} filters - Filters like category, priceRange, etc.
     */
    async getProducts(page = 1, filters = {}) {
        let products = await this._getAllProducts();

        // DEBUG: Alert only once to avoid spamming (check if cache was just set)
        if (products.length > 0 && !window.hasAlertedRawCount) {
            console.log("Raw products count:", products.length);
            // One-time alert for first successful fetch
            // alert(`DEBUG: Fetched ${products.length} products total.`); 
            window.hasAlertedRawCount = true;
        }

        // 1. Filter
        if (filters.category && filters.category !== 'All') {
            const before = products.length;
            products = products.filter(p => p.category === filters.category);
            // console.log(`Filtered '${filters.category}': ${before} -> ${products.length}`);
        }

        if (filters.search) {
            const term = filters.search.toLowerCase();
            products = products.filter(p => p.title.toLowerCase().includes(term));
        }

        if (filters.minPrice) {
            products = products.filter(p => p.price >= filters.minPrice);
        }

        if (filters.maxPrice) {
            products = products.filter(p => p.price <= filters.maxPrice);
        }

        // 2. Sort
        if (filters.sortBy) {
            switch (filters.sortBy) {
                case 'price-low':
                    products.sort((a, b) => a.price - b.price);
                    break;
                case 'price-high':
                    products.sort((a, b) => b.price - a.price);
                    break;
                case 'newest':
                    products.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
                    break;
                case 'rating':
                    products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                    break;
                default:
                    // ID sort or default
                    break;
            }
        }

        const count = products.length;

        // 3. Paginate
        const pageSize = filters.pageSize || this.pageSize;
        const from = (page - 1) * pageSize;
        const data = products.slice(from, from + pageSize);

        return { data, count, error: null };
    }

    /**
     * Get featured products for the home page
     * @param {number} limit 
     */
    async getFeaturedProducts(limit = 8) {
        // For simplicity, just use getProducts or fetch recent/random
        // If we have 'is_featured' field, use it.
        let products = await this._getAllProducts();
        const featured = products.filter(p => p.is_featured);
        return featured.slice(0, limit);
    }

    /**
     * Get a single product by ID
     * @param {string} id 
     */
    async getProductById(id) {
        // Check cache first for speed
        if (this.cache) {
            // Using loose equality for ID matching just in case (string vs number)
            const p = this.cache.find(item => String(item.id) === String(id));
            if (p) return p;
        }

        // If not in cache or cache empty, fetch direct (or refresh cache)
        try {
            await this._waitForDB();
            if (!window.db) throw new Error("Firebase DB not initialized");
            const { doc, getDoc } = window.Firestore;
            const docRef = doc(window.db, "products", String(id));
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                return { id: docSnap.id, ...docSnap.data() };
            } else {
                return null;
            }
        } catch (e) {
            console.error("Error getProductById:", e);
            return null;
        }
    }

    /**
     * Get all unique categories
     */
    async getCategories() {
        const products = await this._getAllProducts();
        const unique = [...new Set(products.map(item => item.category))].filter(Boolean);
        return unique.sort();
    }
}

// Export as a global instance or class
window.ProductService = new ProductService();
