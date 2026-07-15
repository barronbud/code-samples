# Allocations

Front-end module (AngularJS) for a wine-club allocation feature I built as part of a production e-commerce/order-management platform: creating allocations, assigning them to member types, tracking fulfillment status, and finalizing orders.

This is an extract of the `allocations` feature module from a larger application. A few things to know reading it:

- Endpoint paths (`/api/allocations`, `/store/orders/...`, `/members/edit`) and a couple of internal identifiers have been genericized from the original internal routes for this sample; the request/response shape and logic are unchanged.
- It depends on a handful of Angular modules that aren't included here (`wineryModule`, `productModule`, `stateModule`, `memberTypeModule`) since they live in the host app. Not runnable standalone — included to show structure and logic, not to be built.

Worth a look:

- [`src/services/AllocationsService.js`](./src/services/AllocationsService.js) — the core service, including `cleanAllocationData`, which derives UI-facing fields (deposit type, charge type) from raw API booleans/numerics.
- [`src/app.config.js`](./src/app.config.js) — an HTTP interceptor that drives a shared loading indicator across concurrent requests.
- [`src/view-orders/orders.controller.js`](./src/view-orders/orders.controller.js) — datatable-driven order management with inline actions.
