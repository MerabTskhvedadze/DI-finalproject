import { AxiosAdapter } from 'axios';
import productsJson from './products.json';
import loginJson from './login.json';
import meJson from './me.json';

// The real API is not live. This adapter answers each request from the JSON files.
// shortcut: changes stay in memory and a page reload resets them, add storage if they must stay.
let products = [...productsJson];
const user = { ...meJson };

export const mockAdapter: AxiosAdapter = async (config) => {
  const body = config.data ? JSON.parse(config.data) : {};
  const [, resource, id] = (config.url ?? '').split('/');
  const route = `${config.method} /${resource}`;
  const reply = (data: unknown) => ({
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  });

  switch (route) {
    case 'post /products': {
      const keyword = (body.keyword ?? '').toLowerCase();
      const found = products.filter((p) =>
        `${p.title} ${p.brand} ${p.category}`.toLowerCase().includes(keyword)
      );
      // The views send the number of products to skip in page_number.
      const skip = body.page_number ?? 0;
      return reply({
        products: found.slice(skip, skip + (body.page_size ?? found.length)),
        total_found: found.length,
      });
    }
    case 'get /product': {
      const product = products.find((p) => String(p.id) === id);
      if (!product) throw new Error(`Mock: product ${id} not found`);
      return reply(product);
    }
    case 'post /product':
      products.unshift({
        ...body,
        id: Math.max(0, ...products.map((p) => p.id)) + 1,
      });
      return reply({});
    case 'put /product':
      products = products.map((p) =>
        String(p.id) === id ? { ...p, ...body, id: p.id } : p
      );
      return reply({});
    case 'delete /product':
      products = products.filter((p) => String(p.id) !== id);
      return reply({});
    case 'post /login':
      return reply(loginJson);
    case 'post /register':
      return reply({});
    case 'get /me':
      return reply(user);
    case 'post /user':
      return reply(Object.assign(user, body));
    default:
      throw new Error(`Mock: no mock for ${route}`);
  }
};
