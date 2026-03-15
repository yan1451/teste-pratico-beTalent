import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'

const AuthController = () => import('#controllers/auth_controller')
const PurchaseController = () => import('#controllers/purchase_controller')
const UsersController = () => import('#controllers/users_controller')
const ProductsController = () => import('#controllers/products_controller')
const GatewaysController = () => import('#controllers/gateways_controller')
const ClientsController = () => import('#controllers/clients_controller')
const TransactionsController = () => import('#controllers/transactions_controller')

router
  .group(() => {
    router.get('/health', () => ({ status: 'ok' }))

    // Public routes
    router.post('/auth/login', [AuthController, 'login'])
    router.post('/purchases', [PurchaseController, 'store'])

    // Private routes
    router
      .group(() => {
        router.get('/gateways', [GatewaysController, 'index'])
        router.patch('/gateways/:id/status', [GatewaysController, 'updateStatus'])
        router.patch('/gateways/:id/priority', [GatewaysController, 'updatePriority'])
      })
      .use([middleware.auth(), middleware.role({ roles: ['ADMIN'] })])

    router
      .group(() => {
        router.get('/users', [UsersController, 'index'])
        router.post('/users', [UsersController, 'store'])
        router.get('/users/:id', [UsersController, 'show'])
        router.put('/users/:id', [UsersController, 'update'])
        router.delete('/users/:id', [UsersController, 'destroy'])
      })
      .use([middleware.auth(), middleware.role({ roles: ['ADMIN', 'MANAGER'] })])

    router
      .group(() => {
        router.get('/products', [ProductsController, 'index'])
        router.post('/products', [ProductsController, 'store'])
        router.get('/products/:id', [ProductsController, 'show'])
        router.put('/products/:id', [ProductsController, 'update'])
        router.delete('/products/:id', [ProductsController, 'destroy'])
      })
      .use([middleware.auth(), middleware.role({ roles: ['ADMIN', 'MANAGER', 'FINANCE'] })])

    router
      .group(() => {
        router.get('/clients', [ClientsController, 'index'])
        router.get('/clients/:id', [ClientsController, 'show'])
      })
      .use([middleware.auth()])

    router
      .group(() => {
        router.get('/transactions', [TransactionsController, 'index'])
        router.get('/transactions/:id', [TransactionsController, 'show'])
      })
      .use([middleware.auth()])

    router
      .group(() => {
        router.post('/transactions/:id/refund', [TransactionsController, 'refund'])
      })
      .use([middleware.auth(), middleware.role({ roles: ['ADMIN', 'FINANCE'] })])
  })
  .prefix('/api/v1')
