/**
 * Consolidated local mock dataset for standalone frontend-only mode.
 * All mutations persist in browser localStorage via useCafeStore.ts.
 */
export {
  drinkModifiers as mockDrinkModifiers,
  menuItems as mockMenuItems,
  seedCompletedOrders as mockCompletedOrders,
  seedCustomers as mockCustomers,
  seedDiscounts as mockDiscounts,
  seedInventory as mockInventory,
  seedOrders as mockOrders,
  seedReservations as mockReservations,
  seedTables as mockTables,
} from './seedData'

export { getInitials, seedUsers as mockUsers, type CurrentUser, type User } from './users'
