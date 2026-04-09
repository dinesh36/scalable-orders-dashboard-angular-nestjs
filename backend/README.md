# Scalable Orders Dashboard Backend

This is the backend part of the Scalable Orders Dashboard project, built using NestJS. It provides APIs for managing and visualizing orders in a scalable manner.

## Running in local
To run the backend locally, follow these steps:
- Install dependencies:
   ```bash
  cd backend
  npm install
   ```
- Start the backend server:
    ```bash
    npm run start
    ```
- The backend server will be running at `http://localhost:3000` by default. You can access the API endpoints to manage orders and related data.

## Orders API

Use this endpoint to fetch paginated orders.

- Method: `GET`
- URL: `http://localhost:3000/api/orders`
- Query params:

| Param | Type | Default | Description | Example |
| --- | --- | --- | --- | --- |
| `page` | `number` | `1` | Page number for pagination. | `?page=2` |
| `limit` | `number` | `10` | Page size. Maximum is `100`. | `?limit=20` |
| `orderId` | `string` | - | Exact match on order id. | `?orderId=ORD-00001` |
| `startDate` | `string` | - | Include orders with `date >= startDate` (ISO date). | `?startDate=2026-04-01` |
| `endDate` | `string` | - | Include orders with `date <= endDate` (ISO date). | `?endDate=2026-04-30` |
| `minAmount` | `number` | - | Include orders with amount greater than or equal to this value. | `?minAmount=100` |
| `maxAmount` | `number` | - | Include orders with amount less than or equal to this value. | `?maxAmount=500` |
| `itemSku` | `string` | - | Case-insensitive partial match against line item SKU. | `?itemSku=SKU001` |
| `itemName` | `string` | - | Case-insensitive partial match against line item name. | `?itemName=laptop` |
| `customerName` | `string` | - | Case-insensitive partial match against customer name. | `?customerName=alice` |
| `customerEmail` | `string` | - | Case-insensitive partial match against customer email. | `?customerEmail=example.com` |
| `shippingCountry` | `string` | - | Case-insensitive partial match against shipping country. | `?shippingCountry=usa` |
| `shippingCity` | `string` | - | Case-insensitive partial match against shipping city. | `?shippingCity=new%20york` |

### Example request
```bash
curl "http://localhost:3000/api/orders?page=1&limit=10"
```

### Example request with filters
```bash
curl "http://localhost:3000/api/orders?page=1&limit=10&customerName=alice&shippingCountry=usa&minAmount=100&maxAmount=1500"
```

### Example response shape
```json
{
    "success": true,
    "meta": {
        "page": 1,
        "limit": 10,
        "total": 50
    },
    "data": [
        {
            "id": "ORD-00001",
            "date": "2026-04-01",
            "status": "pending",
            "amount": 450,
            "customer": {
                "id": "CUST-00001",
                "name": "Customer 1",
                "email": "customer1@example.com"
            },
            "items": [
                {
                    "sku": "SKU001",
                    "name": "Laptop",
                    "qty": 1,
                    "price": 450
                }
            ],
            "shipping": {
                "city": "New York",
                "country": "USA"
            }
        }
    ]
}
```

### Notes
- This API currently returns mock data.
- If `page` or `limit` is not provided, defaults are applied.
