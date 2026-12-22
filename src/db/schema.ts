import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name').notNull().default(''),
  phone: text('phone').notNull().default(''),
  role: text('role').notNull().default('customer'), // customer | bakery_owner | admin | courier
  preferredLanguage: text('preferred_language').notNull().default('ar'),
  governorateId: text('governorate_id').notNull().default('baghdad'),
  neighborhood: text('neighborhood').notNull().default(''),
  passwordHash: text('password_hash'),
  isDemo: boolean('is_demo').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const governorates = pgTable('governorates', {
  id: text('id').primaryKey(),
  nameAr: text('name_ar').notNull(),
  nameEn: text('name_en').notNull(),
  nameKu: text('name_ku').notNull(),
  lat: doublePrecision('lat').notNull(),
  lng: doublePrecision('lng').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  deliveryBaseFeeIqd: integer('delivery_base_fee_iqd').notNull().default(2000),
});

export const categories = pgTable('categories', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  nameAr: text('name_ar').notNull(),
  nameEn: text('name_en').notNull(),
  nameKu: text('name_ku').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  createdByBakeryId: integer('created_by_bakery_id'),
});

export const bakeries = pgTable('bakeries', {
  id: serial('id').primaryKey(),
  ownerUserId: integer('owner_user_id').references(() => users.id),
  slug: text('slug').notNull().unique(),
  nameAr: text('name_ar').notNull(),
  nameEn: text('name_en').notNull(),
  nameKu: text('name_ku').notNull(),
  descriptionAr: text('description_ar').notNull().default(''),
  descriptionEn: text('description_en').notNull().default(''),
  descriptionKu: text('description_ku').notNull().default(''),
  coverImage: text('cover_image').notNull(),
  logoInitials: text('logo_initials').notNull().default('SM'),
  governorateId: text('governorate_id').references(() => governorates.id).notNull(),
  city: text('city').notNull(),
  neighborhood: text('neighborhood').notNull(),
  addressAr: text('address_ar').notNull().default(''),
  addressEn: text('address_en').notNull().default(''),
  addressKu: text('address_ku').notNull().default(''),
  lat: doublePrecision('lat').notNull(),
  lng: doublePrecision('lng').notNull(),
  openingHours: text('opening_hours').notNull().default('05:30-22:00'),
  holidays: text('holidays').notNull().default(''),
  prepTimeMin: integer('prep_time_min').notNull().default(18),
  pickupEnabled: boolean('pickup_enabled').notNull().default(true),
  deliveryEnabled: boolean('delivery_enabled').notNull().default(true),
  deliveryFeeIqd: integer('delivery_fee_iqd').notNull().default(2000),
  minOrderIqd: integer('min_order_iqd').notNull().default(3000),
  deliveryZones: text('delivery_zones').notNull().default('[]'),
  rating: doublePrecision('rating').notNull().default(4.8),
  reviewCount: integer('review_count').notNull().default(0),
  status: text('status').notNull().default('open'), // open | closed | paused
  approvalStatus: text('approval_status').notNull().default('pending'), // approved | pending | rejected
  isVerified: boolean('is_verified').notNull().default(false),
  isDemo: boolean('is_demo').notNull().default(true),
  hourlyCapacity: integer('hourly_capacity').notNull().default(14),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  bakeryId: integer('bakery_id').references(() => bakeries.id, { onDelete: 'cascade' }).notNull(),
  categoryId: text('category_id').references(() => categories.id).notNull(),
  nameAr: text('name_ar').notNull(),
  nameEn: text('name_en').notNull(),
  nameKu: text('name_ku').notNull(),
  descriptionAr: text('description_ar').notNull().default(''),
  descriptionEn: text('description_en').notNull().default(''),
  descriptionKu: text('description_ku').notNull().default(''),
  imageUrl: text('image_url').notNull(),
  priceIqd: integer('price_iqd').notNull(),
  stockQty: integer('stock_qty').notNull().default(50),
  isAvailable: boolean('is_available').notNull().default(true),
  isPopular: boolean('is_popular').notNull().default(false),
  unitLabel: text('unit_label').notNull().default('4 pcs'),
  dailyBaseline: integer('daily_baseline').notNull().default(40),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  customerUserId: integer('customer_user_id').references(() => users.id).notNull(),
  bakeryId: integer('bakery_id').references(() => bakeries.id).notNull(),
  orderMode: text('order_mode').notNull().default('immediate'), // immediate | scheduled
  fulfillmentType: text('fulfillment_type').notNull().default('pickup'), // pickup | delivery
  scheduledDate: text('scheduled_date'),
  scheduledSlot: text('scheduled_slot'),
  status: text('status').notNull().default('pending'),
  rejectionReason: text('rejection_reason'),
  paymentMethod: text('payment_method').notNull().default('cash'), // cash | electronic_demo
  paymentStatus: text('payment_status').notNull().default('pending'), // pending | demo_paid
  subtotalIqd: integer('subtotal_iqd').notNull(),
  deliveryFeeIqd: integer('delivery_fee_iqd').notNull().default(0),
  totalIqd: integer('total_iqd').notNull(),
  estimatedPrepMin: integer('estimated_prep_min').notNull().default(18),
  deliveryAddress: text('delivery_address').notNull().default(''),
  deliveryLat: doublePrecision('delivery_lat'),
  deliveryLng: doublePrecision('delivery_lng'),
  customerNotes: text('customer_notes').notNull().default(''),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  courierName: text('courier_name'),
  isDemo: boolean('is_demo').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id').references(() => orders.id, { onDelete: 'cascade' }).notNull(),
  productId: integer('product_id').references(() => products.id).notNull(),
  productNameAr: text('product_name_ar').notNull(),
  productNameEn: text('product_name_en').notNull(),
  productNameKu: text('product_name_ku').notNull(),
  unitPriceIqd: integer('unit_price_iqd').notNull(),
  quantity: integer('quantity').notNull(),
  lineTotalIqd: integer('line_total_iqd').notNull(),
});

export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  bakeryId: integer('bakery_id').references(() => bakeries.id, { onDelete: 'cascade' }).notNull(),
  customerUserId: integer('customer_user_id').references(() => users.id).notNull(),
  orderId: integer('order_id').references(() => orders.id),
  rating: integer('rating').notNull(),
  comment: text('comment').notNull().default(''),
  customerName: text('customer_name').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const complaints = pgTable('complaints', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  bakeryId: integer('bakery_id').references(() => bakeries.id),
  orderId: integer('order_id').references(() => orders.id),
  subject: text('subject').notNull(),
  details: text('details').notNull(),
  status: text('status').notNull().default('open'), // open | in_review | resolved
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  actorUserId: integer('actor_user_id').references(() => users.id),
  actorEmail: text('actor_email').notNull(),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull(),
  details: text('details').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const bakeriesRelations = relations(bakeries, ({ many, one }) => ({
  products: many(products),
  orders: many(orders),
  reviews: many(reviews),
  governorate: one(governorates, {
    fields: [bakeries.governorateId],
    references: [governorates.id],
  }),
  owner: one(users, {
    fields: [bakeries.ownerUserId],
    references: [users.id],
  }),
}));

export const productsRelations = relations(products, ({ one }) => ({
  bakery: one(bakeries, {
    fields: [products.bakeryId],
    references: [bakeries.id],
  }),
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
}));

export const ordersRelations = relations(orders, ({ many, one }) => ({
  items: many(orderItems),
  bakery: one(bakeries, {
    fields: [orders.bakeryId],
    references: [bakeries.id],
  }),
  customer: one(users, {
    fields: [orders.customerUserId],
    references: [users.id],
  }),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
}));
