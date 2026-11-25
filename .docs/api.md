# Backend API

Docs: https://documenter.getpostman.com/view/18152321/2s9Xy5KpTi
Base URL: `https://strapi-store-server.onrender.com/api`

| Method | Path | Auth | Notes |
| ------ | ---- | ---- | ----- |
| GET | `/products` | - | `{ data, meta: { pagination, categories, companies } }` |
| GET | `/products?featured=true` | - | featured products |
| GET | `/products/:id` | - | `{ data: { id, attributes } }` |
| GET | `/products?search&category&company&order&price&shipping&page` | - | filtering and paging; `order=a-z` |
| POST | `/auth/local/register` | - | `{ username, email, password }` -> `{ jwt, user }` |
| POST | `/auth/local` | - | `{ identifier, password }` -> `{ jwt, user }` |
| POST | `/orders` | Bearer | `{ data: { name, address, chargeTotal, orderTotal, cartItems, numItemsInCart } }` |
| GET | `/orders` | Bearer | `{ data: [{ id, attributes }], meta }` |

Product attributes: `title`, `company`, `description`, `featured`, `category`, `image`,
`price`, `shipping`, `colors`, `createdAt`, `updatedAt`, `publishedAt`.
