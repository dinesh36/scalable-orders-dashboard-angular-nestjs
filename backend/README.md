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
| `limit` | `number` | `10` | Page size. Maximum is `1000`. | `?limit=20` |
| `orderId` | `string` | - | Case-insensitive partial match on order id. | `?orderId=ORD-000` |
| `statuses` | `string` | - | CSV exact match on statuses. Allowed values: `pending`, `completed`, `cancelled`. | `?statuses=pending,completed` |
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
| `sortBy` | `string` | - | Sort field. Supported values: `orderId`, `date`, `amount`, `status`, `shippingCity`, `shippingCountry`, `customerName`, `customerEmail`. | `?sortBy=amount` |
| `sortDir` | `string` | `asc` | Sort direction. Supported values: `asc`, `desc`. | `?sortDir=desc` |

### Example request
```bash
curl "http://localhost:3000/api/orders?page=1&limit=10"
```

### Example request with filters
```bash
curl "http://localhost:3000/api/orders?page=1&limit=10&customerName=alice&shippingCountry=usa&minAmount=100&maxAmount=1500"
```

### Example request with order id partial filter
```bash
curl "http://localhost:3000/api/orders?page=1&limit=10&orderId=ORD-000"
```

### Example request with statuses filter
```bash
curl "http://localhost:3000/api/orders?page=1&limit=10&statuses=completed,pending"
```

### Example request with sorting
```bash
curl "http://localhost:3000/api/orders?page=1&limit=10&sortBy=amount&sortDir=desc"
```

### Example request with filters + sorting
```bash
curl "http://localhost:3000/api/orders?page=1&limit=20&shippingCity=new%20york&sortBy=date&sortDir=asc"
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
- Sorting is applied after filters and before pagination.

## Metrics APIs

Use these endpoints for chart data. Both endpoints require `startDate` and `endDate` (`YYYY-MM-DD`) and apply the same optional filters as the orders list endpoint.

### 1) Status distribution (counts + percentages)

- Method: `GET`
- URL: `http://localhost:3000/api/orders/metrics/status-distribution`

Example:

```bash
curl "http://localhost:3000/api/orders/metrics/status-distribution?startDate=2025-01-01&endDate=2025-03-31"
```

Example response:

```json
{
    "success": true,
    "meta": {
        "total": 300,
        "startDate": "2025-01-01",
        "endDate": "2025-03-31"
    },
    "data": {
        "pending": { "count": 100, "percentage": 33.33 },
        "completed": { "count": 140, "percentage": 46.67 },
        "cancelled": { "count": 60, "percentage": 20 }
    }
}
```

### 2) Trend data with auto granularity

- Method: `GET`
- URL: `http://localhost:3000/api/orders/metrics/trend`

Granularity is selected automatically from date range length:

- `<= 30` days: `daily`
- `31-60` days: `weekly`
- `61-500` days: `monthly`
- `> 500` days: `yearly`

Example:

```bash
curl "http://localhost:3000/api/orders/metrics/trend?startDate=2024-01-01&endDate=2025-12-31"
```

Example response:

```json
{
    "success": true,
    "meta": {
        "total": 1000,
        "startDate": "2024-01-01",
        "endDate": "2025-12-31",
        "granularity": "monthly"
    },
    "data": [
        {
            "bucket": "2024-01",
            "startDate": "2024-01-01",
            "endDate": "2024-01-31",
            "count": 42
        }
    ]
}
```

### Validation rules

- `startDate` and `endDate` are required for metrics endpoints.
- Both dates must be valid `YYYY-MM-DD` values.
- `startDate` must be less than or equal to `endDate`.
