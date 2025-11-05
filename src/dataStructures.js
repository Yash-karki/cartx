class ProductInventory {
  constructor(products = []) {
    this.map = new Map();
    products.forEach((product) => {
      this.map.set(product.id, { ...product });
    });
  }

  add(product) {
    this.map.set(product.id, { ...product });
  }

  replaceAll(products) {
    this.map = new Map();
    products.forEach((product) => {
      this.map.set(product.id, { ...product });
    });
  }

  update(productId, updates) {
    if (!this.map.has(productId)) return;
    const next = { ...this.map.get(productId), ...updates };
    this.map.set(productId, next);
  }

  remove(productId) {
    this.map.delete(productId);
  }

  get(productId) {
    return this.map.get(productId);
  }

  toArray() {
    return Array.from(this.map.values());
  }

  clone() {
    return new ProductInventory(this.toArray());
  }
}

class CartNode {
  constructor(value) {
    this.value = value;
    this.next = null;
  }
}

class CartLinkedList {
  constructor(items = []) {
    this.head = null;
    this.tail = null;
    items.forEach((item) => this.#appendNode(new CartNode({ ...item })));
  }

  #appendNode(node) {
    if (!this.head) {
      this.head = node;
      this.tail = node;
    } else {
      this.tail.next = node;
      this.tail = node;
    }
  }

  #findWithPrev(productId) {
    let prev = null;
    let current = this.head;
    while (current) {
      if (current.value.productId === productId) {
        return { prev, current };
      }
      prev = current;
      current = current.next;
    }
    return { prev: null, current: null };
  }

  add(productId) {
    const { current } = this.#findWithPrev(productId);
    if (current) {
      current.value.quantity += 1;
    } else {
      this.#appendNode(new CartNode({ productId, quantity: 1 }));
    }
  }

  quantityFor(productId) {
    const { current } = this.#findWithPrev(productId);
    return current ? current.value.quantity : 0;
  }

  getItem(productId) {
    const { current } = this.#findWithPrev(productId);
    return current ? { ...current.value } : null;
  }

  decrement(productId) {
    const { prev, current } = this.#findWithPrev(productId);
    if (!current) return;
    current.value.quantity -= 1;
    if (current.value.quantity <= 0) {
      this.remove(productId);
    }
  }

  remove(productId) {
    const { prev, current } = this.#findWithPrev(productId);
    if (!current) return;
    if (current === this.head) {
      this.head = current.next;
      if (current === this.tail) {
        this.tail = null;
      }
    } else {
      prev.next = current.next;
      if (current === this.tail) {
        this.tail = prev;
      }
    }
  }

  clear() {
    this.head = null;
    this.tail = null;
  }

  isEmpty() {
    return this.head === null;
  }

  toArray() {
    const items = [];
    let current = this.head;
    while (current) {
      items.push({ ...current.value });
      current = current.next;
    }
    return items;
  }

  totalItemsCount() {
    let count = 0;
    let current = this.head;
    while (current) {
      count += current.value.quantity;
      current = current.next;
    }
    return count;
  }

  clone() {
    return new CartLinkedList(this.toArray());
  }
}

class ActionStack {
  constructor(items = []) {
    this.items = [...items];
  }

  push(value) {
    this.items.push(value);
  }

  pop() {
    return this.items.pop();
  }

  peek() {
    return this.items[this.items.length - 1];
  }

  clear() {
    this.items = [];
  }

  isEmpty() {
    return this.items.length === 0;
  }

  size() {
    return this.items.length;
  }

  clone() {
    return new ActionStack(this.items.map((item) => ({
      inventory: item.inventory.clone(),
      cart: item.cart.clone(),
      discount: { ...item.discount },
    })));
  }
}

export { ProductInventory, CartLinkedList, ActionStack };
