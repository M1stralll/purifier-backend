import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('promo_images', (table) => {
    table.increments('id').primary();
    table
      .integer('promoId')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('promos')
      .onDelete('CASCADE');
    table.text('url').notNullable();
    table.integer('position').nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('promo_images');
}
